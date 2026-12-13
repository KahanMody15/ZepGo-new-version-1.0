import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';

@Component({
  selector: 'app-safety-page',
  standalone: true,
  imports: [CommonModule, RouterModule, SubnavComponent],
  styleUrls: ['../../shared/styles/marketing-page.css'],
  template: `
    <app-subnav title="Safety" [links]="subnavLinks"></app-subnav>

    <main class="zg-page-wrap">
      <section class="zg-split-hero">
        <div class="zg-container">
          <div class="zg-split-hero-grid">
            <div>
              <h1 class="zg-split-hero-title">Your safety drives everything we build</h1>
              <p class="zg-split-hero-desc">
                From verified driver onboarding to live route sharing and clear trip PIN checks, ZepGo is designed around safer rides for both passengers and driver partners.
              </p>
              <div class="zg-split-hero-actions">
                <a routerLink="/community-guidelines" class="zg-btn zg-btn-primary">Read Community Guidelines</a>
              </div>
            </div>

            <div class="zg-slanted-frame">
              <img src="assets/illustrations/hero-drive.jpg" alt="Verified ZepGo driver partner inside vehicle" />
            </div>
          </div>
        </div>
      </section>

      <section class="zg-section" style="padding-top: 8px;">
        <div class="zg-container">
          <div
            style="padding: 16px 20px; border-radius: 12px; background: #fffbeb; border: 1px solid #fde68a; color: #78350f; font-size: 14px; margin-bottom: 32px;"
          >
            <strong>Prototype Notice:</strong> Safety UI workflows (emergency SOS button, live trip sharing, and incident reporting) are demonstrated as prototypes in this sprint and are not connected to live emergency dispatch services.
          </div>

          <div class="zg-features-grid-3">
            <div class="zg-card">
              <h3>Before your trip</h3>
              <p style="color: #545454; font-size: 14px; margin-top: 8px;">
                Review your driver’s name, vehicle model, license plate, and 4-digit trip-start PIN before stepping inside.
              </p>
            </div>

            <div class="zg-card">
              <h3>During your ride</h3>
              <p style="color: #545454; font-size: 14px; margin-top: 8px;">
                Share trip status with trusted contacts and access in-app support or prototype SOS tools at any moment.
              </p>
            </div>

            <div class="zg-card">
              <h3>After every trip</h3>
              <p style="color: #545454; font-size: 14px; margin-top: 8px;">
                Two-way ratings, ride receipts, and dedicated safety review via our Help Center keep community standards high.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  `
})
export class SafetyPageComponent {
  readonly subnavLinks: SubnavLink[] = [
    { label: 'Safety overview', route: '/safety' },
    { label: 'Community Guidelines', route: '/community-guidelines' },
    { label: 'Help Center', route: '/help' },
    { label: 'Contact us', route: '/contact' }
  ];
}
