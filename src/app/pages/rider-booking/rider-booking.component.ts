import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';
import { AuthService } from '../../shared/services/auth.service';
import { RiderBookingService } from '../../shared/services/rider-booking.service';
import { RealtimeService } from '../../shared/services/realtime.service';
import {
  CityLandmark,
  PaymentMethod,
  RideBookingRecord,
  RideLifecycleStatus,
  SavedLocation,
  VehicleCategory,
  VehicleFareQuote
} from '../../shared/services/rider-booking.types';

@Component({
  selector: 'app-rider-booking',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SubnavComponent],
  templateUrl: './rider-booking.component.html',
  styleUrls: ['./rider-booking.component.css']
})
export class RiderBookingComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  private readonly bookingService = inject(RiderBookingService);
  private readonly realtime = inject(RealtimeService);

  readonly subnavLinks: SubnavLink[] = [
    { label: 'Book a ride', route: '/rider' },
    { label: 'Driver Portal', route: '/driver' },
    { label: 'Trip History', route: '/trips' },
    { label: 'Saved Locations', route: '/profile', fragment: 'saved' }
  ];

  readonly cities = this.bookingService.cities;
  readonly paymentMethods: PaymentMethod[] = ['UPI (Demo)', 'Card (Sandbox)', 'Cash'];
  readonly feedbackTagOptions = ['On-time pickup', 'Clean vehicle', 'Polite driver', 'Smooth route'];

  selectedCity = 'Ahmedabad, IN';
  pickupQuery = '';
  dropoffQuery = '';
  activeAutocomplete: 'pickup' | 'dropoff' | null = null;
  savedAssignTarget: 'pickup' | 'dropoff' = 'pickup';

  savedLocations: SavedLocation[] = [];
  cityLandmarks: CityLandmark[] = [];

  pickupPin!: CityLandmark;
  dropoffPin!: CityLandmark;
  distanceKm = 0;
  etaMin = 0;

  quotes: VehicleFareQuote[] = [];
  selectedVehicle: VehicleCategory = 'Sedan';
  selectedPayment: PaymentMethod = 'UPI (Demo)';
  autoMatchDriver = false;
  promoInput = '';
  appliedPromo = '';
  promoMessage = '';
  promoIsError = false;

  routeError = '';
  bookingError = '';
  isSubmitting = false;
  step: 'route' | 'confirm' | 'active' = 'route';

  activeRide: RideBookingRecord | null = null;
  cancelConfirmOpen = false;

  ratingStars = 5;
  selectedTags: string[] = ['On-time pickup'];
  ratingComment = '';
  ratingSubmitted = false;

  private subs: Subscription[] = [];

  ngOnInit(): void {
    this.realtime.connect();

    this.subs.push(
      this.bookingService.savedLocations$.subscribe((locs) => {
        this.savedLocations = locs;
      }),
      this.bookingService.draftRoute$.subscribe((d) => {
        if (this.step !== 'active') {
          this.selectedCity = d.city;
          this.pickupQuery = d.pickup;
          this.dropoffQuery = d.dropoff;
          this.selectedVehicle = d.vehicle;
          this.refreshCityLandmarks();
          this.recalculateRoute();
        }
      }),
      this.bookingService.trips$.subscribe((trips) => {
        if (this.activeRide) {
          const updated = trips.find((t) => t.id === this.activeRide?.id);
          if (updated) this.activeRide = updated;
        }
      })
    );

    const ongoing = this.bookingService.activeRide;
    if (ongoing) {
      this.activeRide = ongoing;
      this.selectedCity = ongoing.city;
      this.pickupQuery = ongoing.pickup;
      this.dropoffQuery = ongoing.dropoff;
      this.selectedVehicle = ongoing.vehicle;
      this.refreshCityLandmarks();
      this.recalculateRoute();
      this.realtime.subscribeToRide(ongoing.id);
      this.step = 'active';
    }
  }

  ngOnDestroy(): void {
    this.subs.forEach((s) => s.unsubscribe());
  }

  get filteredLandmarks(): CityLandmark[] {
    const q = (this.activeAutocomplete === 'pickup' ? this.pickupQuery : this.dropoffQuery).trim().toLowerCase();
    if (!q) return this.cityLandmarks;
    return this.cityLandmarks.filter(
      (l) => l.name.toLowerCase().includes(q) || l.area.toLowerCase().includes(q)
    );
  }

  get selectedQuote(): VehicleFareQuote | undefined {
    return this.quotes.find((q) => q.category === this.selectedVehicle);
  }

  get routePathD(): string {
    if (!this.pickupPin || !this.dropoffPin) return '';
    const x1 = this.pickupPin.mapX;
    const y1 = this.pickupPin.mapY;
    const x2 = this.dropoffPin.mapX;
    const y2 = this.dropoffPin.mapY;
    const cx = (x1 + x2) / 2;
    const cy = Math.max(8, Math.min(92, (y1 + y2) / 2 - 12));
    return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
  }

  get driverMapPos(): { x: number; y: number } {
    if (!this.pickupPin || !this.dropoffPin || !this.activeRide) return { x: 50, y: 50 };
    if (this.activeRide.driverX !== undefined && this.activeRide.driverY !== undefined) {
      return { x: this.activeRide.driverX, y: this.activeRide.driverY };
    }
    const status = this.activeRide.status;
    if (status === 'accepted') {
      return {
        x: Math.max(10, this.pickupPin.mapX - 8),
        y: Math.max(10, this.pickupPin.mapY - 8)
      };
    }
    if (status === 'arrived') {
      return { x: this.pickupPin.mapX, y: this.pickupPin.mapY };
    }
    if (status === 'in_progress') {
      return {
        x: (this.pickupPin.mapX + this.dropoffPin.mapX) / 2,
        y: (this.pickupPin.mapY + this.dropoffPin.mapY) / 2 - 5
      };
    }
    return { x: this.dropoffPin.mapX, y: this.dropoffPin.mapY };
  }

  onCityChange(): void {
    this.refreshCityLandmarks();
    if (this.cityLandmarks.length >= 2) {
      this.pickupQuery = this.cityLandmarks[0].name;
      this.dropoffQuery = this.cityLandmarks[1].name;
    }
    this.recalculateRoute();
  }

  refreshCityLandmarks(): void {
    this.cityLandmarks = this.bookingService.getLandmarksForCity(this.selectedCity);
  }

  selectAutocomplete(field: 'pickup' | 'dropoff', name: string): void {
    if (field === 'pickup') this.pickupQuery = name;
    else this.dropoffQuery = name;
    this.activeAutocomplete = null;
    this.recalculateRoute();
  }

  applySavedLocation(loc: SavedLocation): void {
    if (loc.city !== this.selectedCity) {
      this.selectedCity = loc.city;
      this.refreshCityLandmarks();
    }
    if (this.savedAssignTarget === 'pickup') {
      this.pickupQuery = loc.address;
    } else {
      this.dropoffQuery = loc.address;
    }
    this.recalculateRoute();
  }

  clickMapLandmark(pin: CityLandmark): void {
    if (this.step !== 'route') return;
    if (this.savedAssignTarget === 'pickup') {
      this.pickupQuery = pin.name;
      this.savedAssignTarget = 'dropoff';
    } else {
      this.dropoffQuery = pin.name;
      this.savedAssignTarget = 'pickup';
    }
    this.recalculateRoute();
  }

  swapLocations(): void {
    const tmp = this.pickupQuery;
    this.pickupQuery = this.dropoffQuery;
    this.dropoffQuery = tmp;
    this.recalculateRoute();
  }

  recalculateRoute(): void {
    const p = this.pickupQuery.trim();
    const d = this.dropoffQuery.trim();

    if (!p || !d) {
      this.routeError = 'Enter both a pickup and a dropoff location to see fares.';
      return;
    }
    if (p.toLowerCase() === d.toLowerCase()) {
      this.routeError = 'Pickup and dropoff locations cannot be the same.';
      return;
    }

    this.routeError = '';
    const metrics = this.bookingService.calculateRouteMetrics(this.selectedCity, p, d);
    this.pickupPin = metrics.pickupPin;
    this.dropoffPin = metrics.dropoffPin;
    this.distanceKm = metrics.distanceKm;
    this.etaMin = metrics.etaMin;
    this.updateQuotes();
  }

  async applyPromo(): Promise<void> {
    const result = await this.bookingService.fetchServerFareQuotes(this.distanceKm, this.promoInput);
    this.quotes = result.quotes;
    this.promoMessage = result.promoMessage;
    this.promoIsError = !result.promoValid && !!this.promoInput.trim();
    this.appliedPromo = result.promoValid ? this.promoInput.trim().toUpperCase() : '';
  }

  private updateQuotes(): void {
    const result = this.bookingService.calculateVehicleQuotes(this.distanceKm, this.appliedPromo);
    this.quotes = result.quotes;
  }

  proceedToConfirm(): void {
    this.recalculateRoute();
    if (this.routeError || !this.selectedQuote) return;
    this.bookingError = '';
    this.step = 'confirm';
  }

  async confirmBooking(autoDemoLogin = false): Promise<void> {
    if (autoDemoLogin && (!this.auth.isLoggedIn || this.auth.currentUser?.role === 'driver')) {
      await this.auth.loginWithTestAccount('rider');
    }
    const quote = this.selectedQuote;
    if (!quote || this.routeError || this.isSubmitting) return;

    this.isSubmitting = true;
    this.bookingError = '';

    const res = await this.bookingService.createBooking({
      city: this.selectedCity,
      pickup: this.pickupQuery.trim(),
      dropoff: this.dropoffQuery.trim(),
      pickupX: this.pickupPin.mapX,
      pickupY: this.pickupPin.mapY,
      dropoffX: this.dropoffPin.mapX,
      dropoffY: this.dropoffPin.mapY,
      distanceKm: this.distanceKm,
      etaMin: this.etaMin,
      vehicle: this.selectedVehicle,
      fareTotal: quote.totalFare,
      discountApplied: quote.discount,
      paymentMethod: this.selectedPayment,
      promoCode: this.appliedPromo || undefined,
      autoMatch: this.autoMatchDriver
    });

    this.isSubmitting = false;

    if (!res.ok || !res.ride) {
      this.bookingError = res.error || 'Could not create ride booking.';
      return;
    }

    this.activeRide = res.ride;
    this.ratingStars = 5;
    this.selectedTags = ['On-time pickup'];
    this.ratingComment = '';
    this.ratingSubmitted = false;
    this.cancelConfirmOpen = false;
    this.step = 'active';
  }

  async advanceDemoStatus(): Promise<void> {
    if (!this.activeRide) return;
    const order: RideLifecycleStatus[] = ['requested', 'accepted', 'arrived', 'in_progress', 'completed'];
    const idx = order.indexOf(this.activeRide.status);
    if (idx >= 0 && idx < order.length - 1) {
      const next = order[idx + 1];
      const res = await this.bookingService.updateBookingStatus(this.activeRide.id, next, {
        demoAdvance: true,
        tripPin: next === 'in_progress' ? this.activeRide.tripPin : undefined
      });
      if (res.ok && res.ride) {
        this.activeRide = res.ride;
      } else if (res.error) {
        this.bookingError = res.error;
      }
    }
  }

  async cancelActiveRide(): Promise<void> {
    if (!this.activeRide) return;
    const res = await this.bookingService.updateBookingStatus(this.activeRide.id, 'cancelled', {
      demoAdvance: true
    });
    if (res.ok && res.ride) {
      this.activeRide = res.ride;
    }
    this.cancelConfirmOpen = false;
  }

  toggleTag(tag: string): void {
    if (this.selectedTags.includes(tag)) {
      this.selectedTags = this.selectedTags.filter((t) => t !== tag);
    } else {
      this.selectedTags = [...this.selectedTags, tag];
    }
  }

  async submitRating(): Promise<void> {
    if (!this.activeRide) return;
    await this.bookingService.rateBooking(this.activeRide.id, this.ratingStars, this.selectedTags, this.ratingComment);
    this.ratingSubmitted = true;
  }

  startNewRide(): void {
    this.activeRide = null;
    this.bookingError = '';
    this.step = 'route';
    this.recalculateRoute();
  }
}
