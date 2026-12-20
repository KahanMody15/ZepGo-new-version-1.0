import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { RideBookingRecord, VehicleCategory } from './rider-booking.types';

export interface AdminOverviewPayload {
  stats: {
    totalRiders: number;
    totalDrivers: number;
    pendingApprovals: number;
    totalRides: number;
    activeRides: number;
    completedRides: number;
    completedRevenue: number;
    openTickets: number;
    safetyLogs: number;
  };
  riders: Array<{
    id: string;
    fullName: string;
    email: string;
    phone: string;
    city: string;
    preferredVehicle: VehicleCategory;
    createdAt: string;
  }>;
  drivers: Array<{
    id: string;
    userId: string;
    fullName: string;
    email: string;
    phone: string;
    licenseNumber: string;
    approvalStatus: 'pending' | 'approved' | 'rejected';
    isOnline: boolean;
    isAvailable: boolean;
    city: string;
    rating: number;
    totalEarnings: number;
    completedTrips: number;
    vehicleCategory: VehicleCategory;
    vehicleModel: string;
    plateNumber: string;
  }>;
  rides: RideBookingRecord[];
  pricing: Array<{
    category: VehicleCategory;
    seats: string;
    base_fare: number;
    per_km_rate: number;
    platform_fee: number;
    eta_offset_min: number;
    tagline: string;
  }>;
  tickets: Array<{
    id: string;
    user_name: string;
    ride_id: string | null;
    category: string;
    subject: string;
    description: string;
    status: 'open' | 'in_review' | 'resolved';
    resolution_note: string;
    created_at: string;
  }>;
  safetyReports: Array<{
    id: string;
    user_id: string;
    ride_id: string | null;
    report_type: string;
    details: string;
    status: string;
    created_at: string;
  }>;
  deletionRequests: Array<{
    user_id: string;
    full_name: string;
    email: string;
    deletion_reason: string;
    updated_at: string;
  }>;
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  async fetchOverview(): Promise<AdminOverviewPayload> {
    return await firstValueFrom(
      this.http.get<AdminOverviewPayload>('/api/admin/overview', { headers: this.auth.authHeaders() })
    );
  }

  async setDriverApproval(driverId: string, approvalStatus: 'pending' | 'approved' | 'rejected'): Promise<void> {
    await firstValueFrom(
      this.http.patch(
        `/api/admin/drivers/${driverId}/approval`,
        { approvalStatus },
        { headers: this.auth.authHeaders() }
      )
    );
  }

  async updatePricing(
    category: VehicleCategory,
    payload: { baseFare: number; perKmRate: number; platformFee: number }
  ): Promise<void> {
    await firstValueFrom(
      this.http.patch(`/api/admin/pricing/${category}`, payload, { headers: this.auth.authHeaders() })
    );
  }

  async updateTicket(
    ticketId: string,
    payload: { status: 'open' | 'in_review' | 'resolved'; resolutionNote: string }
  ): Promise<void> {
    await firstValueFrom(
      this.http.patch(`/api/admin/tickets/${ticketId}`, payload, { headers: this.auth.authHeaders() })
    );
  }

  async cancelRide(rideId: string): Promise<void> {
    await firstValueFrom(
      this.http.patch(`/api/admin/rides/${rideId}/cancel`, {}, { headers: this.auth.authHeaders() })
    );
  }
}
