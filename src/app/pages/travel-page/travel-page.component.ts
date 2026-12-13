import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';

@Component({
  selector: 'app-travel-page',
  standalone: true,
  imports: [CommonModule, RouterModule, SubnavComponent],
  styleUrls: ['../../shared/styles/marketing-page.css'],
  template: `
    <app-subnav title="Travel" [links]="subnavLinks"></app-subnav>

    <main class="zg-page-wrap">
      <section class="zg-split-hero">
        <div class="zg-container">
          <div class="zg-split-hero-grid">
            <div>
              <h1 class="zg-split-hero-title">Travel with ZepGo</h1>
              <p class="zg-split-hero-desc">
                Get reliable rides in cities, at airports, and across intercity highways throughout Gujarat and India.
              </p>
              <div class="zg-split-hero-actions">
                <a routerLink="/" fragment="request-ride" class="zg-btn zg-btn-primary">Explore travel</a>
              </div>
            </div>

            <div class="zg-slanted-frame">
              <img src="assets/illustrations/hero-travel.jpg" alt="View of airplane wing above clouds for ZepGo Travel" />
            </div>
          </div>
        </div>
      </section>

      <section id="options" class="zg-features-band">
        <div class="zg-container">
          <div class="zg-features-grid-3">
            <div class="zg-feature-item">
              <div class="zg-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"></path>
                </svg>
              </div>
              <h3>Airport rides</h3>
              <p>Convenient pickups and dropoffs with pre-scheduled arrival times and flight buffer support.</p>
            </div>

            <div class="zg-feature-item">
              <div class="zg-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 17h14v-5l-2-5H7L5 12v5z"></path>
                  <circle cx="7.5" cy="17.5" r="1.5"></circle>
                  <circle cx="16.5" cy="17.5" r="1.5"></circle>
                </svg>
              </div>
              <h3>Intercity rides</h3>
              <p>Travel smoothly between Ahmedabad, Surat, Vadodara, Rajkot, and nearby hubs with upfront fares.</p>
            </div>

            <div class="zg-feature-item">
              <div class="zg-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="4" y="7" width="16" height="13" rx="2"></rect>
                  <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"></path>
                </svg>
              </div>
              <h3>Outstation travel</h3>
              <p>Comfortable Sedan and XL options for weekend getaways, family visits, and one-way or round trips.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  `
})
export class TravelPageComponent {
  readonly subnavLinks: SubnavLink[] = [
    { label: 'Airport rides', route: '/travel', fragment: 'options' },
    { label: 'Intercity rides', route: '/travel', fragment: 'options' },
    { label: 'Reserve a ride', route: '/', fragment: 'reserve' },
    { label: 'Book now', route: '/', fragment: 'request-ride' }
  ];
}
