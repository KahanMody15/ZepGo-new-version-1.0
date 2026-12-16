import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthService, DemoUser } from './auth.service';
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

@Injectable({ providedIn: 'root' })
export class DriverService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  async fetchDashboard(): Promise<DriverDashboardPayload> {
    return await firstValueFrom(
      this.http.get<DriverDashboardPayload>('/api/driver/me', { headers: this.auth.authHeaders() })
    );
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
      return { ok: false, error: err?.error?.error || 'Could not register driver.' };
    }
  }

  async setAvailability(updates: {
    isOnline?: boolean;
    city?: string;
    currentArea?: string;
    mapX?: number;
    mapY?: number;
  }): Promise<void> {
    await firstValueFrom(
      this.http.patch('/api/driver/availability', updates, { headers: this.auth.authHeaders() })
    );
  }

  async acceptRide(rideId: string): Promise<{ ok: boolean; ride?: RideBookingRecord; error?: string }> {
    try {
      const res = await firstValueFrom(
        this.http.post<{ ride: RideBookingRecord }>(`/api/rides/${rideId}/accept`, {}, { headers: this.auth.authHeaders() })
      );
      return { ok: true, ride: res.ride };
    } catch (err: any) {
      return { ok: false, error: err?.error?.error || 'Could not accept ride.' };
    }
  }

  async declineRide(rideId: string): Promise<void> {
    await firstValueFrom(
      this.http.post(`/api/rides/${rideId}/decline`, {}, { headers: this.auth.authHeaders() })
    );
  }

  async updateRideStatus(
    rideId: string,
    status: RideLifecycleStatus,
    tripPin?: string
  ): Promise<{ ok: boolean; ride?: RideBookingRecord; error?: string }> {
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
      return { ok: false, error: err?.error?.error || 'Could not update ride status.' };
    }
  }

  async triggerGpsStep(rideId: string): Promise<RideBookingRecord | null> {
    try {
      const res = await firstValueFrom(
        this.http.post<{ ride: RideBookingRecord }>(`/api/rides/${rideId}/gps-step`, {}, { headers: this.auth.authHeaders() })
      );
      return res.ride;
    } catch {
      return null;
    }
  }
}
