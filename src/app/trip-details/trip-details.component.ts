import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

interface RideOption {
  from: string;
  to: string;
  type: 'shared' | 'private';
  duration?: string;
}

interface RideCategory {
  title: string;
  description: string;
  options: RideOption[];
}

@Component({
  selector: 'app-trip-details',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './trip-details.component.html',
  styleUrls: ['./trip-details.component.css']
})
export class TripDetailsComponent {

  rideCategories: RideCategory[] = [

    {
      title: 'One Way Shared Ride',
      description: 'ZepGo Hub to Hub - Economical & Efficient',
      options: [
        { from: 'Ahmedabad', to: 'Mehsana', type: 'shared' },
        { from: 'Ahmedabad', to: 'Vadodara', type: 'shared' },
        { from: 'Mehsana', to: 'Vadodara', type: 'shared' }
      ]
    },

    {
      title: 'Round Way Shared Ride',
      description: 'ZepGo Hub to Hub - 5 Hour Stay Included',
      options: [
        {
          from: 'Ahmedabad',
          to: 'Mehsana',
          type: 'shared',
          duration: '5 Hour'
        },
        {
          from: 'Ahmedabad',
          to: 'Vadodara',
          type: 'shared',
          duration: '5 Hour'
        },
        {
          from: 'Mehsana',
          to: 'Vadodara',
          type: 'shared',
          duration: '5 Hour'
        }
      ]
    },

    {
      title: 'One Way Private Ride',
      description: 'Pickup to Drop - Direct & Personalized',
      options: [
        { from: 'Ahmedabad', to: 'Mehsana', type: 'private' },
        { from: 'Ahmedabad', to: 'Vadodara', type: 'private' },
        { from: 'Mehsana', to: 'Vadodara', type: 'private' }
      ]
    },

    {
      title: 'Round Way Private Ride',
      description: 'Pickup to Drop - Direct & Personalized - 5 Hour Stay Included',
      options: [
        {
          from: 'Ahmedabad',
          to: 'Mehsana',
          type: 'private',
          duration: '5 Hour'
        },
        {
          from: 'Ahmedabad',
          to: 'Vadodara',
          type: 'private',
          duration: '5 Hour'
        },
        {
          from: 'Mehsana',
          to: 'Vadodara',
          type: 'private',
          duration: '5 Hour'
        }
      ]
    }

  ];

  facilities = [
    'Premium EV vehicles',
    'Fast charging stations',
    'Complimentary water bottles',
    'Sanitized interiors',
    'GPS tracking & live support'
  ];

  contacts = [
    { name: 'Rahul Zala', phone: '+91 96383 36198' },
    { name: 'Brijesh Thakkar', phone: '+91 72260 26686' }
  ];

  showDialog = false;
  showContacts = false;
  selectedOption: RideOption | null = null;

  constructor(private router: Router) {}

  bookRide(): void {
    this.router.navigate(['/booking/form']);
  }

  openDetails(option: RideOption): void {
    this.selectedOption = option;
    this.showContacts = false;
    this.showDialog = true;
  }

  closeDetails(): void {
    this.showDialog = false;
    this.showContacts = false;
    this.selectedOption = null;
  }

  confirmBooking(): void {
    // Instead of immediately routing, show contact list so user can call support
    this.showContacts = true;
  }

  startBooking(): void {
    this.closeDetails();
    this.bookRide();
  }
}