export type VehicleCategory = 'Sedan' | 'SUV' | 'Reserve' | 'Intercity' | 'Driver';

export type RideLifecycleStatus =
  | 'requested'
  | 'accepted'
  | 'arrived'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type PaymentMethod = 'UPI (Demo)' | 'Card (Sandbox)' | 'Cash';

export interface CityLandmark {
  id: string;
  city: string;
  name: string;
  area: string;
  lat: number;
  lng: number;
  mapX: number; // 0..100 SVG coordinate
  mapY: number; // 0..100 SVG coordinate
}

export interface VehicleFareQuote {
  category: VehicleCategory;
  seats: string;
  etaMin: number;
  baseFare: number;
  distanceCharge: number;
  platformFee: number;
  discount: number;
  totalFare: number;
  tagline: string;
}

export interface SavedLocation {
  id: string;
  label: string;
  address: string;
  city: string;
  tag: 'Home' | 'Work' | 'Favorite';
}

export interface RideBookingRecord {
  id: string;
  city: string;
  pickup: string;
  dropoff: string;
  pickupX?: number;
  pickupY?: number;
  dropoffX?: number;
  dropoffY?: number;
  driverX?: number;
  driverY?: number;
  progressPct?: number;
  distanceKm: number;
  etaMin: number;
  vehicle: VehicleCategory;
  fareTotal: number;
  paymentMethod: PaymentMethod;
  paymentStatus?: 'pending' | 'authorized' | 'paid' | 'failed' | 'refunded';
  paymentReference?: string;
  promoCode?: string;
  discountApplied: number;
  status: RideLifecycleStatus;
  tripPin: string;
  driverName: string;
  driverRating: number;
  vehicleModel: string;
  vehiclePlate: string;
  createdAt: string;
  ratingStars?: number;
  ratingTags?: string[];
  ratingComment?: string;
}
