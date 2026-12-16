import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import { hashPassword, verifyPassword } from './db/database.js';
import { requireAuth, requireRole, serializeUser, signToken } from './middleware/auth.js';
import {
  computeFareQuotes,
  findAvailableDriver,
  isValidTransition,
  serializeRide,
  VALID_PAYMENT_METHODS,
  VALID_RIDE_STATUSES,
  VALID_VEHICLES
} from './services/ride-engine.js';

export function createApp(db, io = null) {
  const app = express();

  const corsOrigin = process.env.CORS_ORIGIN || '*';
  app.use(cors({ origin: corsOrigin === '*' ? true : corsOrigin.split(','), credentials: true }));
  app.use(express.json());

  const auth = requireAuth(db);

  function emitEvent(eventName, payload) {
    if (!io) return;
    io.emit(eventName, payload);
    if (payload?.id) {
      io.to(`ride:${payload.id}`).emit(eventName, payload);
    }
  }

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'zepgo-1-api', timestamp: new Date().toISOString() });
  });

  // =========================================================
  // AUTHENTICATION & PROFILE
  // =========================================================
  app.post('/api/auth/login', (req, res) => {
    const { identifier, password, role, demoRole } = req.body || {};

    if (demoRole === 'rider' || demoRole === 'driver') {
      const demoId = demoRole === 'driver' ? 'demo_driver_1' : 'demo_rider_1';
      const user = db.prepare('SELECT * FROM users WHERE id = ?').get(demoId);
      if (!user) return res.status(404).json({ error: 'Demo user missing.' });
      const token = signToken({ sub: user.id, role: user.role });
      return res.json({ token, user: serializeUser(user) });
    }

    const cleanId = String(identifier || '').trim();
    const cleanPass = String(password || '');
    if (!cleanId || cleanPass.length < 6) {
      return res.status(400).json({ error: 'Enter email/phone and password (min 6 characters).' });
    }

    let user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?) OR phone = ?').get(cleanId, cleanId);
    if (!user) {
      // Auto-provision demo prototype account if user signs in with custom email/phone
      const targetRole = role === 'driver' ? 'driver' : 'rider';
      const id = `usr_${crypto.randomUUID().slice(0, 8)}`;
      const now = new Date().toISOString();
      const email = cleanId.includes('@') ? cleanId : `${id}@zepgo.demo`;
      const phone = cleanId.includes('@') ? '+91 98765 43210' : cleanId;
      const fullName = cleanId.includes('@')
        ? cleanId.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
        : targetRole === 'driver' ? 'ZepGo Demo Driver' : 'ZepGo Rider';

      db.prepare(`
        INSERT INTO users (id, full_name, email, phone, password_hash, role, city, preferred_vehicle, is_demo_account, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'Ahmedabad, IN', 'Sedan', 1, ?)
      `).run(id, fullName, email, phone, hashPassword(cleanPass), targetRole, now);

      if (targetRole === 'driver') {
        ensureDriverRecord(db, id, 'Ahmedabad, IN', 'Sedan', 'Tata Tigor EV', 'GJ-01-DEMO-01');
      }

      user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    } else if (!verifyPassword(cleanPass, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid password for this demo account (hint: demo1234).' });
    }

    const token = signToken({ sub: user.id, role: user.role });
    return res.json({ token, user: serializeUser(user) });
  });

  app.post('/api/auth/register', (req, res) => {
    const { fullName, identifier, password, role, city, vehicleCategory, vehicleModel, plateNumber } = req.body || {};
    const cleanName = String(fullName || '').trim();
    const cleanId = String(identifier || '').trim();
    const cleanPass = String(password || '');
    const userRole = role === 'driver' ? 'driver' : 'rider';

    if (cleanName.length < 2) {
      return res.status(400).json({ error: 'Full name must be at least 2 characters.' });
    }
    if (!cleanId || cleanPass.length < 6) {
      return res.status(400).json({ error: 'Provide email/phone and password (min 6 characters).' });
    }

    const email = cleanId.includes('@') ? cleanId : `${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}.${Date.now().toString().slice(-4)}@zepgo.demo`;
    const phone = cleanId.includes('@') ? '+91 98765 43210' : cleanId;
    const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)').get(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const id = `usr_${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    const chosenCity = String(city || 'Ahmedabad, IN');
    const chosenCategory = VALID_VEHICLES.includes(vehicleCategory) ? vehicleCategory : 'Sedan';

    db.prepare(`
      INSERT INTO users (id, full_name, email, phone, password_hash, role, city, preferred_vehicle, is_demo_account, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `).run(id, cleanName, email, phone, hashPassword(cleanPass), userRole, chosenCity, chosenCategory, now);

    if (userRole === 'driver') {
      ensureDriverRecord(
        db,
        id,
        chosenCity,
        chosenCategory,
        String(vehicleModel || `ZepGo ${chosenCategory}`),
        String(plateNumber || `GJ-01-ZG-${Math.floor(1000 + Math.random() * 8999)}`)
      );
    }

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    const token = signToken({ sub: user.id, role: user.role });
    return res.status(201).json({ token, user: serializeUser(user) });
  });

  app.get('/api/profile', auth, (req, res) => {
    res.json({ user: serializeUser(req.user) });
  });

  app.patch('/api/profile', auth, (req, res) => {
    const { fullName, phone, city, preferredVehicle } = req.body || {};
    const nextName = fullName !== undefined ? String(fullName).trim() : req.user.full_name;
    const nextPhone = phone !== undefined ? String(phone).trim() : req.user.phone;
    const nextCity = city !== undefined ? String(city).trim() : req.user.city;
    const nextVehicle = preferredVehicle !== undefined ? String(preferredVehicle) : req.user.preferred_vehicle;

    if (nextName.length < 2) {
      return res.status(400).json({ error: 'Full name cannot be shorter than 2 characters.' });
    }
    if (!VALID_VEHICLES.includes(nextVehicle)) {
      return res.status(400).json({ error: `Invalid vehicle category. Choose from: ${VALID_VEHICLES.join(', ')}` });
    }

    db.prepare(`
      UPDATE users SET full_name = ?, phone = ?, city = ?, preferred_vehicle = ? WHERE id = ?
    `).run(nextName, nextPhone, nextCity, nextVehicle, req.user.id);

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    res.json({ user: serializeUser(updated) });
  });

  // =========================================================
  // SAVED LOCATIONS
  // =========================================================
  app.get('/api/saved-locations', auth, (req, res) => {
    const rows = db.prepare('SELECT * FROM saved_locations WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
    res.json({ locations: rows });
  });

  app.post('/api/saved-locations', auth, (req, res) => {
    const { label, address, city, tag } = req.body || {};
    if (!String(label || '').trim() || !String(address || '').trim()) {
      return res.status(400).json({ error: 'Label and address are required.' });
    }
    const validTag = ['Home', 'Work', 'Favorite'].includes(tag) ? tag : 'Favorite';
    const id = `loc_${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO saved_locations (id, user_id, label, address, city, tag, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.user.id, String(label).trim(), String(address).trim(), String(city || req.user.city), validTag, now);

    const created = db.prepare('SELECT * FROM saved_locations WHERE id = ?').get(id);
    res.status(201).json({ location: created });
  });

  app.delete('/api/saved-locations/:id', auth, (req, res) => {
    const result = db.prepare('DELETE FROM saved_locations WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Saved location not found.' });
    }
    res.json({ deleted: true });
  });

  // =========================================================
  // FARE ESTIMATE
  // =========================================================
  app.post('/api/fares/estimate', (req, res) => {
    const { distanceKm, promoCode } = req.body || {};
    const km = Number(distanceKm);
    if (!Number.isFinite(km) || km <= 0 || km > 1000) {
      return res.status(400).json({ error: 'distanceKm must be a positive number up to 1000.' });
    }
    const result = computeFareQuotes(db, km, promoCode);
    res.json({ distanceKm: km, ...result });
  });

  // =========================================================
  // RIDES: CREATE, LIST, STATUS TRANSITIONS, RATING
  // =========================================================
  app.post('/api/rides', auth, requireRole('rider', 'admin'), (req, res) => {
    const {
      city,
      pickup,
      dropoff,
      pickupX = 34,
      pickupY = 54,
      dropoffX = 78,
      dropoffY = 22,
      distanceKm,
      etaMin,
      vehicle,
      paymentMethod,
      promoCode,
      idempotencyKey,
      autoMatch = true
    } = req.body || {};

    const cleanPickup = String(pickup || '').trim();
    const cleanDropoff = String(dropoff || '').trim();
    const km = Number(distanceKm);
    const eta = Number(etaMin);

    if (!cleanPickup || !cleanDropoff) {
      return res.status(400).json({ error: 'Pickup and dropoff addresses are required.' });
    }
    if (cleanPickup.toLowerCase() === cleanDropoff.toLowerCase()) {
      return res.status(400).json({ error: 'Pickup and dropoff cannot be the same.' });
    }
    if (!Number.isFinite(km) || km <= 0) {
      return res.status(400).json({ error: 'Invalid distanceKm.' });
    }
    if (!VALID_VEHICLES.includes(vehicle)) {
      return res.status(400).json({ error: `Invalid vehicle category: ${vehicle}` });
    }
    if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({ error: `Invalid payment method: ${paymentMethod}` });
    }

    if (idempotencyKey) {
      const dup = db.prepare('SELECT * FROM rides WHERE idempotency_key = ?').get(String(idempotencyKey));
      if (dup) {
        return res.status(409).json({ error: 'Duplicate ride request ignored.', ride: serializeRide(db, dup) });
      }
    }

    const ongoing = db.prepare(`
      SELECT id FROM rides
      WHERE rider_id = ? AND status IN ('requested', 'accepted', 'arrived', 'in_progress')
      LIMIT 1
    `).get(req.user.id);
    if (ongoing) {
      return res.status(409).json({
        error: `You already have an active ride (${ongoing.id}). Complete or cancel it before creating another.`
      });
    }

    const { quotes, promoValid } = computeFareQuotes(db, km, promoCode);
    const selectedQuote = quotes.find((q) => q.category === vehicle);
    if (!selectedQuote) {
      return res.status(400).json({ error: 'Pricing unavailable for selected vehicle.' });
    }

    const rideCity = String(city || req.user.city || 'Ahmedabad, IN');
    const matchedDriver = autoMatch
      ? findAvailableDriver(db, { city: rideCity, category: vehicle, pickupX: Number(pickupX), pickupY: Number(pickupY) })
      : null;

    const rideId = `ZG-${Math.floor(100000 + Math.random() * 899999)}`;
    const tripPin = String(Math.floor(1000 + Math.random() * 9000));
    const now = new Date().toISOString();
    const initialStatus = matchedDriver ? 'accepted' : 'requested';

    db.prepare(`
      INSERT INTO rides (
        id, rider_id, driver_id, vehicle_id, city, pickup_address, dropoff_address,
        pickup_x, pickup_y, dropoff_x, dropoff_y, distance_km, eta_min,
        vehicle_category, fare_total, discount_applied, promo_code, payment_method,
        status, trip_pin, idempotency_key, driver_x, driver_y, progress_pct, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    `).run(
      rideId,
      req.user.id,
      matchedDriver ? matchedDriver.id : null,
      matchedDriver ? matchedDriver.vehicle_id : null,
      rideCity,
      cleanPickup,
      cleanDropoff,
      Number(pickupX),
      Number(pickupY),
      Number(dropoffX),
      Number(dropoffY),
      km,
      Number.isFinite(eta) && eta > 0 ? Math.round(eta) : Math.max(8, Math.round(km * 2.1 + 5)),
      vehicle,
      selectedQuote.totalFare,
      selectedQuote.discount,
      promoValid ? String(promoCode).trim().toUpperCase() : null,
      paymentMethod,
      initialStatus,
      tripPin,
      idempotencyKey ? String(idempotencyKey) : null,
      matchedDriver ? matchedDriver.map_x : Number(pickupX),
      matchedDriver ? matchedDriver.map_y : Number(pickupY),
      now,
      now
    );

    if (matchedDriver) {
      db.prepare('UPDATE drivers SET is_available = 0 WHERE id = ?').run(matchedDriver.id);
    }

    db.prepare(`
      INSERT INTO payments (id, ride_id, user_id, amount, method, status, reference_code, created_at)
      VALUES (?, ?, ?, ?, ?, 'authorized', ?, ?)
    `).run(
      `pay_${crypto.randomUUID().slice(0, 8)}`,
      rideId,
      req.user.id,
      selectedQuote.totalFare,
      paymentMethod,
      `DEMO-${rideId}`,
      now
    );

    const createdRow = db.prepare('SELECT * FROM rides WHERE id = ?').get(rideId);
    const ride = serializeRide(db, createdRow);
    emitEvent('ride:created', ride);
    return res.status(201).json({ ride });
  });

  app.get('/api/rides', auth, (req, res) => {
    let rows = [];
    if (req.user.role === 'admin') {
      rows = db.prepare('SELECT * FROM rides ORDER BY created_at DESC').all();
    } else if (req.user.role === 'driver') {
      const driver = db.prepare('SELECT * FROM drivers WHERE user_id = ?').get(req.user.id);
      if (driver) {
        rows = db.prepare(`
          SELECT * FROM rides
          WHERE driver_id = ? OR status = 'requested'
          ORDER BY created_at DESC
        `).all(driver.id);
      }
    } else {
      rows = db.prepare('SELECT * FROM rides WHERE rider_id = ? ORDER BY created_at DESC').all(req.user.id);
    }

    res.json({ rides: rows.map((r) => serializeRide(db, r)) });
  });

  app.get('/api/rides/:id', auth, (req, res) => {
    const row = db.prepare('SELECT * FROM rides WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Ride not found.' });

    if (req.user.role === 'rider' && row.rider_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied to this ride.' });
    }
    if (req.user.role === 'driver') {
      const drv = db.prepare('SELECT id FROM drivers WHERE user_id = ?').get(req.user.id);
      if (row.status !== 'requested' && row.driver_id !== drv?.id) {
        return res.status(403).json({ error: 'Access denied to this ride.' });
      }
    }

    res.json({ ride: serializeRide(db, row) });
  });

  app.patch('/api/rides/:id/status', auth, (req, res) => {
    const { status: nextStatus, tripPin, demoAdvance } = req.body || {};
    if (!VALID_RIDE_STATUSES.includes(nextStatus)) {
      return res.status(400).json({ error: `Invalid ride status: ${nextStatus}` });
    }

    const row = db.prepare('SELECT * FROM rides WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Ride not found.' });

    // Role & ownership authorization
    if (req.user.role === 'rider') {
      if (row.rider_id !== req.user.id) {
        return res.status(403).json({ error: 'You can only update your own rides.' });
      }
      if (nextStatus !== 'cancelled') {
        return res.status(403).json({
          error: 'Only the assigned driver can accept, start, or complete a ride. Riders can only cancel.'
        });
      }
    } else if (req.user.role === 'driver') {
      const drv = db.prepare('SELECT * FROM drivers WHERE user_id = ?').get(req.user.id);
      if (!drv || row.driver_id !== drv.id) {
        return res.status(403).json({ error: 'Accept this ride first, or it is assigned to another driver.' });
      }
    }

    if (nextStatus !== 'cancelled' && !row.driver_id) {
      return res.status(409).json({
        error: 'A driver must accept this ride before it can progress or be completed.'
      });
    }

    if (!isValidTransition(row.status, nextStatus)) {
      return res.status(409).json({
        error: `Invalid state transition from "${row.status}" to "${nextStatus}".`
      });
    }

    if (nextStatus === 'in_progress' && tripPin !== undefined && String(tripPin).trim() !== row.trip_pin) {
      return res.status(400).json({ error: 'Incorrect 4-digit trip-start PIN.' });
    }

    const now = new Date().toISOString();
    let driverX = row.driver_x;
    let driverY = row.driver_y;
    let progressPct = row.progress_pct;

    if (nextStatus === 'arrived') {
      driverX = row.pickup_x;
      driverY = row.pickup_y;
      progressPct = 15;
    } else if (nextStatus === 'in_progress') {
      driverX = (row.pickup_x + row.dropoff_x) / 2;
      driverY = (row.pickup_y + row.dropoff_y) / 2;
      progressPct = 55;
    } else if (nextStatus === 'completed') {
      driverX = row.dropoff_x;
      driverY = row.dropoff_y;
      progressPct = 100;
    }

    db.prepare(`
      UPDATE rides
      SET status = ?, driver_x = ?, driver_y = ?, progress_pct = ?, updated_at = ?
      WHERE id = ?
    `).run(nextStatus, driverX, driverY, progressPct, now, row.id);

    if (nextStatus === 'completed' || nextStatus === 'cancelled') {
      if (row.driver_id) {
        if (nextStatus === 'completed') {
          db.prepare(`
            UPDATE drivers
            SET is_available = 1,
                total_earnings = total_earnings + ?,
                completed_trips = completed_trips + 1,
                map_x = ?,
                map_y = ?
            WHERE id = ?
          `).run(row.fare_total, row.dropoff_x, row.dropoff_y, row.driver_id);
        } else {
          db.prepare('UPDATE drivers SET is_available = 1 WHERE id = ?').run(row.driver_id);
        }
      }

      db.prepare(`
        UPDATE payments SET status = ? WHERE ride_id = ?
      `).run(nextStatus === 'completed' ? 'paid' : 'refunded', row.id);
    }

    const updated = db.prepare('SELECT * FROM rides WHERE id = ?').get(row.id);
    const ride = serializeRide(db, updated);
    emitEvent('ride:updated', ride);
    res.json({ ride });
  });

  app.post('/api/rides/:id/rating', auth, requireRole('rider', 'admin'), (req, res) => {
    const { stars, tags = [], comment = '' } = req.body || {};
    const numStars = Number(stars);
    if (!Number.isInteger(numStars) || numStars < 1 || numStars > 5) {
      return res.status(400).json({ error: 'Rating stars must be an integer between 1 and 5.' });
    }

    const row = db.prepare('SELECT * FROM rides WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Ride not found.' });
    if (req.user.role === 'rider' && row.rider_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only rate your own rides.' });
    }
    if (row.status !== 'completed') {
      return res.status(409).json({ error: 'Only completed rides can be rated.' });
    }

    const now = new Date().toISOString();
    const existing = db.prepare('SELECT id FROM ratings WHERE ride_id = ?').get(row.id);
    if (existing) {
      db.prepare('UPDATE ratings SET stars = ?, tags = ?, comment = ? WHERE ride_id = ?')
        .run(numStars, JSON.stringify(Array.isArray(tags) ? tags : []), String(comment || '').trim(), row.id);
    } else {
      db.prepare(`
        INSERT INTO ratings (id, ride_id, rider_id, driver_id, stars, tags, comment, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        `rat_${crypto.randomUUID().slice(0, 8)}`,
        row.id,
        row.rider_id,
        row.driver_id,
        numStars,
        JSON.stringify(Array.isArray(tags) ? tags : []),
        String(comment || '').trim(),
        now
      );
    }

    const updated = db.prepare('SELECT * FROM rides WHERE id = ?').get(row.id);
    res.json({ ride: serializeRide(db, updated) });
  });

  // =========================================================
  // DAY 5: DRIVER PORTAL, ATOMIC MATCHING & SYNTHETIC GPS
  // =========================================================
  app.get('/api/driver/me', auth, requireRole('driver', 'admin'), (req, res) => {
    let driver = db.prepare('SELECT * FROM drivers WHERE user_id = ?').get(req.user.id);
    if (!driver) {
      driver = ensureDriverRecord(db, req.user.id, req.user.city, req.user.preferred_vehicle, `ZepGo ${req.user.preferred_vehicle}`, 'GJ-01-ZG-2026');
    }

    const vehicle = db.prepare('SELECT * FROM vehicles WHERE driver_id = ? AND is_active = 1 LIMIT 1').get(driver.id);
    const activeRideRow = db.prepare(`
      SELECT * FROM rides
      WHERE driver_id = ? AND status IN ('accepted', 'arrived', 'in_progress')
      ORDER BY updated_at DESC LIMIT 1
    `).get(driver.id);

    const incomingRows = driver.is_online
      ? db.prepare(`
          SELECT * FROM rides
          WHERE status = 'requested' AND (vehicle_category = ? OR ? IS NULL)
          ORDER BY created_at DESC
        `).all(vehicle?.category || null, vehicle?.category || null)
      : [];

    const recentRows = db.prepare(`
      SELECT * FROM rides
      WHERE driver_id = ? AND status IN ('completed', 'cancelled')
      ORDER BY updated_at DESC LIMIT 10
    `).all(driver.id);

    res.json({
      driver: {
        id: driver.id,
        userId: driver.user_id,
        fullName: req.user.full_name,
        licenseNumber: driver.license_number,
        isOnline: Boolean(driver.is_online),
        isAvailable: Boolean(driver.is_available),
        city: driver.city,
        currentArea: driver.current_area,
        mapX: driver.map_x,
        mapY: driver.map_y,
        rating: driver.rating,
        totalEarnings: driver.total_earnings,
        completedTrips: driver.completed_trips,
        vehicle: vehicle
          ? { id: vehicle.id, category: vehicle.category, model: vehicle.model, plateNumber: vehicle.plate_number, seats: vehicle.seats }
          : null
      },
      activeRide: activeRideRow ? serializeRide(db, activeRideRow) : null,
      incomingRequests: incomingRows.map((r) => serializeRide(db, r)),
      completedRides: recentRows.map((r) => serializeRide(db, r))
    });
  });

  app.post('/api/driver/register', auth, (req, res) => {
    const { fullName, city, licenseNumber, vehicleCategory, vehicleModel, plateNumber } = req.body || {};
    const category = VALID_VEHICLES.includes(vehicleCategory) ? vehicleCategory : 'Sedan';
    if (!String(vehicleModel || '').trim() || !String(plateNumber || '').trim()) {
      return res.status(400).json({ error: 'Vehicle model and plate number are required.' });
    }

    if (fullName && String(fullName).trim().length >= 2) {
      db.prepare('UPDATE users SET full_name = ?, role = ?, city = ?, preferred_vehicle = ? WHERE id = ?')
        .run(String(fullName).trim(), 'driver', String(city || req.user.city), category, req.user.id);
    } else {
      db.prepare('UPDATE users SET role = ?, city = ?, preferred_vehicle = ? WHERE id = ?')
        .run('driver', String(city || req.user.city), category, req.user.id);
    }

    const driver = ensureDriverRecord(
      db,
      req.user.id,
      String(city || req.user.city),
      category,
      String(vehicleModel).trim(),
      String(plateNumber).trim(),
      String(licenseNumber || `GJ01-MOCK-${Math.floor(1000 + Math.random() * 8999)}`)
    );

    const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    const token = signToken({ sub: updatedUser.id, role: updatedUser.role });
    res.status(201).json({ token, user: serializeUser(updatedUser), driverId: driver.id });
  });

  app.patch('/api/driver/availability', auth, requireRole('driver', 'admin'), (req, res) => {
    const { isOnline, city, currentArea, mapX, mapY } = req.body || {};
    const driver = db.prepare('SELECT * FROM drivers WHERE user_id = ?').get(req.user.id);
    if (!driver) return res.status(404).json({ error: 'Driver profile not found.' });

    const nextOnline = typeof isOnline === 'boolean' ? (isOnline ? 1 : 0) : driver.is_online;
    const nextCity = city ? String(city) : driver.city;
    const nextArea = currentArea ? String(currentArea) : driver.current_area;
    const nextX = Number.isFinite(Number(mapX)) ? Number(mapX) : driver.map_x;
    const nextY = Number.isFinite(Number(mapY)) ? Number(mapY) : driver.map_y;

    db.prepare(`
      UPDATE drivers SET is_online = ?, city = ?, current_area = ?, map_x = ?, map_y = ? WHERE id = ?
    `).run(nextOnline, nextCity, nextArea, nextX, nextY, driver.id);

    const updated = db.prepare('SELECT * FROM drivers WHERE id = ?').get(driver.id);
    res.json({
      driver: {
        id: updated.id,
        isOnline: Boolean(updated.is_online),
        isAvailable: Boolean(updated.is_available),
        city: updated.city,
        currentArea: updated.current_area,
        mapX: updated.map_x,
        mapY: updated.map_y
      }
    });
  });

  // Atomic ride acceptance: prevents two drivers from accepting the same ride
  app.post('/api/rides/:id/accept', auth, requireRole('driver', 'admin'), (req, res) => {
    const driver = db.prepare('SELECT * FROM drivers WHERE user_id = ?').get(req.user.id);
    if (!driver) return res.status(404).json({ error: 'Driver profile not found.' });
    if (!driver.is_online) {
      return res.status(409).json({ error: 'Go online before accepting ride requests.' });
    }

    const busyRide = db.prepare(`
      SELECT id FROM rides WHERE driver_id = ? AND status IN ('accepted', 'arrived', 'in_progress') LIMIT 1
    `).get(driver.id);
    if (busyRide) {
      return res.status(409).json({ error: `Finish or cancel your active ride (${busyRide.id}) first.` });
    }

    const vehicle = db.prepare('SELECT * FROM vehicles WHERE driver_id = ? AND is_active = 1 LIMIT 1').get(driver.id);
    const now = new Date().toISOString();

    const result = db.prepare(`
      UPDATE rides
      SET driver_id = ?, vehicle_id = ?, status = 'accepted', driver_x = ?, driver_y = ?, progress_pct = 5, updated_at = ?
      WHERE id = ? AND status = 'requested' AND driver_id IS NULL
    `).run(driver.id, vehicle?.id || null, driver.map_x, driver.map_y, now, req.params.id);

    if (result.changes === 0) {
      return res.status(409).json({ error: 'Ride has already been accepted by another driver or is no longer available.' });
    }

    db.prepare('UPDATE drivers SET is_available = 0 WHERE id = ?').run(driver.id);
    const updated = db.prepare('SELECT * FROM rides WHERE id = ?').get(req.params.id);
    const ride = serializeRide(db, updated);
    emitEvent('ride:updated', ride);
    res.json({ ride });
  });

  app.post('/api/rides/:id/decline', auth, requireRole('driver', 'admin'), (req, res) => {
    res.json({ declined: true, rideId: req.params.id });
  });

  // Synthetic GPS tick endpoint + background Socket.IO loop helper
  app.post('/api/rides/:id/gps-step', auth, (req, res) => {
    const row = db.prepare('SELECT * FROM rides WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Ride not found.' });

    const updated = advanceSyntheticGpsForRide(db, row);
    const ride = serializeRide(db, updated);
    emitEvent('ride:gps', ride);
    res.json({ ride });
  });

  return app;
}

export function advanceSyntheticGpsForRide(db, row) {
  let targetX = row.pickup_x;
  let targetY = row.pickup_y;
  let nextProgress = row.progress_pct || 0;

  if (row.status === 'accepted') {
    targetX = row.pickup_x;
    targetY = row.pickup_y;
    nextProgress = Math.min(14, nextProgress + 3);
  } else if (row.status === 'in_progress') {
    targetX = row.dropoff_x;
    targetY = row.dropoff_y;
    nextProgress = Math.min(96, Math.max(25, nextProgress + 12));
  } else {
    return row;
  }

  const curX = row.driver_x ?? row.pickup_x;
  const curY = row.driver_y ?? row.pickup_y;
  const nextX = Number((curX + (targetX - curX) * 0.35).toFixed(2));
  const nextY = Number((curY + (targetY - curY) * 0.35).toFixed(2));
  const now = new Date().toISOString();

  db.prepare('UPDATE rides SET driver_x = ?, driver_y = ?, progress_pct = ?, updated_at = ? WHERE id = ?')
    .run(nextX, nextY, nextProgress, now, row.id);

  return db.prepare('SELECT * FROM rides WHERE id = ?').get(row.id);
}

function ensureDriverRecord(db, userId, city, category, model, plateNumber, licenseNumber = 'GJ01-MOCK-2026') {
  const existing = db.prepare('SELECT * FROM drivers WHERE user_id = ?').get(userId);
  const now = new Date().toISOString();
  const seats = category === 'SUV' ? '6 seats' : category === 'Driver' ? 'Your car' : '4 seats';

  if (existing) {
    db.prepare('UPDATE drivers SET city = ?, license_number = ? WHERE id = ?').run(city, licenseNumber, existing.id);
    db.prepare('UPDATE vehicles SET category = ?, model = ?, plate_number = ?, seats = ? WHERE driver_id = ?')
      .run(category, model, plateNumber, seats, existing.id);
    return db.prepare('SELECT * FROM drivers WHERE id = ?').get(existing.id);
  }

  const driverId = `drv_${crypto.randomUUID().slice(0, 8)}`;
  const vehicleId = `veh_${crypto.randomUUID().slice(0, 8)}`;
  db.prepare(`
    INSERT INTO drivers (id, user_id, license_number, is_online, is_available, city, current_area, map_x, map_y, rating, total_earnings, completed_trips, created_at)
    VALUES (?, ?, ?, 1, 1, ?, 'Central Hub', 42, 48, 4.9, 0, 0, ?)
  `).run(driverId, userId, licenseNumber, city, now);

  db.prepare(`
    INSERT INTO vehicles (id, driver_id, category, model, plate_number, seats, is_active)
    VALUES (?, ?, ?, ?, ?, ?, 1)
  `).run(vehicleId, driverId, category, model, plateNumber, seats);

  return db.prepare('SELECT * FROM drivers WHERE id = ?').get(driverId);
}
