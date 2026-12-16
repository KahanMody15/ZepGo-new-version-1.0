import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  selector: 'app-drive-page',
  standalone: true,
  imports: [CommonModule, RouterModule, SubnavComponent],
  styleUrls: ['../../shared/styles/marketing-page.css'],
  template: `
    <app-subnav title="Drive" [links]="subnavLinks"></app-subnav>

    <main class="zg-page-wrap">
      <section class="zg-split-hero">
        <div class="zg-container">
          <div class="zg-split-hero-grid">
            <div>
              <h1 class="zg-split-hero-title">Drive with ZepGo</h1>
              <p class="zg-split-hero-desc">
                Earn on your own schedule while helping people get where they need to go. Drive your own vehicle or connect with a verified fleet partner.
              </p>
              <div class="zg-split-hero-actions">
                <a routerLink="/driver" class="zg-btn zg-btn-primary">Open Driver Dashboard</a>
                <p class="zg-auth-hint" *ngIf="!(auth.user$ | async)">
                  Need a test account? <a routerLink="/login">Log in</a> or <a routerLink="/signup">Sign up</a>
                </p>
              </div>
            </div>

            <div class="zg-slanted-frame">
              <img src="assets/illustrations/hero-drive.jpg" alt="ZepGo driver partner smiling in car" />
            </div>
          </div>
        </div>
      </section>

      <section id="benefits" class="zg-features-band">
        <div class="zg-container">
          <div class="zg-features-grid-4">
            <div class="zg-feature-item">
              <div class="zg-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="4" width="18" height="18" rx="2"></rect>
                  <path d="M16 2v4M8 2v4M3 10h18"></path>
                </svg>
              </div>
              <h3>Set your own schedule</h3>
              <p>Go online whenever it works for you — mornings, weekends, or full-time shifts.</p>
            </div>

            <div class="zg-feature-item">
              <div class="zg-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 20V10M12 20V4M6 20v-6"></path>
                </svg>
              </div>
              <h3>Track your earnings</h3>
              <p>View transparent trip fares, surge incentives, and daily payout summaries in one place.</p>
            </div>

            <div class="zg-feature-item">
              <div class="zg-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 2l8 4v6c0 5-3.4 9.4-8 10-4.6-.6-8-5-8-10V6l8-4z"></path>
                  <path d="M9 12l2 2 4-4"></path>
                </svg>
              </div>
              <h3>Get safety support</h3>
              <p>Access 24/7 incident assistance, trip sharing, and verified rider details before pickup.</p>
            </div>

            <div class="zg-feature-item">
              <div class="zg-feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
              <h3>Trusted community</h3>
              <p>Join thousands of drivers delivering reliable, courteous rides across growing cities.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  `
})
export class DrivePageComponent {
  readonly auth = inject(AuthService);
  readonly subnavLinks: SubnavLink[] = [
    { label: 'Why drive with us', route: '/drive', fragment: 'benefits' },
    { label: 'Driver Dashboard', route: '/driver' },
    { label: 'Driver login', route: '/login' },
    { label: 'Help Center', route: '/help' }
  ];
}
