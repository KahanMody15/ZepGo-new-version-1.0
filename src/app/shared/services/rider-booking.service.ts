import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { RealtimeService } from './realtime.service';
import {
  CityLandmark,
  PaymentMethod,
  RideBookingRecord,
  RideLifecycleStatus,
  SavedLocation,
  VehicleCategory,
  VehicleFareQuote
} from './rider-booking.types';

const TRIPS_KEY = 'zepgo_trips_v2';
const SAVED_KEY = 'zepgo_saved_locations_v2';

export interface ReceiptPayload {
  receiptId: string;
  adapter: string;
  rideId: string;
  city: string;
  pickup: string;
  dropoff: string;
  vehicle: VehicleCategory;
  distanceKm: number;
  discountApplied: number;
  promoCode: string | null;
  totalAmount: number;
  rideStatus: RideLifecycleStatus;
  issuedAt: string;
  payment: {
    id: string;
    method: PaymentMethod;
    status: string;
    referenceCode: string;
  };
}

export interface PrivacyPreferences {
  userId: string;
  shareLiveLocation: boolean;
  promotionalUpdates: boolean;
  usageAnalytics: boolean;
  deletionRequested: boolean;
  deletionReason: string;
  updatedAt: string;
}

@Injectable({ providedIn: 'root' })
export class RiderBookingService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly realtime = inject(RealtimeService);

  readonly cities = [
    'Ahmedabad, IN',
    'Surat, IN',
    'Vadodara, IN',
    'Rajkot, IN',
    'Bhavnagar, IN',
    'Gandhinagar, IN'
  ];

  readonly landmarks: CityLandmark[] = [
    // Ahmedabad
    { id: 'amd-nav', city: 'Ahmedabad, IN', name: 'Navrangpura Bus Stand, Ahmedabad', area: 'Central', lat: 23.037, lng: 72.561, mapX: 34, mapY: 54 },
    { id: 'amd-air', city: 'Ahmedabad, IN', name: 'Sardar Vallabhbhai Patel Intl Airport (AMD)', area: 'Hansol', lat: 23.073, lng: 72.626, mapX: 78, mapY: 22 },
    { id: 'amd-sg', city: 'Ahmedabad, IN', name: 'SG Highway, Bodakdev, Ahmedabad', area: 'West', lat: 23.040, lng: 72.507, mapX: 16, mapY: 48 },
    { id: 'amd-kal', city: 'Ahmedabad, IN', name: 'Kalupur Railway Station, Ahmedabad', area: 'Old City', lat: 23.026, lng: 72.601, mapX: 62, mapY: 60 },
    { id: 'amd-riv', city: 'Ahmedabad, IN', name: 'Sabarmati Riverfront, Ahmedabad', area: 'Riverfront', lat: 23.028, lng: 72.575, mapX: 48, mapY: 56 },
    { id: 'amd-pra', city: 'Ahmedabad, IN', name: 'Prahlad Nagar Corporate Road, Ahmedabad', area: 'South West', lat: 23.012, lng: 72.511, mapX: 20, mapY: 74 },
    // Surat
    { id: 'srt-ada', city: 'Surat, IN', name: 'Adajan Circle, Surat', area: 'West', lat: 21.195, lng: 72.793, mapX: 26, mapY: 44 },
    { id: 'srt-air', city: 'Surat, IN', name: 'Surat International Airport (STV)', area: 'Dumas', lat: 21.114, lng: 72.742, mapX: 18, mapY: 80 },
    { id: 'srt-pip', city: 'Surat, IN', name: 'Piplod Dumas Road, Surat', area: 'South', lat: 21.158, lng: 72.775, mapX: 36, mapY: 66 },
    { id: 'srt-stn', city: 'Surat, IN', name: 'Surat Railway Station', area: 'Central', lat: 21.205, lng: 72.841, mapX: 72, mapY: 36 },
    // Vadodara
    { id: 'bdq-alk', city: 'Vadodara, IN', name: 'Alkapuri, Vadodara', area: 'West', lat: 22.311, lng: 73.173, mapX: 30, mapY: 50 },
    { id: 'bdq-air', city: 'Vadodara, IN', name: 'Vadodara Airport (BDQ)', area: 'Harni', lat: 22.336, lng: 73.226, mapX: 76, mapY: 26 },
    { id: 'bdq-stn', city: 'Vadodara, IN', name: 'Sayajigunj Railway Station, Vadodara', area: 'Central', lat: 22.310, lng: 73.181, mapX: 48, mapY: 58 },
    // Rajkot
    { id: 'raj-rc', city: 'Rajkot, IN', name: 'Race Course Road, Rajkot', area: 'Central', lat: 22.303, lng: 70.795, mapX: 42, mapY: 50 },
    { id: 'raj-kal', city: 'Rajkot, IN', name: 'Kalawad Road, Rajkot', area: 'West', lat: 22.288, lng: 70.768, mapX: 20, mapY: 64 },
    { id: 'raj-air', city: 'Rajkot, IN', name: 'Rajkot International Airport (HSR)', area: 'Hirasar', lat: 22.385, lng: 71.031, mapX: 82, mapY: 24 },
    // Bhavnagar
    { id: 'bhv-wag', city: 'Bhavnagar, IN', name: 'Waghawadi Road, Bhavnagar', area: 'Central', lat: 21.764, lng: 72.144, mapX: 38, mapY: 52 },
    { id: 'bhv-air', city: 'Bhavnagar, IN', name: 'Bhavnagar Airport (BHU)', area: 'Subhashnagar', lat: 21.752, lng: 72.185, mapX: 76, mapY: 60 },
    { id: 'bhv-gar', city: 'Bhavnagar, IN', name: 'Gariyadhar Highway, Bhavnagar', area: 'West', lat: 21.732, lng: 72.102, mapX: 20, mapY: 74 },
    // Gandhinagar
    { id: 'gnd-sec', city: 'Gandhinagar, IN', name: 'Sector 11 Mahatma Mandir, Gandhinagar', area: 'Central', lat: 23.223, lng: 72.642, mapX: 44, mapY: 46 },
    { id: 'gnd-gift', city: 'Gandhinagar, IN', name: 'GIFT City Tower, Gandhinagar', area: 'South East', lat: 23.160, lng: 72.684, mapX: 74, mapY: 72 },
    { id: 'gnd-inf', city: 'Gandhinagar, IN', name: 'Infocity Gate, Gandhinagar', area: 'South', lat: 23.192, lng: 72.633, mapX: 28, mapY: 66 }
  ];

  private readonly savedSubject = new BehaviorSubject<SavedLocation[]>(this.loadSavedLocations());
  readonly savedLocations$ = this.savedSubject.asObservable();

  private readonly tripsSubject = new BehaviorSubject<RideBookingRecord[]>(this.loadTrips());
  readonly trips$ = this.tripsSubject.asObservable();

  private readonly draftRouteSubject = new BehaviorSubject<{
    city: string;
    pickup: string;
    dropoff: string;
    vehicle: VehicleCategory;
  }>({
    city: 'Ahmedabad, IN',
    pickup: 'Navrangpura Bus Stand, Ahmedabad',
    dropoff: 'Sardar Vallabhbhai Patel Intl Airport (AMD)',
    vehicle: 'Sedan'
  });
  readonly draftRoute$ = this.draftRouteSubject.asObservable();

  constructor() {
    this.realtime.connect();
    this.realtime.rideUpdated$.subscribe((ride) => this.upsertLocalRide(ride));
    this.realtime.rideGps$.subscribe((ride) => this.upsertLocalRide(ride));
    this.auth.user$.subscribe((u) => {
      if (u && this.auth.token) {
        void this.syncFromApi();
      }
    });
  }

  async syncFromApi(): Promise<void> {
    if (!this.auth.token) return;
    try {
      const [ridesRes, locRes] = await Promise.all([
        firstValueFrom(this.http.get<{ rides: RideBookingRecord[] }>('/api/rides', { headers: this.auth.authHeaders() })),
        firstValueFrom(this.http.get<{ locations: SavedLocation[] }>('/api/saved-locations', { headers: this.auth.authHeaders() }))
      ]);
      if (ridesRes?.rides) this.persistTrips(ridesRes.rides);
      if (locRes?.locations) this.persistSaved(locRes.locations);
    } catch {
      // Keep local fallback if API server is offline
    }
  }

  setDraftRoute(draft: Partial<{ city: string; pickup: string; dropoff: string; vehicle: VehicleCategory }>): void {
    this.draftRouteSubject.next({ ...this.draftRouteSubject.value, ...draft });
  }

  getLandmarksForCity(city: string): CityLandmark[] {
    return this.landmarks.filter((l) => l.city === city);
  }

  resolveLandmark(city: string, query: string, fallbackIndex = 0): CityLandmark {
    const cityList = this.getLandmarksForCity(city);
    const list = cityList.length ? cityList : this.landmarks;
    const clean = query.trim().toLowerCase();
    const matched = list.find(
      (l) => l.name.toLowerCase() === clean || l.name.toLowerCase().includes(clean)
    );
    if (matched) return matched;

    const base = list[fallbackIndex % list.length];
    const hash = Array.from(clean || 'zepgo').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    return {
      ...base,
      id: `custom_${hash}`,
      name: query.trim() || base.name,
      mapX: 18 + (hash % 64),
      mapY: 22 + ((hash * 7) % 56)
    };
  }

  calculateRouteMetrics(city: string, pickupText: string, dropoffText: string): {
    pickupPin: CityLandmark;
    dropoffPin: CityLandmark;
    distanceKm: number;
    etaMin: number;
  } {
    const pickupPin = this.resolveLandmark(city, pickupText, 0);
    const dropoffPin = this.resolveLandmark(city, dropoffText, 1);

    const dx = dropoffPin.mapX - pickupPin.mapX;
    const dy = dropoffPin.mapY - pickupPin.mapY;
    const pixelDist = Math.sqrt(dx * dx + dy * dy);
    const distanceKm = Number(Math.max(2.4, Math.min(34.5, pixelDist * 0.24)).toFixed(1));
    const etaMin = Math.max(8, Math.round(distanceKm * 2.1 + 5));

    return { pickupPin, dropoffPin, distanceKm, etaMin };
  }

  calculateVehicleQuotes(distanceKm: number, promoCode = ''): {
    quotes: VehicleFareQuote[];
    promoValid: boolean;
    promoMessage: string;
  } {
    const code = promoCode.trim().toUpperCase();
    const promoValid = code === 'ZEPGO20' || code === 'GREEN50';
    const discountAmount = code === 'GREEN50' ? 50 : code === 'ZEPGO20' ? 20 : 0;

    const specs: Array<{
      category: VehicleCategory;
      seats: string;
      base: number;
      perKm: number;
      fee: number;
      etaOffset: number;
      tagline: string;
    }> = [
      { category: 'Sedan', seats: '4 seats', base: 65, perKm: 17, fee: 12, etaOffset: 4, tagline: 'AC comfort • Extra boot space' },
      { category: 'SUV', seats: '6 seats', base: 95, perKm: 22, fee: 18, etaOffset: 6, tagline: 'Spacious family & airport SUV' },
      { category: 'Reserve', seats: 'Scheduled', base: 120, perKm: 18, fee: 15, etaOffset: 15, tagline: '15 min wait grace • Free cancel 60m prior' },
      { category: 'Intercity', seats: '4–6 seats', base: 180, perKm: 16, fee: 20, etaOffset: 12, tagline: 'Outstation city-to-city highway cab' },
      { category: 'Driver', seats: 'Your car', base: 149, perKm: 8, fee: 10, etaOffset: 14, tagline: 'Hire a verified chauffeur for your car' }
    ];

    const quotes: VehicleFareQuote[] = specs.map((s) => {
      const distanceCharge = Math.round(distanceKm * s.perKm);
      const rawTotal = s.base + distanceCharge + s.fee;
      const appliedDiscount = Math.min(discountAmount, Math.max(0, rawTotal - 40));
      return {
        category: s.category,
        seats: s.seats,
        etaMin: s.etaOffset,
        baseFare: s.base,
        distanceCharge,
        platformFee: s.fee,
        discount: appliedDiscount,
        totalFare: rawTotal - appliedDiscount,
        tagline: s.tagline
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

  async fetchServerFareQuotes(distanceKm: number, promoCode = ''): Promise<{
    quotes: VehicleFareQuote[];
    promoValid: boolean;
    promoMessage: string;
  }> {
    try {
      return await firstValueFrom(
        this.http.post<{ quotes: VehicleFareQuote[]; promoValid: boolean; promoMessage: string }>('/api/fares/estimate', {
          distanceKm,
          promoCode
        })
      );
    } catch {
      return this.calculateVehicleQuotes(distanceKm, promoCode);
    }
  }

  async createBooking(payload: {
    city: string;
    pickup: string;
    dropoff: string;
    pickupX?: number;
    pickupY?: number;
    dropoffX?: number;
    dropoffY?: number;
    distanceKm: number;
    etaMin: number;
    vehicle: VehicleCategory;
    fareTotal: number;
    discountApplied: number;
    paymentMethod: PaymentMethod;
    promoCode?: string;
    autoMatch?: boolean;
    simulatePaymentFailure?: boolean;
  }): Promise<{ ok: boolean; ride?: RideBookingRecord; error?: string; paymentFailed?: boolean }> {
    if (this.auth.token) {
      try {
        const res = await firstValueFrom(
          this.http.post<{ ride: RideBookingRecord }>(
            '/api/rides',
            {
              ...payload,
              idempotencyKey: `idem_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
            },
            { headers: this.auth.authHeaders() }
          )
        );
        this.upsertLocalRide(res.ride);
        this.realtime.subscribeToRide(res.ride.id);
        return { ok: true, ride: res.ride };
      } catch (err: any) {
        if (err?.status === 402) {
          return {
            ok: false,
            paymentFailed: true,
            error: err?.error?.error || 'Sandbox payment declined. Retry or choose Cash.'
          };
        }
        if (err?.status >= 400 && err?.status < 500) {
          return { ok: false, error: err?.error?.error || 'Could not create booking.' };
        }
      }
    }

    if (payload.simulatePaymentFailure) {
      return {
        ok: false,
        paymentFailed: true,
        error: `${payload.paymentMethod} sandbox declined the test transaction (simulated failure). Please retry or switch to Cash.`
      };
    }

    const driversByVehicle: Record<VehicleCategory, { name: string; model: string; plate: string; rating: number }> = {
      Sedan: { name: 'Karan Mehta', model: 'Tata Tigor EV', plate: 'GJ-01-ZS-7824', rating: 4.9 },
      SUV: { name: 'Vikram Jadeja', model: 'BYD eMAX 7 SUV', plate: 'GJ-01-ZX-9031', rating: 4.95 },
      Reserve: { name: 'Siddharth Joshi', model: 'MG ZS EV Reserve', plate: 'GJ-01-ZR-5520', rating: 4.92 },
      Intercity: { name: 'Harshvardhan Gohil', model: 'Toyota Innova Hycross', plate: 'GJ-01-ZI-3319', rating: 4.88 },
      Driver: { name: 'Prakash Parmar', model: 'Verified Personal Chauffeur', plate: 'Personal Car', rating: 4.94 }
    };

    const driver = driversByVehicle[payload.vehicle];
    const matched = payload.autoMatch !== false;
    const rideId = `ZG-${Math.floor(100000 + Math.random() * 899999)}`;
    const booking: RideBookingRecord = {
      id: rideId,
      city: payload.city,
      pickup: payload.pickup,
      dropoff: payload.dropoff,
      pickupX: payload.pickupX ?? 34,
      pickupY: payload.pickupY ?? 54,
      dropoffX: payload.dropoffX ?? 78,
      dropoffY: payload.dropoffY ?? 22,
      driverX: matched ? Math.max(12, (payload.pickupX ?? 34) - 8) : payload.pickupX ?? 34,
      driverY: matched ? Math.max(12, (payload.pickupY ?? 54) - 8) : payload.pickupY ?? 54,
      progressPct: 0,
      distanceKm: payload.distanceKm,
      etaMin: payload.etaMin,
      vehicle: payload.vehicle,
      fareTotal: payload.fareTotal,
      paymentMethod: payload.paymentMethod,
      paymentStatus: payload.paymentMethod === 'Cash' ? 'authorized' : 'paid',
      paymentReference: `MOCK-${rideId}`,
      promoCode: payload.promoCode || undefined,
      discountApplied: payload.discountApplied,
      status: matched ? 'accepted' : 'requested',
      tripPin: String(Math.floor(1000 + Math.random() * 9000)),
      driverName: matched ? driver.name : 'Searching nearby drivers...',
      driverRating: driver.rating,
      vehicleModel: driver.model,
      vehiclePlate: driver.plate,
      createdAt: new Date().toISOString()
    };

    this.upsertLocalRide(booking);
    return { ok: true, ride: booking };
  }

  async updateBookingStatus(
    bookingId: string,
    status: RideLifecycleStatus,
    options?: { demoAdvance?: boolean; tripPin?: string }
  ): Promise<{ ok: boolean; ride?: RideBookingRecord | null; error?: string }> {
    if (this.auth.token) {
      try {
        const res = await firstValueFrom(
          this.http.patch<{ ride: RideBookingRecord }>(
            `/api/rides/${bookingId}/status`,
            { status, demoAdvance: options?.demoAdvance ?? true, tripPin: options?.tripPin },
            { headers: this.auth.authHeaders() }
          )
        );
        this.upsertLocalRide(res.ride);
        return { ok: true, ride: res.ride };
      } catch (err: any) {
        if (err?.status >= 400 && err?.status < 500) {
          return { ok: false, error: err?.error?.error || 'Status update rejected.' };
        }
      }
    }

    const list = this.tripsSubject.value.map((t) => {
      if (t.id !== bookingId) return t;
      const nextProgress =
        status === 'arrived' ? 15 : status === 'in_progress' ? 55 : status === 'completed' ? 100 : t.progressPct;
      const nextDriverX =
        status === 'arrived'
          ? t.pickupX ?? 34
          : status === 'in_progress'
            ? ((t.pickupX ?? 34) + (t.dropoffX ?? 78)) / 2
            : status === 'completed'
              ? t.dropoffX ?? 78
              : t.driverX;
      const nextDriverY =
        status === 'arrived'
          ? t.pickupY ?? 54
          : status === 'in_progress'
            ? ((t.pickupY ?? 54) + (t.dropoffY ?? 22)) / 2
            : status === 'completed'
              ? t.dropoffY ?? 22
              : t.driverY;
      return { ...t, status, progressPct: nextProgress, driverX: nextDriverX, driverY: nextDriverY };
    });
    this.persistTrips(list);
    return { ok: true, ride: list.find((t) => t.id === bookingId) || null };
  }

  async rateBooking(bookingId: string, stars: number, tags: string[], comment: string): Promise<void> {
    if (this.auth.token) {
      try {
        const res = await firstValueFrom(
          this.http.post<{ ride: RideBookingRecord }>(
            `/api/rides/${bookingId}/rating`,
            { stars, tags, comment },
            { headers: this.auth.authHeaders() }
          )
        );
        this.upsertLocalRide(res.ride);
        return;
      } catch {
        // Fallback locally
      }
    }

    const list = this.tripsSubject.value.map((t) =>
      t.id === bookingId
        ? { ...t, ratingStars: stars, ratingTags: tags, ratingComment: comment.trim() }
        : t
    );
    this.persistTrips(list);
  }

  async addSavedLocation(loc: Omit<SavedLocation, 'id'>): Promise<{ ok: boolean; error?: string }> {
    if (!loc.label.trim() || !loc.address.trim()) {
      return { ok: false, error: 'Please enter both a label and an address.' };
    }

    if (this.auth.token) {
      try {
        const res = await firstValueFrom(
          this.http.post<{ location: SavedLocation }>('/api/saved-locations', loc, { headers: this.auth.authHeaders() })
        );
        this.persistSaved([res.location, ...this.savedSubject.value]);
        return { ok: true };
      } catch (err: any) {
        if (err?.status >= 400 && err?.status < 500) {
          return { ok: false, error: err?.error?.error || 'Unable to save location.' };
        }
      }
    }

    const item: SavedLocation = { ...loc, id: `loc_${Date.now()}` };
    this.persistSaved([item, ...this.savedSubject.value]);
    return { ok: true };
  }

  async removeSavedLocation(id: string): Promise<void> {
    if (this.auth.token) {
      try {
        await firstValueFrom(
          this.http.delete(`/api/saved-locations/${id}`, { headers: this.auth.authHeaders() })
        );
      } catch {
        // Continue local removal
      }
    }
    this.persistSaved(this.savedSubject.value.filter((l) => l.id !== id));
  }

  async fetchReceipt(rideId: string): Promise<ReceiptPayload | null> {
    if (this.auth.token) {
      try {
        const res = await firstValueFrom(
          this.http.get<{ receipt: ReceiptPayload }>(`/api/payments/${rideId}/receipt`, {
            headers: this.auth.authHeaders()
          })
        );
        return res.receipt;
      } catch {
        // Fallback locally
      }
    }
    const trip = this.tripsSubject.value.find((t) => t.id === rideId);
    if (!trip) return null;
    return {
      receiptId: `RCPT-${trip.id}`,
      adapter: 'ZepGo Mock Payment Adapter (No Live Charges)',
      rideId: trip.id,
      city: trip.city,
      pickup: trip.pickup,
      dropoff: trip.dropoff,
      vehicle: trip.vehicle,
      distanceKm: trip.distanceKm,
      discountApplied: trip.discountApplied,
      promoCode: trip.promoCode || null,
      totalAmount: trip.fareTotal,
      rideStatus: trip.status,
      issuedAt: trip.createdAt,
      payment: {
        id: `pay_${trip.id}`,
        method: trip.paymentMethod,
        status: trip.paymentStatus || (trip.status === 'completed' ? 'paid' : 'authorized'),
        referenceCode: trip.paymentReference || `MOCK-${trip.id}`
      }
    };
  }

  async submitSafetyReport(payload: {
    rideId?: string | null;
    reportType: 'sos_prototype' | 'safety_incident' | 'trip_share';
    details: string;
  }): Promise<{ ok: boolean; notice: string }> {
    const defaultNotice = 'Prototype UI log only — live emergency dispatch (112 / police) is NOT connected.';
    if (this.auth.token) {
      try {
        const res = await firstValueFrom(
          this.http.post<{ prototypeNotice: string }>('/api/safety/report', payload, {
            headers: this.auth.authHeaders()
          })
        );
        return { ok: true, notice: res.prototypeNotice || defaultNotice };
      } catch {
        // Fall through
      }
    }
    return { ok: true, notice: defaultNotice };
  }

  async submitSupportTicket(payload: {
    rideId?: string | null;
    category: string;
    subject: string;
    description: string;
  }): Promise<{ ok: boolean }> {
    if (this.auth.token) {
      try {
        await firstValueFrom(
          this.http.post('/api/support/tickets', payload, { headers: this.auth.authHeaders() })
        );
        return { ok: true };
      } catch {
        // Fall through
      }
    }
    return { ok: true };
  }

  async fetchPrivacyPreferences(): Promise<PrivacyPreferences> {
    if (this.auth.token) {
      try {
        const res = await firstValueFrom(
          this.http.get<{ preferences: PrivacyPreferences }>('/api/privacy/preferences', {
            headers: this.auth.authHeaders()
          })
        );
        return res.preferences;
      } catch {
        // Fall through
      }
    }
    return {
      userId: this.auth.currentUser?.id || 'demo_rider_1',
      shareLiveLocation: true,
      promotionalUpdates: false,
      usageAnalytics: true,
      deletionRequested: false,
      deletionReason: '',
      updatedAt: new Date().toISOString()
    };
  }

  async updatePrivacyPreferences(
    updates: Partial<Pick<PrivacyPreferences, 'shareLiveLocation' | 'promotionalUpdates' | 'usageAnalytics'>>
  ): Promise<PrivacyPreferences> {
    if (this.auth.token) {
      try {
        const res = await firstValueFrom(
          this.http.patch<{ preferences: PrivacyPreferences }>('/api/privacy/preferences', updates, {
            headers: this.auth.authHeaders()
          })
        );
        return res.preferences;
      } catch {
        // Fall through
      }
    }
    return {
      userId: this.auth.currentUser?.id || 'demo_rider_1',
      shareLiveLocation: updates.shareLiveLocation ?? true,
      promotionalUpdates: updates.promotionalUpdates ?? false,
      usageAnalytics: updates.usageAnalytics ?? true,
      deletionRequested: false,
      deletionReason: '',
      updatedAt: new Date().toISOString()
    };
  }

  async requestAccountDeletion(reason: string): Promise<{ ok: boolean; message: string }> {
    if (this.auth.token) {
      try {
        const res = await firstValueFrom(
          this.http.post<{ message: string }>('/api/privacy/delete-account', { reason }, {
            headers: this.auth.authHeaders()
          })
        );
        return { ok: true, message: res.message };
      } catch {
        // Fall through
      }
    }
    return {
      ok: true,
      message: 'Account deletion request recorded in prototype mode.'
    };
  }

  get activeRide(): RideBookingRecord | null {
    return (
      this.tripsSubject.value.find(
        (t) => t.status !== 'completed' && t.status !== 'cancelled'
      ) || null
    );
  }

  get tripsSnapshot(): RideBookingRecord[] {
    return this.tripsSubject.value;
  }

  private upsertLocalRide(ride: RideBookingRecord): void {
    const exists = this.tripsSubject.value.some((t) => t.id === ride.id);
    const next = exists
      ? this.tripsSubject.value.map((t) => (t.id === ride.id ? ride : t))
      : [ride, ...this.tripsSubject.value];
    this.persistTrips(next);
  }

  private persistTrips(trips: RideBookingRecord[]): void {
    this.tripsSubject.next(trips);
    try {
      localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
    } catch {
      // Ignore storage errors
    }
  }

  private persistSaved(locations: SavedLocation[]): void {
    this.savedSubject.next(locations);
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(locations));
    } catch {
      // Ignore storage errors
    }
  }

  private loadSavedLocations(): SavedLocation[] {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      if (raw) return JSON.parse(raw) as SavedLocation[];
    } catch {
      // Ignore parse errors
    }
    return [
      { id: 'loc_home', label: 'Home', address: 'Navrangpura Bus Stand, Ahmedabad', city: 'Ahmedabad, IN', tag: 'Home' },
      { id: 'loc_work', label: 'Work', address: 'SG Highway, Bodakdev, Ahmedabad', city: 'Ahmedabad, IN', tag: 'Work' },
      { id: 'loc_air', label: 'AMD Terminal', address: 'Sardar Vallabhbhai Patel Intl Airport (AMD)', city: 'Ahmedabad, IN', tag: 'Favorite' }
    ];
  }

  private loadTrips(): RideBookingRecord[] {
    try {
      const raw = localStorage.getItem(TRIPS_KEY);
      if (raw) return JSON.parse(raw) as RideBookingRecord[];
    } catch {
      // Ignore parse errors
    }
    return [
      {
        id: 'ZG-842190',
        city: 'Ahmedabad, IN',
        pickup: 'Navrangpura Bus Stand, Ahmedabad',
        dropoff: 'Sardar Vallabhbhai Patel Intl Airport (AMD)',
        distanceKm: 13.1,
        etaMin: 33,
        vehicle: 'Reserve',
        fareTotal: 371,
        paymentMethod: 'UPI (Demo)',
        discountApplied: 0,
        status: 'completed',
        tripPin: '4921',
        driverName: 'Siddharth Joshi',
        driverRating: 4.92,
        vehicleModel: 'MG ZS EV Reserve',
        vehiclePlate: 'GJ-01-ZR-5520',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        ratingStars: 5,
        ratingTags: ['On-time pickup', 'Clean vehicle']
      },
      {
        id: 'ZG-731044',
        city: 'Ahmedabad, IN',
        pickup: 'SG Highway, Bodakdev, Ahmedabad',
        dropoff: 'Sabarmati Riverfront, Ahmedabad',
        distanceKm: 7.4,
        etaMin: 19,
        vehicle: 'SUV',
        fareTotal: 276,
        paymentMethod: 'Cash',
        discountApplied: 0,
        status: 'completed',
        tripPin: '3108',
        driverName: 'Vikram Jadeja',
        driverRating: 4.95,
        vehicleModel: 'BYD eMAX 7 SUV',
        vehiclePlate: 'GJ-01-ZX-9031',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
      }
    ];
  }
}
