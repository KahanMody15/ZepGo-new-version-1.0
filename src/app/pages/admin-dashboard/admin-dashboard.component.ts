import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';
import { AuthService, DemoUser } from '../../shared/services/auth.service';
import { AdminOverviewPayload, AdminService } from '../../shared/services/admin.service';
import { VehicleCategory } from '../../shared/services/rider-booking.types';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SubnavComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly adminService = inject(AdminService);

  readonly subnavLinks: SubnavLink[] = [
    { label: 'Admin Dashboard', route: '/admin' },
    { label: 'Rider Booking', route: '/rider' },
    { label: 'Driver Dashboard', route: '/driver' },
    { label: 'Safety', route: '/safety' }
  ];

  user: DemoUser | null = null;
  overview: AdminOverviewPayload | null = null;
  activeTab: 'rides' | 'drivers' | 'riders' | 'pricing' | 'tickets' | 'safety' = 'rides';

  loading = false;
  errorMsg = '';
  actionMsg = '';

  // Editable pricing draft map
  pricingDraft: Record<string, { baseFare: number; perKmRate: number; platformFee: number }> = {};

  ngOnInit(): void {
    this.auth.user$.subscribe((u) => {
      this.user = u;
      if (u?.role === 'admin') {
        void this.loadOverview();
      } else {
        this.overview = null;
      }
    });
  }

  async signInAsDemoAdmin(): Promise<void> {
    this.errorMsg = '';
    await this.auth.loginWithTestAccount('admin');
    await this.loadOverview();
  }

  async loadOverview(): Promise<void> {
    if (!this.auth.token) {
      await this.auth.loginWithTestAccount('admin');
    }
    this.loading = true;
    try {
      const data = await this.adminService.fetchOverview();
      this.overview = data;
      for (const p of data.pricing) {
        this.pricingDraft[p.category] = {
          baseFare: p.base_fare,
          perKmRate: p.per_km_rate,
          platformFee: p.platform_fee
        };
      }
      this.errorMsg = '';
    } catch (err: any) {
      this.errorMsg = err?.error?.error || 'Unable to load admin overview. Ensure API server is running.';
    } finally {
      this.loading = false;
    }
  }

  async setDriverApproval(driverId: string, status: 'pending' | 'approved' | 'rejected'): Promise<void> {
    this.errorMsg = '';
    await this.adminService.setDriverApproval(driverId, status);
    this.actionMsg = `Driver ${driverId} updated to "${status}".`;
    await this.loadOverview();
  }

  async savePricing(category: VehicleCategory): Promise<void> {
    const draft = this.pricingDraft[category];
    if (!draft) return;
    try {
      await this.adminService.updatePricing(category, draft);
      this.actionMsg = `Updated ${category} pricing (Base ₹${draft.baseFare}, ₹${draft.perKmRate}/km).`;
      await this.loadOverview();
    } catch (err: any) {
      this.errorMsg = err?.error?.error || 'Failed to update pricing.';
    }
  }

  async updateTicketStatus(
    ticketId: string,
    status: 'open' | 'in_review' | 'resolved',
    resolutionNote: string
  ): Promise<void> {
    await this.adminService.updateTicket(ticketId, { status, resolutionNote });
    this.actionMsg = `Support ticket ${ticketId} marked as ${status}.`;
    await this.loadOverview();
  }

  async cancelDemoRide(rideId: string): Promise<void> {
    try {
      await this.adminService.cancelRide(rideId);
      this.actionMsg = `Ride ${rideId} cancelled and payment marked refunded.`;
      await this.loadOverview();
    } catch (err: any) {
      this.errorMsg = err?.error?.error || 'Could not cancel ride.';
    }
  }
}
