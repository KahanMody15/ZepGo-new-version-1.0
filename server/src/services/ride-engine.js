export const VALID_VEHICLES = ['SUV', 'Sedan', 'Reserve', 'Intercity', 'Driver'];
export const VALID_PAYMENT_METHODS = ['UPI (Demo)', 'Card (Sandbox)', 'Cash'];
export const VALID_RIDE_STATUSES = ['requested', 'accepted', 'arrived', 'in_progress', 'completed', 'cancelled'];

export const RIDE_TRANSITIONS = {
  requested: ['accepted', 'cancelled'],
  accepted: ['arrived', 'cancelled'],
  arrived: ['in_progress', 'cancelled'],
  in_progress: ['completed', 'cancelled'],
  completed: [],
  cancelled: []
};

export function isValidTransition(fromStatus, toStatus) {
  if (fromStatus === toStatus) return false;
  const allowed = RIDE_TRANSITIONS[fromStatus] || [];
  return allowed.includes(toStatus);
}

export function computeFareQuotes(db, distanceKm, promoCode = '') {
  const pricingRows = db.prepare('SELECT * FROM pricing ORDER BY base_fare ASC').all();
  const code = String(promoCode || '').trim().toUpperCase();
  const promoValid = code === 'ZEPGO20' || code === 'GREEN50';
  const discountAmount = code === 'GREEN50' ? 50 : code === 'ZEPGO20' ? 20 : 0;

  const quotes = pricingRows.map((row) => {
    const distanceCharge = Math.round(distanceKm * row.per_km_rate);
    const rawTotal = row.base_fare + distanceCharge + row.platform_fee;
    const appliedDiscount = Math.min(discountAmount, Math.max(0, rawTotal - 40));
    return {
      category: row.category,
      seats: row.seats,
      etaMin: row.eta_offset_min,
      baseFare: row.base_fare,
      distanceCharge,
      platformFee: row.platform_fee,
      discount: appliedDiscount,
      totalFare: rawTotal - appliedDiscount,
      tagline: row.tagline
    };
  });

  let promoMessage = '';
  if (code) {
    promoMessage = promoValid
      ? `Promo ${code} applied (₹${discountAmount} demo savings).`
      : `Promo "${code}" is invalid. Try ZEPGO20 or GREEN50.`;
  }

  return { quotes, promoValid, promoMessage };
}

export function findAvailableDriver(db, { city, category, pickupX = 50, pickupY = 50 }) {
  const candidates = db.prepare(`
    SELECT
      d.*,
      u.full_name,
      v.id AS vehicle_id,
      v.category AS vehicle_category,
      v.model AS vehicle_model,
      v.plate_number AS vehicle_plate
    FROM drivers d
    JOIN users u ON u.id = d.user_id
    JOIN vehicles v ON v.driver_id = d.id AND v.is_active = 1
    WHERE d.is_online = 1
      AND d.is_available = 1
      AND d.approval_status = 'approved'
      AND d.city = ?
      AND v.category = ?
  `).all(city, category);

  if (!candidates.length) {
    // Fallback to any online available driver for that vehicle category across prototype cities
    const fallback = db.prepare(`
      SELECT
        d.*,
        u.full_name,
        v.id AS vehicle_id,
        v.category AS vehicle_category,
        v.model AS vehicle_model,
        v.plate_number AS vehicle_plate
      FROM drivers d
      JOIN users u ON u.id = d.user_id
      JOIN vehicles v ON v.driver_id = d.id AND v.is_active = 1
      WHERE d.is_online = 1 AND d.is_available = 1 AND d.approval_status = 'approved' AND v.category = ?
      LIMIT 1
    `).get(category);
    return fallback || null;
  }

  candidates.sort((a, b) => {
    const distA = Math.hypot(a.map_x - pickupX, a.map_y - pickupY);
    const distB = Math.hypot(b.map_x - pickupX, b.map_y - pickupY);
    return distA - distB;
  });

  return candidates[0];
}

export function serializeRide(db, rideRow) {
  const driver = rideRow.driver_id
    ? db.prepare(`
        SELECT d.id, d.rating, d.map_x, d.map_y, u.full_name, v.model, v.plate_number
        FROM drivers d
        JOIN users u ON u.id = d.user_id
        LEFT JOIN vehicles v ON v.id = ?
        WHERE d.id = ?
      `).get(rideRow.vehicle_id, rideRow.driver_id)
    : null;

  const rating = db.prepare('SELECT * FROM ratings WHERE ride_id = ?').get(rideRow.id);
  const payment = db.prepare('SELECT * FROM payments WHERE ride_id = ? ORDER BY created_at DESC LIMIT 1').get(rideRow.id);

  return {
    id: rideRow.id,
    riderId: rideRow.rider_id,
    driverId: rideRow.driver_id,
    city: rideRow.city,
    pickup: rideRow.pickup_address,
    dropoff: rideRow.dropoff_address,
    pickupX: rideRow.pickup_x,
    pickupY: rideRow.pickup_y,
    dropoffX: rideRow.dropoff_x,
    dropoffY: rideRow.dropoff_y,
    distanceKm: rideRow.distance_km,
    etaMin: rideRow.eta_min,
    vehicle: rideRow.vehicle_category,
    fareTotal: rideRow.fare_total,
    discountApplied: rideRow.discount_applied,
    promoCode: rideRow.promo_code || undefined,
    paymentMethod: rideRow.payment_method,
    paymentStatus: payment?.status || 'authorized',
    paymentReference: payment?.reference_code || `DEMO-${rideRow.id}`,
    status: rideRow.status,
    tripPin: rideRow.trip_pin,
    driverName: driver ? driver.full_name : 'Searching nearby drivers...',
    driverRating: driver ? driver.rating : 4.9,
    vehicleModel: driver?.model || `ZepGo ${rideRow.vehicle_category}`,
    vehiclePlate: driver?.plate_number || 'Assigning',
    driverX: rideRow.driver_x ?? driver?.map_x ?? rideRow.pickup_x,
    driverY: rideRow.driver_y ?? driver?.map_y ?? rideRow.pickup_y,
    progressPct: rideRow.progress_pct ?? 0,
    createdAt: rideRow.created_at,
    updatedAt: rideRow.updated_at,
    ratingStars: rating?.stars,
    ratingTags: rating ? JSON.parse(rating.tags || '[]') : undefined,
    ratingComment: rating?.comment || undefined
  };
}
