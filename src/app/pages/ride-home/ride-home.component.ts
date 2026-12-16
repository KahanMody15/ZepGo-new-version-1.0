import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';
import { RiderBookingService } from '../../shared/services/rider-booking.service';
import { SavedLocation, VehicleCategory } from '../../shared/services/rider-booking.types';

interface SuggestionCard {
  id: 'suv' | 'sedan' | 'reserve' | 'intercity' | 'driver';
  title: string;
  description: string;
  badge?: string;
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
export class RideHomeComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly bookingService = inject(RiderBookingService);

  readonly subnavLinks: SubnavLink[] = [
    { label: 'Request a ride', route: '/', fragment: 'request-ride' },
    { label: 'See prices', route: '/', fragment: 'request-ride' },
    { label: 'SUV', route: '/services/suv' },
    { label: 'Sedan', route: '/services/sedan' },
    { label: 'Reserve', route: '/services/reserve' },
    { label: 'Intercity', route: '/services/intercity' },
    { label: 'Driver', route: '/services/driver' }
  ];

  readonly cities = this.bookingService.cities;
  savedLocations: SavedLocation[] = [];

  selectedCity = 'Ahmedabad, IN';
  showCityPicker = false;

  // Mobile-specific state
  mobileTab: 'Rides' | 'Reserve' | 'Intercity' | 'Driver' = 'Rides';
  mobileWhereTo = '';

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

  readonly suggestions: SuggestionCard[] = [
    {
      id: 'suv',
      title: 'SUV',
      description: 'Spacious 6-seater AC SUVs built for family trips, groups, and extra airport luggage.',
      route: '/services/suv'
    },
    {
      id: 'sedan',
      title: 'Sedan',
      description: 'Comfortable AC four-wheelers with smooth ride quality and generous boot space.',
      route: '/services/sedan'
    },
    {
      id: 'reserve',
      title: 'Reserve',
      description: 'Book your ride up to 90 days in advance with 15 min wait grace and free 60-min cancel.',
      badge: 'Book ahead',
      route: '/services/reserve'
    },
    {
      id: 'intercity',
      title: 'Intercity',
      description: 'Private city-to-city highway rides across Gujarat and India with upfront fares.',
      route: '/services/intercity'
    },
    {
      id: 'driver',
      title: 'Driver',
      description: 'Hire a verified professional chauffeur for your own car, hourly or outstation.',
      route: '/services/driver'
    }
  ];

  fareOptions: FarePreviewOption[] = [];

  faqs: FaqItem[] = [
    {
      question: 'How do I request a ride on ZepGo?',
      answer: 'Enter your pickup and dropoff locations in the Request a ride form, then click See prices to compare Sedan, SUV, Reserve, Intercity, and Driver options before confirming.',
      open: true
    },
    {
      question: 'What services does ZepGo offer?',
      answer: 'ZepGo focuses on five core mobility options: SUV (up to 6 seats), Sedan (up to 4 seats), Reserve (scheduled rides up to 90 days ahead), Intercity (city-to-city travel), and Driver (hire a verified chauffeur for your own car).',
      open: false
    },
    {
      question: 'How does ZepGo Reserve work?',
      answer: 'Choose Schedule for later or select Reserve to book up to 90 days in advance with 15 minutes of included pickup wait time and free cancellation up to 60 minutes ahead.',
      open: false
    },
    {
      question: 'Can I hire a personal driver for my own vehicle?',
      answer: 'Yes. Select ZepGo Driver to book a background-verified chauffeur for hourly city errands or outstation trips in your own car, or visit Drive with ZepGo to partner as a driver.',
      open: false
    },
    {
      question: 'Does ZepGo offer corporate or team travel accounts?',
      answer: 'Yes, ZepGo for Business helps companies manage employee commutes, airport trips, and consolidated billing from one dashboard.',
      open: false
    }
  ];

  ngOnInit(): void {
    this.bookingService.savedLocations$.subscribe((locs) => {
      this.savedLocations = locs;
    });
  }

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
      tag: q.category === 'Sedan' ? 'Popular' : q.category === 'Reserve' ? 'Book ahead' : undefined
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

  mobileQuickGo(dropoff?: string, vehicleOverride?: VehicleCategory): void {
    const vehicle: VehicleCategory =
      vehicleOverride ||
      (this.mobileTab === 'Reserve'
        ? 'Reserve'
        : this.mobileTab === 'Intercity'
          ? 'Intercity'
          : this.mobileTab === 'Driver'
            ? 'Driver'
            : 'Sedan');

    this.bookingService.setDraftRoute({
      city: this.selectedCity,
      pickup: this.currentSuggestions[0] || `City Center, ${this.selectedCity}`,
      dropoff: (dropoff || this.mobileWhereTo || this.currentSuggestions[1] || '').trim(),
      vehicle
    });
    this.router.navigate(['/rider']);
  }

  toggleFaq(index: number): void {
    this.faqs[index].open = !this.faqs[index].open;
  }
}
