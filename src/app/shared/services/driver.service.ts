import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthService, DemoUser } from './auth.service';
import { RiderBookingService } from './rider-booking.service';
import { RideBookingRecord, RideLifecycleStatus, VehicleCategory } from './rider-booking.types';

export interface DriverDashboardPayload {
  driver: {
    id: string;
    userId: string;
    fullName: string;
    licenseNumber: string;
    isOnline: boolean;
    isAvailable: boolean;
    city: string;
    currentArea: string;
    mapX: number;
    mapY: number;
    rating: number;
    totalEarnings: number;
    completedTrips: number;
    vehicle: {
      id: string;
      category: VehicleCategory;
      model: string;
      plateNumber: string;
      seats: string;
    } | null;
  };
  activeRide: RideBookingRecord | null;
  incomingRequests: RideBookingRecord[];
  completedRides: RideBookingRecord[];
}

const OFFLINE_DRIVER_KEY = 'zepgo_offline_driver_state_v1';

@Injectable({ providedIn: 'root' })
export class DriverService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly booking = inject(RiderBookingService);

  async fetchDashboard(): Promise<DriverDashboardPayload> {
    if (!this.auth.token && this.auth.currentUser?.role === 'driver') {
      await this.auth.loginWithTestAccount('driver');
    }

    if (this.auth.token) {
      try {
        const res = await firstValueFrom(
          this.http.get<DriverDashboardPayload>('/api/driver/me', { headers: this.auth.authHeaders() })
        );
        this.saveOfflineFallback(res);
        return res;
      } catch {
        // Fall through to resilient local prototype state if API server is offline
      }
    }

    return this.buildOfflineDashboard();
  }

  async registerDriver(payload: {
    fullName: string;
    city: string;
    licenseNumber: string;
    vehicleCategory: VehicleCategory;
    vehicleModel: string;
    plateNumber: string;
  }): Promise<{ ok: boolean; error?: string }> {
    try {
      const res = await firstValueFrom(
        this.http.post<{ token: string; user: DemoUser }>('/api/driver/register', payload, {
          headers: this.auth.authHeaders()
        })
      );
      this.auth.setSession(res.user, res.token);
      return { ok: true };
    } catch (err: any) {
      if (err?.status >= 400 && err?.status < 500) {
        return { ok: false, error: err?.error?.error || 'Could not register driver.' };
      }
      const current = this.buildOfflineDashboard();
      current.driver.fullName = payload.fullName.trim() || current.driver.fullName;
      current.driver.city = payload.city;
      current.driver.licenseNumber = payload.licenseNumber;
      current.driver.vehicle = {
        id: 'veh_local',
        category: payload.vehicleCategory,
        model: payload.vehicleModel,
        plateNumber: payload.plateNumber,
        seats: payload.vehicleCategory === 'SUV' ? '6 seats' : '4 seats'
      };
      this.saveOfflineFallback(current);
      if (this.auth.currentUser) {
        this.auth.setSession({ ...this.auth.currentUser, role: 'driver', fullName: current.driver.fullName }, null);
      }
      return { ok: true };
    }
  }

  async setAvailability(updates: {
    isOnline?: boolean;
    city?: string;
    currentArea?: string;
    mapX?: number;
    mapY?: number;
  }): Promise<void> {
    if (this.auth.token) {
      try {
        await firstValueFrom(
          this.http.patch('/api/driver/availability', updates, { headers: this.auth.authHeaders() })
        );
        return;
      } catch {
        // Fallback locally
      }
    }
    const dash = this.buildOfflineDashboard();
    dash.driver = { ...dash.driver, ...updates };
    this.saveOfflineFallback(dash);
  }

  async acceptRide(rideId: string): Promise<{ ok: boolean; ride?: RideBookingRecord; error?: string }> {
    if (this.auth.token) {
      try {
        const res = await firstValueFrom(
          this.http.post<{ ride: RideBookingRecord }>(`/api/rides/${rideId}/accept`, {}, { headers: this.auth.authHeaders() })
        );
        return { ok: true, ride: res.ride };
      } catch (err: any) {
        if (err?.status >= 400 && err?.status < 500) {
          return { ok: false, error: err?.error?.error || 'Could not accept ride.' };
        }
      }
    }

    const res = await this.booking.updateBookingStatus(rideId, 'accepted', { demoAdvance: true });
    return { ok: res.ok, ride: res.ride || undefined, error: res.error };
  }

  async declineRide(rideId: string): Promise<void> {
    if (this.auth.token) {
      try {
        await firstValueFrom(
          this.http.post(`/api/rides/${rideId}/decline`, {}, { headers: this.auth.authHeaders() })
        );
      } catch {
        // Ignore offline decline error
      }
    }
  }

  async updateRideStatus(
    rideId: string,
    status: RideLifecycleStatus,
    tripPin?: string
  ): Promise<{ ok: boolean; ride?: RideBookingRecord; error?: string }> {
    if (this.auth.token) {
      try {
        const res = await firstValueFrom(
          this.http.patch<{ ride: RideBookingRecord }>(
            `/api/rides/${rideId}/status`,
            { status, tripPin },
            { headers: this.auth.authHeaders() }
          )
        );
        return { ok: true, ride: res.ride };
      } catch (err: any) {
        if (err?.status >= 400 && err?.status < 500) {
          return { ok: false, error: err?.error?.error || 'Could not update ride status.' };
        }
      }
    }

    const res = await this.booking.updateBookingStatus(rideId, status, { demoAdvance: true, tripPin });
    return { ok: res.ok, ride: res.ride || undefined, error: res.error };
  }

  async triggerGpsStep(rideId: string): Promise<RideBookingRecord | null> {
    if (this.auth.token) {
      try {
        const res = await firstValueFrom(
          this.http.post<{ ride: RideBookingRecord }>(`/api/rides/${rideId}/gps-step`, {}, { headers: this.auth.authHeaders() })
        );
        return res.ride;
      } catch {
        // Ignore offline fallback
      }
    }
    return null;
  }

  private buildOfflineDashboard(): DriverDashboardPayload {
    const user = this.auth.currentUser;
    let stored: DriverDashboardPayload | null = null;
    try {
      const raw = localStorage.getItem(OFFLINE_DRIVER_KEY);
      if (raw) stored = JSON.parse(raw) as DriverDashboardPayload;
    } catch {
      stored = null;
    }

    const trips = this.booking.tripsSnapshot;
    const active = trips.find((t) => t.status === 'accepted' || t.status === 'arrived' || t.status === 'in_progress') || null;
    const incoming = trips.filter((t) => t.status === 'requested');
    const completed = trips.filter((t) => t.status === 'completed' || t.status === 'cancelled');

    const baseDriver = stored?.driver || {
      id: 'drv_1',
      userId: user?.id || 'demo_driver_1',
      fullName: user?.fullName || 'Karan Mehta',
      licenseNumber: 'GJ01-DEMO-2026-01',
      isOnline: true,
      isAvailable: !active,
      city: user?.city || 'Ahmedabad, IN',
      currentArea: 'Navrangpura Central',
      mapX: 30,
      mapY: 50,
      rating: 4.92,
      totalEarnings: 1840,
      completedTrips: 7,
      vehicle: {
        id: 'veh_1',
        category: user?.preferredVehicle || 'Sedan',
        model: 'Tata Tigor EV',
        plateNumber: 'GJ-01-ZS-7824',
        seats: '4 seats'
      }
    };

    return {
      driver: { ...baseDriver, fullName: user?.fullName || baseDriver.fullName },
      activeRide: active,
      incomingRequests: incoming,
      completedRides: completed
    };
  }

  private saveOfflineFallback(payload: DriverDashboardPayload): void {
    try {
      localStorage.setItem(OFFLINE_DRIVER_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }
}
