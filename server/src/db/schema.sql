-- ZepGo Relational Schema (SQLite & PostgreSQL compatible structure)
-- Tables: users, drivers, vehicles, pricing, rides, payments, ratings

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('rider', 'driver', 'admin')),
  city TEXT NOT NULL DEFAULT 'Ahmedabad, IN',
  preferred_vehicle TEXT NOT NULL DEFAULT 'Sedan',
  is_demo_account INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS drivers (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  license_number TEXT NOT NULL,
  approval_status TEXT NOT NULL DEFAULT 'approved' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
  is_online INTEGER NOT NULL DEFAULT 0,
  is_available INTEGER NOT NULL DEFAULT 1,
  city TEXT NOT NULL DEFAULT 'Ahmedabad, IN',
  current_area TEXT NOT NULL,
  map_x REAL NOT NULL,
  map_y REAL NOT NULL,
  rating REAL NOT NULL DEFAULT 4.9,
  total_earnings REAL NOT NULL DEFAULT 0,
  completed_trips INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS vehicles (
  id TEXT PRIMARY KEY,
  driver_id TEXT NOT NULL REFERENCES drivers(id),
  category TEXT NOT NULL CHECK (category IN ('SUV', 'Sedan', 'Reserve', 'Intercity', 'Driver')),
  model TEXT NOT NULL,
  plate_number TEXT NOT NULL,
  seats TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS pricing (
  category TEXT PRIMARY KEY CHECK (category IN ('SUV', 'Sedan', 'Reserve', 'Intercity', 'Driver')),
  seats TEXT NOT NULL,
  base_fare REAL NOT NULL,
  per_km_rate REAL NOT NULL,
  platform_fee REAL NOT NULL,
  eta_offset_min INTEGER NOT NULL,
  tagline TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rides (
  id TEXT PRIMARY KEY,
  rider_id TEXT NOT NULL REFERENCES users(id),
  driver_id TEXT REFERENCES drivers(id),
  vehicle_id TEXT REFERENCES vehicles(id),
  city TEXT NOT NULL,
  pickup_address TEXT NOT NULL,
  dropoff_address TEXT NOT NULL,
  pickup_x REAL NOT NULL,
  pickup_y REAL NOT NULL,
  dropoff_x REAL NOT NULL,
  dropoff_y REAL NOT NULL,
  distance_km REAL NOT NULL,
  eta_min INTEGER NOT NULL,
  vehicle_category TEXT NOT NULL CHECK (vehicle_category IN ('SUV', 'Sedan', 'Reserve', 'Intercity', 'Driver')),
  fare_total REAL NOT NULL,
  discount_applied REAL NOT NULL DEFAULT 0,
  promo_code TEXT,
  payment_method TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('requested', 'accepted', 'arrived', 'in_progress', 'completed', 'cancelled')),
  trip_pin TEXT NOT NULL,
  idempotency_key TEXT UNIQUE,
  driver_x REAL,
  driver_y REAL,
  progress_pct INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  ride_id TEXT NOT NULL REFERENCES rides(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  amount REAL NOT NULL,
  method TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'authorized', 'paid', 'failed', 'refunded')),
  reference_code TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ratings (
  id TEXT PRIMARY KEY,
  ride_id TEXT UNIQUE NOT NULL REFERENCES rides(id),
  rider_id TEXT NOT NULL REFERENCES users(id),
  driver_id TEXT REFERENCES drivers(id),
  stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  tags TEXT NOT NULL DEFAULT '[]',
  comment TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS saved_locations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  label TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  tag TEXT NOT NULL CHECK (tag IN ('Home', 'Work', 'Favorite')),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS support_tickets (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  user_name TEXT NOT NULL,
  ride_id TEXT REFERENCES rides(id),
  category TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'resolved')),
  resolution_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS safety_reports (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  ride_id TEXT REFERENCES rides(id),
  report_type TEXT NOT NULL CHECK (report_type IN ('sos_prototype', 'safety_incident', 'trip_share')),
  details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'logged',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS privacy_preferences (
  user_id TEXT PRIMARY KEY REFERENCES users(id),
  share_live_location INTEGER NOT NULL DEFAULT 1,
  promotional_updates INTEGER NOT NULL DEFAULT 0,
  usage_analytics INTEGER NOT NULL DEFAULT 1,
  deletion_requested INTEGER NOT NULL DEFAULT 0,
  deletion_reason TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);
