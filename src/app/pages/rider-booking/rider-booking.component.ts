import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';
import { AuthService } from '../../shared/services/auth.service';
import { RiderBookingService } from '../../shared/services/rider-booking.service';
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
export class RiderBookingComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly bookingService = inject(RiderBookingService);

  readonly subnavLinks: SubnavLink[] = [
    { label: 'Book a ride', route: '/rider' },
    { label: 'Trip History', route: '/trips' },
    { label: 'Saved Locations', route: '/profile', fragment: 'saved' },
    { label: 'Ride Options', route: '/services' }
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
  promoInput = '';
  appliedPromo = '';
  promoMessage = '';
  promoIsError = false;

  routeError = '';
  step: 'route' | 'confirm' | 'active' = 'route';

  activeRide: RideBookingRecord | null = null;
  cancelConfirmOpen = false;

  ratingStars = 5;
  selectedTags: string[] = ['On-time pickup'];
  ratingComment = '';
  ratingSubmitted = false;

  ngOnInit(): void {
    this.bookingService.savedLocations$.subscribe((locs) => {
      this.savedLocations = locs;
    });

    const draft = this.bookingService.draftRoute$;
    draft.subscribe((d) => {
      this.selectedCity = d.city;
      this.pickupQuery = d.pickup;
      this.dropoffQuery = d.dropoff;
      this.selectedVehicle = d.vehicle;
      this.refreshCityLandmarks();
      this.recalculateRoute();
    });

    const ongoing = this.bookingService.activeRide;
    if (ongoing) {
      this.activeRide = ongoing;
      this.selectedCity = ongoing.city;
      this.pickupQuery = ongoing.pickup;
      this.dropoffQuery = ongoing.dropoff;
      this.selectedVehicle = ongoing.vehicle;
      this.refreshCityLandmarks();
      this.recalculateRoute();
      this.step = 'active';
    }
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

  get routeMidpoint(): { x: number; y: number } {
    if (!this.pickupPin || !this.dropoffPin) return { x: 50, y: 50 };
    return {
      x: (this.pickupPin.mapX + this.dropoffPin.mapX) / 2,
      y: Math.max(12, Math.min(88, (this.pickupPin.mapY + this.dropoffPin.mapY) / 2 - 8))
    };
  }

  get driverMapPos(): { x: number; y: number } {
    if (!this.pickupPin || !this.dropoffPin || !this.activeRide) return { x: 50, y: 50 };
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

  applyPromo(): void {
    const result = this.bookingService.calculateVehicleQuotes(this.distanceKm, this.promoInput);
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
    this.step = 'confirm';
  }

  confirmBooking(autoDemoLogin = false): void {
    if (autoDemoLogin && !this.auth.isLoggedIn) {
      this.auth.loginWithTestAccount('rider');
    }
    const quote = this.selectedQuote;
    if (!quote || this.routeError) return;

    this.activeRide = this.bookingService.createBooking({
      city: this.selectedCity,
      pickup: this.pickupQuery.trim(),
      dropoff: this.dropoffQuery.trim(),
      distanceKm: this.distanceKm,
      etaMin: this.etaMin,
      vehicle: this.selectedVehicle,
      fareTotal: quote.totalFare,
      discountApplied: quote.discount,
      paymentMethod: this.selectedPayment,
      promoCode: this.appliedPromo || undefined
    });
    this.ratingStars = 5;
    this.selectedTags = ['On-time pickup'];
    this.ratingComment = '';
    this.ratingSubmitted = false;
    this.cancelConfirmOpen = false;
    this.step = 'active';
  }

  advanceDemoStatus(): void {
    if (!this.activeRide) return;
    const order: RideLifecycleStatus[] = ['accepted', 'arrived', 'in_progress', 'completed'];
    const idx = order.indexOf(this.activeRide.status);
    if (idx >= 0 && idx < order.length - 1) {
      this.activeRide = this.bookingService.updateBookingStatus(this.activeRide.id, order[idx + 1]);
    }
  }

  cancelActiveRide(): void {
    if (!this.activeRide) return;
    this.activeRide = this.bookingService.updateBookingStatus(this.activeRide.id, 'cancelled');
    this.cancelConfirmOpen = false;
  }

  toggleTag(tag: string): void {
    if (this.selectedTags.includes(tag)) {
      this.selectedTags = this.selectedTags.filter((t) => t !== tag);
    } else {
      this.selectedTags = [...this.selectedTags, tag];
    }
  }

  submitRating(): void {
    if (!this.activeRide) return;
    this.bookingService.rateBooking(this.activeRide.id, this.ratingStars, this.selectedTags, this.ratingComment);
    this.ratingSubmitted = true;
  }

  startNewRide(): void {
    this.activeRide = null;
    this.step = 'route';
    this.recalculateRoute();
  }
}
