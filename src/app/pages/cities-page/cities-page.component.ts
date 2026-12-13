import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';

interface ZepGoCity {
  name: string;
  state: string;
  status: 'Active Prototype' | 'Planned';
  services: string[];
}

@Component({
  selector: 'app-cities-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SubnavComponent],
  styleUrls: ['../../shared/styles/marketing-page.css'],
  template: `
    <app-subnav title="Cities" [links]="subnavLinks"></app-subnav>

    <main class="zg-page-wrap">
      <section class="zg-section">
        <div class="zg-container">
          <h1 class="zg-split-hero-title">Where ZepGo operates</h1>
          <p class="zg-split-hero-desc">
            Explore active prototype launch cities across Gujarat and planned expansion hubs across India.
          </p>

          <div style="max-width: 460px; margin-bottom: 32px;">
            <input
              type="search"
              [(ngModel)]="citySearch"
              placeholder="Search city or state (e.g. Ahmedabad, Surat)..."
              aria-label="Search cities"
              style="width: 100%; height: 48px; padding: 0 16px; border-radius: 10px; border: 1.5px solid #d4d4d4; background: #f6f6f6; font-size: 15px;"
            />
          </div>

          <div class="zg-features-grid-3">
            <article
              class="zg-card"
              *ngFor="let city of filteredCities"
              style="display: flex; flex-direction: column; gap: 10px; border: 1px solid #e5e5e5; background: #ffffff;"
            >
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                <h2 style="margin: 0; font-size: 20px;">{{ city.name }}</h2>
                <span
                  [style.background]="city.status === 'Planned' ? '#fef3c7' : '#eaf7ec'"
                  [style.color]="city.status === 'Planned' ? '#92400e' : '#01660d'"
                  style="padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 700;"
                >
                  {{ city.status }}
                </span>
              </div>
              <span style="font-size: 13px; color: #545454;">{{ city.state }}</span>
              <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px;">
                <span
                  *ngFor="let svc of city.services"
                  style="padding: 4px 9px; border-radius: 6px; background: #f3f3f3; font-size: 12px; font-weight: 600;"
                >
                  {{ svc }}
                </span>
              </div>
              <a routerLink="/" fragment="request-ride" class="zg-link-underline" style="margin-top: 8px; align-self: flex-start;">
                Check fares in {{ city.name }}
              </a>
            </article>
          </div>
        </div>
      </section>
    </main>
  `
})
export class CitiesPageComponent {
  citySearch = '';

  readonly subnavLinks: SubnavLink[] = [
    { label: 'Request a ride', route: '/' },
    { label: 'Airport rides', route: '/services/airport' },
    { label: 'Intercity', route: '/services/intercity' },
    { label: 'Contact us', route: '/contact' }
  ];

  readonly cities: ZepGoCity[] = [
    { name: 'Ahmedabad', state: 'Gujarat', status: 'Active Prototype', services: ['Bike', 'Auto', 'Mini', 'Sedan', 'XL', 'Airport'] },
    { name: 'Surat', state: 'Gujarat', status: 'Active Prototype', services: ['Bike', 'Auto', 'Mini', 'Sedan', 'Intercity'] },
    { name: 'Vadodara', state: 'Gujarat', status: 'Active Prototype', services: ['Auto', 'Mini', 'Sedan', 'Intercity'] },
    { name: 'Rajkot', state: 'Gujarat', status: 'Active Prototype', services: ['Auto', 'Mini', 'Sedan', 'Airport'] },
    { name: 'Bhavnagar', state: 'Gujarat', status: 'Active Prototype', services: ['Auto', 'Mini', 'Intercity'] },
    { name: 'Gandhinagar', state: 'Gujarat', status: 'Active Prototype', services: ['Bike', 'Mini', 'Sedan', 'Reserve'] },
    { name: 'Mumbai', state: 'Maharashtra', status: 'Planned', services: ['Mini', 'Sedan', 'XL', 'Airport'] },
    { name: 'Pune', state: 'Maharashtra', status: 'Planned', services: ['Bike', 'Auto', 'Mini', 'Intercity'] },
    { name: 'Delhi NCR', state: 'Delhi / Haryana / UP', status: 'Planned', services: ['Mini', 'Sedan', 'XL', 'Airport'] }
  ];

  get filteredCities(): ZepGoCity[] {
    const q = this.citySearch.trim().toLowerCase();
    if (!q) return this.cities;
    return this.cities.filter(
      (c) => c.name.toLowerCase().includes(q) || c.state.toLowerCase().includes(q)
    );
  }
}
