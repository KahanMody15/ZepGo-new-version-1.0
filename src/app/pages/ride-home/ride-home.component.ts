import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';

interface SuggestionCard {
  id: string;
  title: string;
  description: string;
  badge?: string;
  route: string;
  icon: 'ride' | 'reserve' | 'auto' | 'intercity' | 'airport' | 'parcel';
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
  readonly subnavLinks: SubnavLink[] = [
    { label: 'Request a ride', route: '/', fragment: 'request-ride' },
    { label: 'Reserve a ride', route: '/services/reserve' },
    { label: 'See prices', route: '/', fragment: 'request-ride' },
    { label: 'Explore ride options', route: '/services' },
    { label: 'Airport rides', route: '/services/airport' }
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
  selectedVehicle = 'Mini';

  reserveDate = this.getDefaultDate();
  reserveTime = '09:00';
  reserveConfirmed = false;

  readonly suggestions: SuggestionCard[] = [
    {
      id: 'ride',
      title: 'Ride',
      description: 'Go anywhere with ZepGo. Request an AC Mini, Sedan, or XL and get picked up in minutes.',
      route: '/services/mini',
      icon: 'ride'
    },
    {
      id: 'reserve',
      title: 'Reserve',
      description: 'Reserve your ride up to 90 days in advance so you can relax on the day of your trip.',
      route: '/services/reserve',
      icon: 'reserve'
    },
    {
      id: 'auto',
      title: 'Auto & Bike',
      description: 'Beat city traffic with quick, affordable Bike and Auto doorstep pickups.',
      route: '/services/auto',
      icon: 'auto'
    },
    {
      id: 'intercity',
      title: 'Intercity',
      description: 'Comfortable point-to-point outstation rides between cities across Gujarat & India.',
      route: '/services/intercity',
      icon: 'intercity'
    },
    {
      id: 'airport',
      title: 'Airport',
      description: 'Reliable airport pickups and dropoffs with scheduled timing and extra wait grace.',
      route: '/services/airport',
      icon: 'airport'
    },
    {
      id: 'parcel',
      title: 'Parcel',
      description: 'Same-day local courier and package delivery across your city.',
      badge: 'Planned',
      route: '/services/parcel',
      icon: 'parcel'
    }
  ];

  fareOptions: FarePreviewOption[] = [];

  faqs: FaqItem[] = [
    {
      question: 'How do I request a ride on ZepGo?',
      answer: 'Enter your pickup and dropoff locations in the Request a ride card above, then click See prices to compare Bike, Auto, Mini, Sedan, and XL options before confirming.',
      open: true
    },
    {
      question: 'Can I reserve a ZepGo ride in advance?',
      answer: 'Yes. Switch the timing selector to Schedule for later or use the Plan for later section to lock in a pickup time up to 90 days ahead with free cancellation up to 60 minutes before pickup.',
      open: false
    },
    {
      question: 'What vehicle categories does ZepGo offer?',
      answer: 'ZepGo offers Bike, Auto, Mini, Sedan, and XL for everyday city travel, plus Reserve, Intercity, and Airport transfers. Parcel delivery is marked as a planned service.',
      open: false
    },
    {
      question: 'How are fare estimates calculated in this prototype?',
      answer: 'Day 1 displays representative distance and fare estimates in demo mode. Live map routing, database persistence, and driver matching are scheduled across Days 3 to 5 of the sprint.',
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
      { name: 'Mini', eta: '5 min away', seats: '4 seats', price: Math.round(55 + this.estimatedDistanceKm * 14), tag: 'Best value' },
      { name: 'Sedan', eta: '6 min away', seats: '4 seats', price: Math.round(75 + this.estimatedDistanceKm * 17) },
      { name: 'XL', eta: '8 min away', seats: '6 seats', price: Math.round(110 + this.estimatedDistanceKm * 22) }
    ];
    this.showFarePreview = true;
  }

  confirmReservePreview(): void {
    this.reserveConfirmed = true;
  }

  toggleFaq(index: number): void {
    this.faqs[index].open = !this.faqs[index].open;
  }
}
