import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [CommonModule, RouterModule, SubnavComponent],
  styleUrls: ['../../shared/styles/marketing-page.css'],
  template: `
    <app-subnav title="About" [links]="subnavLinks"></app-subnav>

    <main class="zg-page-wrap">
      <section class="zg-split-hero">
        <div class="zg-container">
          <div class="zg-split-hero-grid">
            <div>
              <h1 class="zg-split-hero-title">About ZepGo</h1>
              <p class="zg-split-hero-desc">
                ZepGo is a mobility technology platform that makes city commutes, intercity travel, and everyday movement cleaner, safer, and more accessible.
              </p>
              <div class="zg-split-hero-actions">
                <a routerLink="/" class="zg-btn zg-btn-primary">Request a ride</a>
              </div>
            </div>

            <div>
              <img
                src="assets/illustrations/hero-about.jpg"
                alt="ZepGo eco-green city skyline and navigation pin illustration"
                style="border-radius: 16px; width: 100%; height: 340px; object-fit: cover; border: 1px solid #eeeeee;"
              />
            </div>
          </div>
        </div>
      </section>

      <section class="zg-info-band">
        <div class="zg-container">
          <div class="zg-features-grid-3">
            <div class="zg-feature-item">
              <h3>Our story</h3>
              <p>
                We are building a more connected mobility network by helping riders move effortlessly and drivers earn reliably across cities and beyond.
              </p>
            </div>

            <div id="safety" class="zg-feature-item">
              <h3>Safety commitment</h3>
              <p>
                Every trip is designed around verified driver onboarding, live trip sharing, clear fare transparency, and responsive support.
              </p>
            </div>

            <div id="cities" class="zg-feature-item">
              <h3>Cities we serve</h3>
              <p>
                Prototype launch focus across Ahmedabad, Surat, Vadodara, Rajkot, and Bhavnagar with expansion planned for major metro corridors.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  `
})
export class AboutPageComponent {
  readonly subnavLinks: SubnavLink[] = [
    { label: 'Our story', route: '/about' },
    { label: 'Safety', route: '/safety' },
    { label: 'Cities', route: '/cities' },
    { label: 'Contact', route: '/contact' },
    { label: 'Investor relations', route: '/invest' }
  ];
}
