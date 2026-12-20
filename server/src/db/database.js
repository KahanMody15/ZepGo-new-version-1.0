import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DB_PATH = path.resolve(__dirname, '../../data/zepgo-dev.sqlite');

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, original] = String(stored || '').split(':');
  if (!salt || !original) return false;
  const candidate = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(candidate, 'hex'), Buffer.from(original, 'hex'));
}

export function initDatabase(dbPath = process.env.SQLITE_PATH || DEFAULT_DB_PATH) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(path.resolve(dbPath)), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');

  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  db.exec(schemaSql);

  // Safe migration for existing local SQLite databases missing Day 6 columns
  const driverCols = db.prepare('PRAGMA table_info(drivers)').all().map((c) => c.name);
  if (!driverCols.includes('approval_status')) {
    db.exec("ALTER TABLE drivers ADD COLUMN approval_status TEXT NOT NULL DEFAULT 'approved'");
  }

  seedInitialData(db);
  seedDay6Data(db);
  return db;
}

function seedInitialData(db) {
  const pricingCount = db.prepare('SELECT COUNT(*) AS count FROM pricing').get().count;
  if (pricingCount === 0) {
    const insertPricing = db.prepare(`
      INSERT INTO pricing (category, seats, base_fare, per_km_rate, platform_fee, eta_offset_min, tagline)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const pricingRows = [
      ['Sedan', '4 seats', 65, 17, 12, 4, 'AC comfort • Extra boot space'],
      ['SUV', '6 seats', 95, 22, 18, 6, 'Spacious family & airport SUV'],
      ['Reserve', 'Scheduled', 120, 18, 15, 15, '15 min wait grace • Free cancel 60m prior'],
      ['Intercity', '4–6 seats', 180, 16, 20, 12, 'Outstation city-to-city highway cab'],
      ['Driver', 'Your car', 149, 8, 10, 14, 'Hire a verified chauffeur for your car']
    ];
    for (const row of pricingRows) {
      insertPricing.run(...row);
    }
  }

  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (userCount > 0) return;

  const now = new Date().toISOString();
  const demoPass = hashPassword('demo1234');

  const insertUser = db.prepare(`
    INSERT INTO users (id, full_name, email, phone, password_hash, role, city, preferred_vehicle, is_demo_account, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);

  insertUser.run('demo_rider_1', 'Aarav Patel', 'rider@zepgo.demo', '+91 98765 43210', demoPass, 'rider', 'Ahmedabad, IN', 'Sedan', now);
  insertUser.run('demo_driver_1', 'Karan Mehta', 'driver@zepgo.demo', '+91 98765 11223', demoPass, 'driver', 'Ahmedabad, IN', 'Sedan', now);
  insertUser.run('demo_driver_2', 'Vikram Jadeja', 'vikram.driver@zepgo.demo', '+91 98765 22334', demoPass, 'driver', 'Ahmedabad, IN', 'SUV', now);
  insertUser.run('demo_driver_3', 'Siddharth Joshi', 'siddharth.driver@zepgo.demo', '+91 98765 33445', demoPass, 'driver', 'Ahmedabad, IN', 'Reserve', now);
  insertUser.run('demo_driver_4', 'Harshvardhan Gohil', 'harsh.driver@zepgo.demo', '+91 98765 44556', demoPass, 'driver', 'Ahmedabad, IN', 'Intercity', now);
  insertUser.run('demo_driver_5', 'Prakash Parmar', 'prakash.driver@zepgo.demo', '+91 98765 55667', demoPass, 'driver', 'Ahmedabad, IN', 'Driver', now);
  insertUser.run('demo_admin_1', 'ZepGo Demo Admin', 'admin@zepgo.demo', '+91 99090 92399', demoPass, 'admin', 'Ahmedabad, IN', 'Sedan', now);

  const insertDriver = db.prepare(`
    INSERT INTO drivers (id, user_id, license_number, is_online, is_available, city, current_area, map_x, map_y, rating, total_earnings, completed_trips, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertDriver.run('drv_1', 'demo_driver_1', 'GJ01-DEMO-2026-01', 1, 1, 'Ahmedabad, IN', 'Navrangpura Central', 30, 50, 4.92, 1840, 7, now);
  insertDriver.run('drv_2', 'demo_driver_2', 'GJ01-DEMO-2026-02', 1, 1, 'Ahmedabad, IN', 'SG Highway West', 22, 46, 4.95, 2650, 9, now);
  insertDriver.run('drv_3', 'demo_driver_3', 'GJ01-DEMO-2026-03', 1, 1, 'Ahmedabad, IN', 'Airport Road Hansol', 72, 28, 4.91, 1980, 5, now);
  insertDriver.run('drv_4', 'demo_driver_4', 'GJ01-DEMO-2026-04', 1, 1, 'Ahmedabad, IN', 'Sabarmati Riverfront', 46, 58, 4.88, 3210, 4, now);
  insertDriver.run('drv_5', 'demo_driver_5', 'GJ01-DEMO-2026-05', 1, 1, 'Ahmedabad, IN', 'Prahlad Nagar', 24, 70, 4.94, 1490, 6, now);

  const insertVehicle = db.prepare(`
    INSERT INTO vehicles (id, driver_id, category, model, plate_number, seats, is_active)
    VALUES (?, ?, ?, ?, ?, ?, 1)
  `);

  insertVehicle.run('veh_1', 'drv_1', 'Sedan', 'Tata Tigor EV', 'GJ-01-ZS-7824', '4 seats');
  insertVehicle.run('veh_2', 'drv_2', 'SUV', 'BYD eMAX 7 SUV', 'GJ-01-ZX-9031', '6 seats');
  insertVehicle.run('veh_3', 'drv_3', 'Reserve', 'MG ZS EV Reserve', 'GJ-01-ZR-5520', 'Scheduled');
  insertVehicle.run('veh_4', 'drv_4', 'Intercity', 'Toyota Innova Hycross', 'GJ-01-ZI-3319', '4–6 seats');
  insertVehicle.run('veh_5', 'drv_5', 'Driver', 'Verified Chauffeur Partner', 'Personal Car', 'Your car');

  const insertLoc = db.prepare(`
    INSERT INTO saved_locations (id, user_id, label, address, city, tag, created_at)
    VALUES (?, 'demo_rider_1', ?, ?, 'Ahmedabad, IN', ?, ?)
  `);
  insertLoc.run('loc_home', 'Home', 'Navrangpura Bus Stand, Ahmedabad', 'Home', now);
  insertLoc.run('loc_work', 'Work', 'SG Highway, Bodakdev, Ahmedabad', 'Work', now);
  insertLoc.run('loc_air', 'AMD Terminal', 'Sardar Vallabhbhai Patel Intl Airport (AMD)', 'Favorite', now);

  const insertRide = db.prepare(`
    INSERT INTO rides (
      id, rider_id, driver_id, vehicle_id, city, pickup_address, dropoff_address,
      pickup_x, pickup_y, dropoff_x, dropoff_y, distance_km, eta_min,
      vehicle_category, fare_total, discount_applied, promo_code, payment_method,
      status, trip_pin, idempotency_key, driver_x, driver_y, progress_pct, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const past1 = new Date(Date.now() - 86400000 * 2).toISOString();
  const past2 = new Date(Date.now() - 86400000 * 5).toISOString();

  insertRide.run(
    'ZG-842190', 'demo_rider_1', 'drv_3', 'veh_3', 'Ahmedabad, IN',
    'Navrangpura Bus Stand, Ahmedabad', 'Sardar Vallabhbhai Patel Intl Airport (AMD)',
    34, 54, 78, 22, 13.1, 33, 'Reserve', 371, 0, null, 'UPI (Demo)',
    'completed', '4921', 'seed_zg_842190', 78, 22, 100, past1, past1
  );

  insertRide.run(
    'ZG-731044', 'demo_rider_1', 'drv_2', 'veh_2', 'Ahmedabad, IN',
    'SG Highway, Bodakdev, Ahmedabad', 'Sabarmati Riverfront, Ahmedabad',
    16, 48, 48, 56, 7.4, 19, 'SUV', 276, 0, null, 'Cash',
    'completed', '3108', 'seed_zg_731044', 48, 56, 100, past2, past2
  );

  const insertPay = db.prepare(`
    INSERT INTO payments (id, ride_id, user_id, amount, method, status, reference_code, created_at)
    VALUES (?, ?, 'demo_rider_1', ?, ?, 'paid', ?, ?)
  `);
  insertPay.run('pay_seed_1', 'ZG-842190', 371, 'UPI (Demo)', 'DEMO-UPI-842190', past1);
  insertPay.run('pay_seed_2', 'ZG-731044', 276, 'Cash', 'CASH-731044', past2);

  db.prepare(`
    INSERT INTO ratings (id, ride_id, rider_id, driver_id, stars, tags, comment, created_at)
    VALUES ('rat_seed_1', 'ZG-842190', 'demo_rider_1', 'drv_3', 5, ?, 'Smooth airport dropoff.', ?)
  `).run(JSON.stringify(['On-time pickup', 'Clean vehicle']), past1);
}

function seedDay6Data(db) {
  const now = new Date().toISOString();
  const demoPass = hashPassword('demo1234');

  // Ensure a pending driver approval test record exists for Admin review
  const pendingUser = db.prepare('SELECT id FROM users WHERE id = ?').get('demo_driver_pending');
  if (!pendingUser) {
    db.prepare(`
      INSERT INTO users (id, full_name, email, phone, password_hash, role, city, preferred_vehicle, is_demo_account, created_at)
      VALUES ('demo_driver_pending', 'Rohan Parmar (Applicant)', 'applicant@zepgo.demo', '+91 98765 66778', ?, 'driver', 'Surat, IN', 'SUV', 1, ?)
    `).run(demoPass, now);

    db.prepare(`
      INSERT INTO drivers (id, user_id, license_number, approval_status, is_online, is_available, city, current_area, map_x, map_y, rating, total_earnings, completed_trips, created_at)
      VALUES ('drv_pending_1', 'demo_driver_pending', 'GJ05-APP-2026-88', 'pending', 0, 0, 'Surat, IN', 'Adajan Hub', 26, 44, 4.8, 0, 0, ?)
    `).run(now);

    db.prepare(`
      INSERT INTO vehicles (id, driver_id, category, model, plate_number, seats, is_active)
      VALUES ('veh_pending_1', 'drv_pending_1', 'SUV', 'Mahindra XUV.e8', 'GJ-05-ZP-2026', '6 seats', 1)
    `).run();
  }

  const ticketCount = db.prepare('SELECT COUNT(*) AS count FROM support_tickets').get().count;
  if (ticketCount === 0) {
    const insertTicket = db.prepare(`
      INSERT INTO support_tickets (id, user_id, user_name, ride_id, category, subject, description, status, resolution_note, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertTicket.run(
      'TKT-101',
      'demo_rider_1',
      'Aarav Patel',
      'ZG-842190',
      'Payment & Receipt',
      'UPI sandbox receipt copy needed',
      'Testing downloadable GST-style trip receipt for airport Reserve ride.',
      'open',
      '',
      now,
      now
    );
    insertTicket.run(
      'TKT-102',
      'demo_driver_1',
      'Karan Mehta',
      'ZG-731044',
      'Driver Support',
      'Update vehicle RC renewal date (Test)',
      'Sample ticket demonstrating driver compliance document review in Admin Dashboard.',
      'in_review',
      'Assigned to local Gujarat ops team.',
      now,
      now
    );
  }
}
