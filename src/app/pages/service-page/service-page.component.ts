import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';
import { ZEPGO_SERVICES, ZepGoService } from '../../shared/data/services.data';

@Component({
  selector: 'app-service-page',
  standalone: true,
  imports: [CommonModule, RouterModule, SubnavComponent],
  templateUrl: './service-page.component.html',
  styleUrls: ['./service-page.component.css', '../../shared/styles/marketing-page.css']
})
export class ServicePageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);

  readonly allServices = ZEPGO_SERVICES;
  selectedService: ZepGoService | null = null;
  activeFilter: 'all' | 'available' | 'planned' = 'all';
  notifyRequested = false;

  readonly subnavLinks: SubnavLink[] = [
    { label: 'All services', route: '/services' },
    { label: 'Bike', route: '/services/bike' },
    { label: 'Auto', route: '/services/auto' },
    { label: 'Mini', route: '/services/mini' },
    { label: 'Sedan', route: '/services/sedan' },
    { label: 'XL', route: '/services/xl' },
    { label: 'Reserve', route: '/services/reserve' },
    { label: 'Intercity', route: '/services/intercity' },
    { label: 'Airport', route: '/services/airport' },
    { label: 'Parcel (Planned)', route: '/services/parcel' }
  ];

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug');
      this.notifyRequested = false;
      if (slug) {
        this.selectedService =
          this.allServices.find((s) => s.slug === slug.toLowerCase()) || this.allServices[2];
      } else {
        this.selectedService = null;
      }
    });
  }

  get filteredServices(): ZepGoService[] {
    if (this.activeFilter === 'all') return this.allServices;
    return this.allServices.filter((s) => s.status === this.activeFilter);
  }

  get relatedServices(): ZepGoService[] {
    if (!this.selectedService) return [];
    return this.allServices.filter((s) => s.slug !== this.selectedService?.slug).slice(0, 3);
  }
}
