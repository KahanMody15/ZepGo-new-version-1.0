import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';

@Component({
  selector: 'app-business-page',
  standalone: true,
  imports: [CommonModule, RouterModule, SubnavComponent],
  styleUrls: ['../../shared/styles/marketing-page.css'],
  template: `
    <app-subnav title="Business" [links]="subnavLinks"></app-subnav>

    <main class="zg-page-wrap">
      <section class="zg-split-hero">
        <div class="zg-container">
          <div class="zg-split-hero-grid">
            <div>
              <h1 class="zg-split-hero-title">ZepGo for Business</h1>
              <p class="zg-split-hero-desc">
                A smarter way to manage corporate employee travel, airport pickups, and client commutes with centralized reporting.
              </p>
              <div class="zg-split-hero-actions">
                <a routerLink="/signup" class="zg-btn zg-btn-primary">Get started</a>
              </div>
            </div>

            <div class="zg-slanted-frame">
              <img src="assets/illustrations/hero-business.jpg" alt="Modern glass corporate office buildings with green trees" />
            </div>
          </div>
        </div>
      </section>

      <section id="solutions" class="zg-features-band">
        <div class="zg-container">
          <div class="zg-features-grid-3">
            <div class="zg-feature-item">
              <div class="zg-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
              <h3>Simplify travel</h3>
              <p>Manage rides for your entire team with pre-approved ride vouchers and commute passes.</p>
            </div>

            <div class="zg-feature-item">
              <div class="zg-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="4" y="3" width="16" height="18" rx="2"></rect>
                  <path d="M8 7h8M8 11h8M8 15h5"></path>
                </svg>
              </div>
              <h3>Control costs</h3>
              <p>Set clear spending rules, download GST-ready invoices, and monitor monthly travel analytics.</p>
            </div>

            <div class="zg-feature-item">
              <div class="zg-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 2l8 4v6c0 5-3.4 9.4-8 10-4.6-.6-8-5-8-10V6l8-4z"></path>
                  <path d="M9 12l2 2 4-4"></path>
                </svg>
              </div>
              <h3>Support your team</h3>
              <p>Provide reliable, verified late-night office commutes and airport transfers with priority help.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  `
})
export class BusinessPageComponent {
  readonly subnavLinks: SubnavLink[] = [
    { label: 'Overview', route: '/business', fragment: 'solutions' },
    { label: 'Create business account', route: '/signup' },
    { label: 'Contact support', route: '/help' }
  ];
}
