import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';

@Component({
  selector: 'app-help-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SubnavComponent],
  styleUrls: ['../../shared/styles/marketing-page.css'],
  template: `
    <app-subnav title="Help" [links]="subnavLinks"></app-subnav>

    <main class="zg-page-wrap">
      <section class="zg-section">
        <div class="zg-container">
          <h1 class="zg-split-hero-title">Welcome to ZepGo Support</h1>
          <p class="zg-split-hero-desc">
            Find answers about requesting a ride, driving with ZepGo, fare estimates, and account safety.
          </p>

          <div style="max-width: 540px; margin-bottom: 36px;">
            <input
              type="search"
              [(ngModel)]="searchQuery"
              placeholder="Search help topics (e.g. fare, SUV, sedan, reserve, intercity, driver)..."
              aria-label="Search help topics"
              style="width: 100%; height: 48px; padding: 0 16px; border-radius: 10px; border: 1.5px solid #d4d4d4; background: #f6f6f6; font-size: 15px;"
            />
          </div>

          <div class="zg-features-grid-3">
            <div class="zg-card" *ngFor="let topic of filteredTopics">
              <h3 style="margin: 0 0 8px; font-size: 18px;">{{ topic.title }}</h3>
              <p style="margin: 0 0 14px; font-size: 14px; color: #545454;">{{ topic.description }}</p>
              <a [routerLink]="topic.route" class="zg-link-underline">Explore topic</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  `
})
export class HelpPageComponent {
  searchQuery = '';

  readonly subnavLinks: SubnavLink[] = [
    { label: 'Request a ride', route: '/' },
    { label: 'Drive with ZepGo', route: '/drive' },
    { label: 'Privacy Policy', route: '/privacy' },
    { label: 'Terms', route: '/term' }
  ];

  readonly topics = [
    {
      title: 'Riders & Trip Booking',
      description: 'How to request a ride, select SUV, Sedan, Reserve, Intercity, or Driver, and check upfront fares.',
      route: '/rider'
    },
    {
      title: 'Reserve & Intercity Rides',
      description: 'Schedule pickups up to 90 days ahead with free 60-min cancellation and highway travel.',
      route: '/services/reserve'
    },
    {
      title: 'Driving & Payouts',
      description: 'Requirements to join ZepGo as a driver partner and track daily earnings.',
      route: '/drive'
    },
    {
      title: 'Safety & Privacy',
      description: 'Review how ZepGo handles trip data, emergency UI prototypes, and account deletion.',
      route: '/privacy'
    },
    {
      title: 'Business Accounts',
      description: 'Manage team rides, expense tags, and centralized corporate billing.',
      route: '/business'
    },
    {
      title: 'Contact & Support',
      description: 'Reach our support team or submit a question directly.',
      route: '/contact'
    }
  ];

  get filteredTopics() {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) return this.topics;
    return this.topics.filter(
      (t) => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
    );
  }
}
