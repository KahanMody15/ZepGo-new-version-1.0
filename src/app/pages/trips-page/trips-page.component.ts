import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';
import { ReceiptPayload, RiderBookingService } from '../../shared/services/rider-booking.service';
import { RideBookingRecord } from '../../shared/services/rider-booking.types';

@Component({
  selector: 'app-trips-page',
  standalone: true,
  imports: [CommonModule, RouterModule, SubnavComponent],
  template: `
    <app-subnav title="Trip History" [links]="subnavLinks"></app-subnav>

    <main class="zg-trips-wrap">
      <div class="zg-container">
        <div class="zg-trips-top">
          <div>
            <h1>Your ZepGo trips</h1>
            <p>Review receipts, past routes, and driver ratings in demo mode.</p>
          </div>
          <div class="zg-filter-row">
            <button type="button" [class.active]="filter === 'all'" (click)="filter = 'all'">All</button>
            <button type="button" [class.active]="filter === 'completed'" (click)="filter = 'completed'">Completed</button>
            <button type="button" [class.active]="filter === 'cancelled'" (click)="filter = 'cancelled'">Cancelled</button>
          </div>
        </div>

        <div class="zg-trips-list">
          <article class="zg-trip-card" *ngFor="let trip of filteredTrips">
            <div class="zg-trip-main">
              <div class="zg-trip-badges">
                <span class="zg-veh-badge">ZepGo {{ trip.vehicle }}</span>
                <span class="zg-status-badge" [class.cancelled]="trip.status === 'cancelled'">
                  {{ trip.status | titlecase }}
                </span>
                <span class="zg-trip-id">{{ trip.id }}</span>
              </div>

              <h3>{{ trip.pickup }} &rarr; {{ trip.dropoff }}</h3>
              <p class="zg-trip-meta">
                {{ trip.city }} &bull; {{ trip.distanceKm }} km (~{{ trip.etaMin }} min) &bull;
                Driver: {{ trip.driverName }} ({{ trip.vehicleModel }})
              </p>

              <div class="zg-trip-rating" *ngIf="trip.ratingStars; else ratePrompt">
                <span class="zg-stars">Rated {{ trip.ratingStars }}/5 &#9733;</span>
                <span *ngIf="trip.ratingTags?.length">&bull; {{ trip.ratingTags?.join(', ') }}</span>
              </div>
              <ng-template #ratePrompt>
                <div class="zg-quick-rate" *ngIf="trip.status === 'completed'">
                  <span>Rate this ride:</span>
                  <button
                    type="button"
                    *ngFor="let s of [1, 2, 3, 4, 5]"
                    (click)="quickRate(trip.id, s)"
                    [attr.aria-label]="'Rate ' + s + ' stars'"
                  >
                    &#9733;
                  </button>
                </div>
              </ng-template>
            </div>

            <div class="zg-trip-side">
              <strong>&#8377;{{ trip.fareTotal }}</strong>
              <span>{{ trip.paymentMethod }} &bull; {{ trip.paymentStatus || 'paid' }}</span>
              <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                <button type="button" class="zg-btn zg-btn-outline" (click)="viewReceipt(trip.id)">
                  Receipt
                </button>
                <button type="button" class="zg-btn zg-btn-secondary" (click)="bookAgain(trip)">
                  Book again
                </button>
              </div>
            </div>
          </article>
        </div>

        <div class="zg-receipt-modal" *ngIf="selectedReceipt as r">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <strong>{{ r.receiptId }} &bull; {{ r.payment.status | uppercase }}</strong>
            <button type="button" class="zg-btn zg-btn-outline" (click)="selectedReceipt = null">Close</button>
          </div>
          <p>{{ r.pickup }} &rarr; {{ r.dropoff }}</p>
          <p>Vehicle: ZepGo {{ r.vehicle }} &bull; {{ r.distanceKm }} km</p>
          <p>Method: {{ r.payment.method }} ({{ r.payment.referenceCode }})</p>
          <p><strong>Total: &#8377;{{ r.totalAmount }}</strong> &bull; {{ r.adapter }}</p>
        </div>
      </div>
    </main>
  `,
  styles: [`
    .zg-trips-wrap {
      background: #ffffff;
      padding: 36px 0 64px;
    }
    .zg-trips-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 24px;
    }
    .zg-trips-top h1 { margin: 0 0 6px; font-size: 30px; font-weight: 800; }
    .zg-trips-top p { margin: 0; font-size: 14px; color: var(--zg-text-muted); }
    .zg-filter-row {
      display: flex;
      gap: 8px;
    }
    .zg-filter-row button {
      padding: 8px 14px;
      border-radius: 9999px;
      border: 1px solid var(--zg-border);
      background: #ffffff;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .zg-filter-row button.active {
      background: var(--zg-green);
      border-color: var(--zg-green);
      color: #ffffff;
    }
    .zg-trips-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .zg-trip-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      padding: 20px 24px;
      border: 1px solid var(--zg-border);
      border-radius: 14px;
      background: #ffffff;
    }
    .zg-trip-badges {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 8px;
    }
    .zg-veh-badge {
      padding: 3px 10px;
      border-radius: 9999px;
      background: var(--zg-green-tint);
      color: var(--zg-green-active);
      font-size: 12px;
      font-weight: 700;
    }
    .zg-status-badge {
      padding: 3px 10px;
      border-radius: 9999px;
      background: var(--zg-surface);
      font-size: 12px;
      font-weight: 600;
    }
    .zg-status-badge.cancelled { background: #fee2e2; color: #991b1b; }
    .zg-trip-id { font-size: 12px; color: var(--zg-text-muted); }
    .zg-trip-main h3 { margin: 0 0 6px; font-size: 18px; }
    .zg-trip-meta { margin: 0 0 10px; font-size: 13px; color: var(--zg-text-muted); }
    .zg-trip-rating { font-size: 13px; color: var(--zg-text-secondary); }
    .zg-stars { color: #b45309; font-weight: 700; }
    .zg-quick-rate {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
    }
    .zg-quick-rate button {
      border: none;
      background: none;
      color: #f59e0b;
      font-size: 18px;
      cursor: pointer;
    }
    .zg-trip-side {
      text-align: right;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
      flex-shrink: 0;
    }
    .zg-trip-side strong { font-size: 20px; }
    .zg-trip-side span { font-size: 12px; color: var(--zg-text-muted); margin-bottom: 4px; }
    .zg-receipt-modal {
      margin-top: 20px;
      padding: 20px;
      border-radius: 14px;
      border: 1.5px solid var(--zg-green);
      background: var(--zg-green-tint);
    }
    .zg-receipt-modal p { margin: 4px 0; font-size: 14px; }
    @media (max-width: 720px) {
      .zg-trip-card {
        flex-direction: column;
        align-items: flex-start;
      }
      .zg-trip-side {
        align-items: flex-start;
        text-align: left;
      }
    }
  `]
})
export class TripsPageComponent implements OnInit {
  private readonly booking = inject(RiderBookingService);
  private readonly router = inject(Router);

  readonly subnavLinks: SubnavLink[] = [
    { label: 'Book a ride', route: '/rider' },
    { label: 'Trip History', route: '/trips' },
    { label: 'Profile & Saved', route: '/profile' }
  ];

  trips: RideBookingRecord[] = [];
  filter: 'all' | 'completed' | 'cancelled' = 'all';
  selectedReceipt: ReceiptPayload | null = null;

  ngOnInit(): void {
    this.booking.trips$.subscribe((list) => {
      this.trips = list;
    });
  }

  async viewReceipt(id: string): Promise<void> {
    this.selectedReceipt = await this.booking.fetchReceipt(id);
  }

  get filteredTrips(): RideBookingRecord[] {
    if (this.filter === 'all') return this.trips;
    return this.trips.filter((t) => t.status === this.filter);
  }

  async quickRate(id: string, stars: number): Promise<void> {
    await this.booking.rateBooking(id, stars, ['Quick rating'], '');
  }

  bookAgain(trip: RideBookingRecord): void {
    this.booking.setDraftRoute({
      city: trip.city,
      pickup: trip.pickup,
      dropoff: trip.dropoff,
      vehicle: trip.vehicle
    });
    this.router.navigate(['/rider']);
  }
}
