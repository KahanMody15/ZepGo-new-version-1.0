import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';
import { AuthService } from '../../shared/services/auth.service';
import { RiderBookingService } from '../../shared/services/rider-booking.service';
import { VehicleCategory } from '../../shared/services/rider-booking.types';

export interface ShowcaseOption {
  id: 'driver' | 'rider' | 'reserve' | 'intercity';
  title: string;
  subtitle: string;
  description: string;
  badge?: string;
  stripBadge?: string;
  metaPill: string;
  ctaLabel: string;
  route: string;
}

interface FarePreviewOption {
  name: VehicleCategory;
  eta: string;
  seats: string;
  price: number;
  tag?: string;
}

interface FaqItem {
  question: string;
  answer: string;
  open: boolean;
}

@Component({
  selector: 'app-ride-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SubnavComponent],
  templateUrl: './ride-home.component.html',
  styleUrls: ['./ride-home.component.css']
})
export class RideHomeComponent {
  private readonly router = inject(Router);
  private readonly bookingService = inject(RiderBookingService);
  readonly auth = inject(AuthService);

  readonly subnavLinks: SubnavLink[] = [
    { label: 'Driver', route: '/services/driver' },
    { label: 'Rider', route: '/rider' },
    { label: 'Reserve', route: '/services/reserve' },
    { label: 'Intercity', route: '/services/intercity' },
    { label: 'All Options', route: '/services' }
  ];

  readonly cities = this.bookingService.cities;

  selectedCity = 'Ahmedabad, IN';
  showCityPicker = false;
  mobileRideMenuOpen = false;

  pickupMode: 'now' | 'later' = 'now';
  pickupLocation = '';
  dropoffLocation = '';
  activeField: 'pickup' | 'dropoff' | null = null;
  scheduledDate = this.getDefaultDate();
  scheduledTime = '10:30';

  formError = '';
  showFarePreview = false;
  estimatedDistanceKm = 11.4;
  estimatedDurationMin = 24;
  selectedVehicle: VehicleCategory = 'Sedan';

  // Exact requested sequence: 1. Driver -> 2. Rider (direct SUV & Sedan booking) -> 3. Reserve -> 4. Intercity
  readonly suggestions: ShowcaseOption[] = [
    {
      id: 'driver',
      title: 'Driver',
      subtitle: 'Personal Chauffeur & Partner',
      description: 'Hire a background-verified driver for your own car hourly or outstation — or drive with ZepGo.',
      metaPill: 'Verified Chauffeur',
      ctaLabel: 'Explore Driver',
      route: '/services/driver'
    },
    {
      id: 'rider',
      title: 'Rider',
      subtitle: 'AC Sedan & 6-Seater SUV',
      description: 'Jump straight into booking an AC Sedan or spacious SUV with live map routes and upfront fares.',
      badge: 'SUV & Sedan',
      stripBadge: 'SUV & Sedan',
      metaPill: '4–6 Seats • Instant',
      ctaLabel: 'Book SUV / Sedan',
      route: '/rider'
    },
    {
      id: 'reserve',
      title: 'Reserve',
      subtitle: 'Scheduled Ahead of Time',
      description: 'Lock in your airport or meeting pickup up to 90 days in advance with 15 min wait grace.',
      badge: 'Book ahead',
      stripBadge: 'Book ahead',
      metaPill: 'Up to 90 Days',
      ctaLabel: 'View Reserve',
      route: '/services/reserve'
    },
    {
      id: 'intercity',
      title: 'Intercity',
      subtitle: 'City-to-City Highway Cabs',
      description: 'Comfortable one-way and round-trip highway rides between Ahmedabad, Surat, Vadodara & Rajkot.',
      metaPill: 'Outstation AC',
      ctaLabel: 'Explore Intercity',
      route: '/services/intercity'
    }
  ];

  fareOptions: FarePreviewOption[] = [];

  faqs: FaqItem[] = [
    {
      question: 'How do I book an SUV or Sedan ride on ZepGo?',
      answer: 'Click Rider anywhere on the homepage (or enter your pickup and dropoff above and click See prices) to compare SUV and Sedan fares and confirm your ride in seconds.',
      open: true
    },
    {
      question: 'What services does ZepGo offer?',
      answer: 'ZepGo offers four core experiences: Driver (hire a verified chauffeur for your car or partner with us), Rider (instant AC SUV and Sedan bookings), Reserve (book up to 90 days ahead), and Intercity (city-to-city highway rides).',
      open: false
    },
    {
      question: 'Do I need to create an account before logging in?',
      answer: 'Yes. For your security, you can either Sign up with your name, email/phone, and password, or use our one-click Test Demo Account on the Login page.',
      open: false
    },
    {
      question: 'How does ZepGo Reserve work?',
      answer: 'Choose Schedule for later or select Reserve to book up to 90 days in advance with 15 minutes of included pickup wait time and free cancellation up to 60 minutes ahead.',
      open: false
    },
    {
      question: 'Does ZepGo offer corporate or team travel accounts?',
      answer: 'Yes, ZepGo for Business helps companies manage employee commutes, airport trips, and consolidated billing from one dashboard.',
      open: false
    }
  ];

  private getDefaultDate(): string {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().split('T')[0];
  }

  get currentSuggestions(): string[] {
    return this.bookingService.getLandmarksForCity(this.selectedCity).map((l) => l.name);
  }

  selectCity(city: string): void {
    this.selectedCity = city;
    this.showCityPicker = false;
    this.pickupLocation = '';
    this.dropoffLocation = '';
    this.showFarePreview = false;
  }

  togglePickupMode(): void {
    this.pickupMode = this.pickupMode === 'now' ? 'later' : 'now';
  }

  fillCurrentLocation(): void {
    const spots = this.currentSuggestions;
    this.pickupLocation = spots[0] || `City Center, ${this.selectedCity}`;
    this.formError = '';
    this.activeField = null;
  }

  pickSuggestion(field: 'pickup' | 'dropoff', value: string): void {
    if (field === 'pickup') {
      this.pickupLocation = value;
    } else {
      this.dropoffLocation = value;
    }
    this.formError = '';
    this.activeField = null;
  }

  seePrices(): void {
    const pickup = this.pickupLocation.trim();
    const dropoff = this.dropoffLocation.trim();

    if (!pickup || !dropoff) {
      this.formError = 'Please enter both pickup and dropoff locations (or select a suggested landmark).';
      this.showFarePreview = false;
      return;
    }

    this.formError = '';
    const metrics = this.bookingService.calculateRouteMetrics(this.selectedCity, pickup, dropoff);
    this.estimatedDistanceKm = metrics.distanceKm;
    this.estimatedDurationMin = metrics.etaMin;
    const { quotes } = this.bookingService.calculateVehicleQuotes(this.estimatedDistanceKm);
    this.fareOptions = quotes.map((q) => ({
      name: q.category,
      eta: `${q.etaMin} min`,
      seats: q.seats,
      price: q.totalFare,
      tag: q.category === 'Sedan' ? 'Popular' : q.category === 'SUV' ? '6-Seater' : q.category === 'Reserve' ? 'Book ahead' : undefined
    }));
    this.showFarePreview = true;
  }

  continueToBooking(): void {
    this.bookingService.setDraftRoute({
      city: this.selectedCity,
      pickup: this.pickupLocation.trim() || this.currentSuggestions[0],
      dropoff: this.dropoffLocation.trim() || this.currentSuggestions[1],
      vehicle: this.selectedVehicle
    });
    this.router.navigate(['/rider']);
  }

  toggleFaq(index: number): void {
    this.faqs[index].open = !this.faqs[index].open;
  }
}
