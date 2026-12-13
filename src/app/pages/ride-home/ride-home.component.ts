import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';
import { RiderBookingService } from '../../shared/services/rider-booking.service';
import { VehicleCategory } from '../../shared/services/rider-booking.types';

interface SuggestionCard {
  id: string;
  title: string;
  description: string;
  badge?: string;
  route: string;
  icon: 'ride' | 'auto';
}

interface FarePreviewOption {
  name: string;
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

  readonly subnavLinks: SubnavLink[] = [
    { label: 'Request a ride', route: '/', fragment: 'request-ride' },
    { label: 'See prices', route: '/', fragment: 'request-ride' },
    { label: 'SUV', route: '/services/suv' },
    { label: 'Sedan', route: '/services/sedan' },
    { label: 'Bike', route: '/services/bike' },
    { label: 'Auto', route: '/services/auto' }
  ];

  readonly cities = [
    'Ahmedabad, IN',
    'Surat, IN',
    'Vadodara, IN',
    'Rajkot, IN',
    'Bhavnagar, IN',
    'Mumbai, IN',
    'Delhi, IN'
  ];

  readonly cityLandmarks: Record<string, string[]> = {
    'Ahmedabad, IN': [
      'Navrangpura Bus Stand, Ahmedabad',
      'Sardar Vallabhbhai Patel Intl Airport (AMD)',
      'SG Highway, Bodakdev, Ahmedabad',
      'Kalupur Railway Station, Ahmedabad',
      'Sabarmati Riverfront, Ahmedabad'
    ],
    'Surat, IN': [
      'Adajan Circle, Surat',
      'Surat International Airport (STV)',
      'Piplod Dumas Road, Surat',
      'Surat Railway Station'
    ],
    'Vadodara, IN': [
      'Alkapuri, Vadodara',
      'Vadodara Airport (BDQ)',
      'Sayajigunj Railway Station, Vadodara'
    ],
    'Rajkot, IN': [
      'Race Course Road, Rajkot',
      'Rajkot International Airport (HSR)',
      'Kalawad Road, Rajkot'
    ],
    'Bhavnagar, IN': [
      'Waghawadi Road, Bhavnagar',
      'Bhavnagar Airport (BHU)',
      'Gariyadhar Highway, Bhavnagar'
    ],
    'Mumbai, IN': [
      'Bandra Kurla Complex (BKC), Mumbai',
      'Chhatrapati Shivaji Maharaj Intl Airport (BOM)',
      'Andheri West Metro, Mumbai'
    ],
    'Delhi, IN': [
      'Connaught Place, New Delhi',
      'Indira Gandhi Intl Airport (DEL)',
      'Cyber Hub, Gurugram'
    ]
  };

  selectedCity = 'Ahmedabad, IN';
  showCityPicker = false;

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
  selectedVehicle = 'Sedan';

  readonly suggestions: SuggestionCard[] = [
    {
      id: 'suv',
      title: 'SUV',
      description: 'Spacious 6-seater AC SUVs built for family trips, groups, and extra airport luggage.',
      route: '/services/suv',
      icon: 'ride'
    },
    {
      id: 'sedan',
      title: 'Sedan',
      description: 'Comfortable AC four-wheelers with smooth ride quality and generous boot space.',
      route: '/services/sedan',
      icon: 'ride'
    },
    {
      id: 'bike',
      title: 'Bike',
      description: 'Quick, budget-friendly two-wheeler pickups to glide past peak city traffic.',
      route: '/services/bike',
      icon: 'auto'
    },
    {
      id: 'auto',
      title: 'Auto',
      description: 'Convenient doorstep three-wheeler auto-rickshaws with upfront transparent fares.',
      route: '/services/auto',
      icon: 'auto'
    }
  ];

  fareOptions: FarePreviewOption[] = [];

  faqs: FaqItem[] = [
    {
      question: 'How do I request a ride on ZepGo?',
      answer: 'Enter your pickup and dropoff locations in the Request a ride card above, then click See prices to compare Bike, Auto, Sedan, and SUV options before confirming.',
      open: true
    },
    {
      question: 'What vehicle categories does ZepGo offer?',
      answer: 'ZepGo offers four core ride categories: SUV (up to 6 seats), Sedan (up to 4 seats), Bike (1 rider with helmet), and Auto (up to 3 seats).',
      open: false
    },
    {
      question: 'How are fare estimates calculated in this prototype?',
      answer: 'Day 1–2 displays representative distance and fare estimates in demo mode across Bike, Auto, Sedan, and SUV. Live map routing and booking flow are scheduled for Day 3.',
      open: false
    },
    {
      question: 'How can I drive and earn with ZepGo?',
      answer: 'Visit the Drive page from the top bar to review flexible scheduling, earnings tracking, safety support, and driver onboarding details.',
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
    return this.cityLandmarks[this.selectedCity] || this.cityLandmarks['Ahmedabad, IN'];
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
    const seed = Math.max(4, ((pickup.length + dropoff.length) % 16) + 5);
    this.estimatedDistanceKm = Number((seed * 1.15).toFixed(1));
    this.estimatedDurationMin = Math.round(this.estimatedDistanceKm * 2.2 + 4);

    this.fareOptions = [
      { name: 'Bike', eta: '3 min away', seats: '1 seat', price: Math.round(25 + this.estimatedDistanceKm * 7) },
      { name: 'Auto', eta: '4 min away', seats: '3 seats', price: Math.round(35 + this.estimatedDistanceKm * 11) },
      { name: 'Sedan', eta: '5 min away', seats: '4 seats', price: Math.round(65 + this.estimatedDistanceKm * 17), tag: 'Popular' },
      { name: 'SUV', eta: '6 min away', seats: '6 seats', price: Math.round(95 + this.estimatedDistanceKm * 22), tag: 'Group / XL' }
    ];
    this.showFarePreview = true;
  }

  toggleFaq(index: number): void {
    this.faqs[index].open = !this.faqs[index].open;
  }

  continueToBooking(): void {
    const vehicle = (['SUV', 'Sedan', 'Bike', 'Auto'].includes(this.selectedVehicle)
      ? this.selectedVehicle
      : 'Sedan') as VehicleCategory;
    this.bookingService.setDraftRoute({
      city: this.selectedCity,
      pickup: this.pickupLocation.trim(),
      dropoff: this.dropoffLocation.trim(),
      vehicle
    });
    this.router.navigate(['/rider']);
  }
}
