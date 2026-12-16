import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';
import { AuthService, DemoUser } from '../../shared/services/auth.service';
import { DriverDashboardPayload, DriverService } from '../../shared/services/driver.service';
import { RealtimeService } from '../../shared/services/realtime.service';
import { RiderBookingService } from '../../shared/services/rider-booking.service';
import { RideBookingRecord, VehicleCategory } from '../../shared/services/rider-booking.types';

@Component({
  selector: 'app-driver-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SubnavComponent],
  templateUrl: './driver-dashboard.component.html',
  styleUrls: ['./driver-dashboard.component.css']
})
export class DriverDashboardComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  private readonly driverService = inject(DriverService);
  private readonly realtime = inject(RealtimeService);
  private readonly bookingService = inject(RiderBookingService);

  readonly subnavLinks: SubnavLink[] = [
    { label: 'Driver Dashboard', route: '/driver' },
    { label: 'Rider Booking', route: '/rider' },
    { label: 'Drive Info', route: '/drive' },
    { label: 'Trip History', route: '/trips' }
  ];

  readonly cities = this.bookingService.cities;
  readonly vehicleCategories: VehicleCategory[] = ['Sedan', 'SUV', 'Reserve', 'Intercity', 'Driver'];

  user: DemoUser | null = null;
  dashboard: DriverDashboardPayload | null = null;
  declinedIds = new Set<string>();

  loading = false;
  errorMsg = '';
  actionFeedback = '';

  // Trip-start PIN input
  pinInput = '';

  // Driver Registration Mockup Form
  showRegisterForm = false;
  regName = 'Karan Mehta';
  regCity = 'Ahmedabad, IN';
  regLicense = 'GJ01-MOCK-2026-99';
  regCategory: VehicleCategory = 'Sedan';
  regModel = 'Tata Tigor EV';
  regPlate = 'GJ-01-ZS-7824';

  private subs: Subscription[] = [];

  ngOnInit(): void {
    this.realtime.connect();

    this.subs.push(
      this.auth.user$.subscribe((u) => {
        this.user = u;
        if (u && (u.role === 'driver' || u.role === 'admin')) {
          void this.loadDashboard();
        } else {
          this.dashboard = null;
        }
      }),
      this.realtime.rideCreated$.subscribe(() => {
        if (this.user?.role === 'driver' || this.user?.role === 'admin') {
          void this.loadDashboard();
        }
      }),
      this.realtime.rideUpdated$.subscribe((ride) => {
        if (this.dashboard?.activeRide?.id === ride.id) {
          this.dashboard = { ...this.dashboard, activeRide: ride };
        }
        if (this.user?.role === 'driver' || this.user?.role === 'admin') {
          void this.loadDashboard();
        }
      }),
      this.realtime.rideGps$.subscribe((ride) => {
        if (this.dashboard?.activeRide?.id === ride.id) {
          this.dashboard = { ...this.dashboard, activeRide: ride };
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach((s) => s.unsubscribe());
  }

  get visibleIncoming(): RideBookingRecord[] {
    return (this.dashboard?.incomingRequests || []).filter((r) => !this.declinedIds.has(r.id));
  }

  get activeRidePath(): string {
    const r = this.dashboard?.activeRide;
    if (!r) return '';
    const x1 = r.pickupX ?? 34;
    const y1 = r.pickupY ?? 54;
    const x2 = r.dropoffX ?? 78;
    const y2 = r.dropoffY ?? 22;
    const cx = (x1 + x2) / 2;
    const cy = Math.max(8, Math.min(92, (y1 + y2) / 2 - 12));
    return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
  }

  async signInAsTestDriver(): Promise<void> {
    this.errorMsg = '';
    await this.auth.loginWithTestAccount('driver');
    await this.loadDashboard();
  }

  async loadDashboard(): Promise<void> {
    if (!this.auth.token) return;
    this.loading = true;
    try {
      this.dashboard = await this.driverService.fetchDashboard();
      if (this.dashboard.activeRide) {
        this.realtime.subscribeToRide(this.dashboard.activeRide.id);
      }
      this.errorMsg = '';
    } catch (err: any) {
      this.errorMsg = err?.error?.error || 'Start the ZepGo API server (npm start in server/) to load live driver data.';
    } finally {
      this.loading = false;
    }
  }

  async toggleOnline(): Promise<void> {
    if (!this.dashboard) return;
    const nextOnline = !this.dashboard.driver.isOnline;
    await this.driverService.setAvailability({ isOnline: nextOnline });
    this.actionFeedback = nextOnline ? 'You are now Online and receiving requests.' : 'You are now Offline.';
    await this.loadDashboard();
  }

  async changeCityOrArea(city: string): Promise<void> {
    await this.driverService.setAvailability({ city, currentArea: `${city.split(',')[0]} Hub` });
    await this.loadDashboard();
  }

  async acceptRequest(ride: RideBookingRecord): Promise<void> {
    this.errorMsg = '';
    const res = await this.driverService.acceptRide(ride.id);
    if (!res.ok) {
      this.errorMsg = res.error || 'Could not accept ride.';
      await this.loadDashboard();
      return;
    }
    this.actionFeedback = `Accepted ride ${ride.id}. Head to pickup and ask rider for PIN ${ride.tripPin}.`;
    await this.loadDashboard();
  }

  async declineRequest(ride: RideBookingRecord): Promise<void> {
    this.declinedIds.add(ride.id);
    await this.driverService.declineRide(ride.id);
  }

  async markArrived(ride: RideBookingRecord): Promise<void> {
    this.errorMsg = '';
    const res = await this.driverService.updateRideStatus(ride.id, 'arrived');
    if (!res.ok) {
      this.errorMsg = res.error || 'Unable to mark arrived.';
      return;
    }
    this.actionFeedback = `Marked arrived at pickup. Ask rider for 4-digit PIN (${ride.tripPin}) to start trip.`;
    await this.loadDashboard();
  }

  async startTrip(ride: RideBookingRecord): Promise<void> {
    this.errorMsg = '';
    if (!this.pinInput.trim()) {
      this.errorMsg = 'Enter the rider’s 4-digit trip-start PIN first.';
      return;
    }
    const res = await this.driverService.updateRideStatus(ride.id, 'in_progress', this.pinInput.trim());
    if (!res.ok) {
      this.errorMsg = res.error || 'Invalid PIN.';
      return;
    }
    this.pinInput = '';
    this.actionFeedback = 'PIN verified! Trip is now in progress with synthetic GPS updates.';
    await this.loadDashboard();
  }

  async simulateGpsStep(ride: RideBookingRecord): Promise<void> {
    await this.driverService.triggerGpsStep(ride.id);
    await this.loadDashboard();
  }

  async completeTrip(ride: RideBookingRecord): Promise<void> {
    this.errorMsg = '';
    const res = await this.driverService.updateRideStatus(ride.id, 'completed');
    if (!res.ok) {
      this.errorMsg = res.error || 'Unable to complete trip.';
      return;
    }
    this.actionFeedback = `Trip ${ride.id} completed! ₹${ride.fareTotal} added to your earnings.`;
    await this.loadDashboard();
  }

  async cancelTrip(ride: RideBookingRecord): Promise<void> {
    const res = await this.driverService.updateRideStatus(ride.id, 'cancelled');
    if (!res.ok) {
      this.errorMsg = res.error || 'Unable to cancel trip.';
      return;
    }
    this.actionFeedback = `Trip ${ride.id} cancelled.`;
    await this.loadDashboard();
  }

  async submitDriverRegistration(): Promise<void> {
    this.errorMsg = '';
    if (!this.auth.isLoggedIn) {
      await this.auth.loginWithTestAccount('rider');
    }
    const res = await this.driverService.registerDriver({
      fullName: this.regName,
      city: this.regCity,
      licenseNumber: this.regLicense,
      vehicleCategory: this.regCategory,
      vehicleModel: this.regModel,
      plateNumber: this.regPlate
    });
    if (!res.ok) {
      this.errorMsg = res.error || 'Driver registration failed.';
      return;
    }
    this.showRegisterForm = false;
    this.actionFeedback = `Registered test driver (${this.regCategory}: ${this.regModel}).`;
    await this.loadDashboard();
  }
}
