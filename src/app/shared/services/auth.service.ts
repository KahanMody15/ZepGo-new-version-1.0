import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { VehicleCategory } from './rider-booking.types';

export interface DemoUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'rider' | 'driver' | 'admin';
  city: string;
  preferredVehicle: VehicleCategory;
  isDemoAccount: boolean;
}

const USER_STORAGE_KEY = 'zepgo_day4_user';
const TOKEN_STORAGE_KEY = 'zepgo_day4_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly userSubject = new BehaviorSubject<DemoUser | null>(this.loadStoredUser());
  readonly user$ = this.userSubject.asObservable();

  private tokenValue: string | null = this.loadStoredToken();

  get currentUser(): DemoUser | null {
    return this.userSubject.value;
  }

  get token(): string | null {
    return this.tokenValue;
  }

  get isLoggedIn(): boolean {
    return this.userSubject.value !== null;
  }

  authHeaders(): HttpHeaders {
    return this.tokenValue
      ? new HttpHeaders({ Authorization: `Bearer ${this.tokenValue}` })
      : new HttpHeaders();
  }

  async login(
    identifier: string,
    password: string,
    role: 'rider' | 'driver' = 'rider'
  ): Promise<{ ok: boolean; error?: string; user?: DemoUser }> {
    const cleanId = identifier.trim();
    if (!cleanId || password.trim().length < 6) {
      return { ok: false, error: 'Enter a valid email/mobile and a password of at least 6 characters.' };
    }

    try {
      const res = await firstValueFrom(
        this.http.post<{ token: string; user: DemoUser }>('/api/auth/login', {
          identifier: cleanId,
          password,
          role
        })
      );
      this.persistSession(res.user, res.token);
      return { ok: true, user: res.user };
    } catch (err: any) {
      if (err?.status === 401 || err?.status === 400) {
        return { ok: false, error: err?.error?.error || 'Invalid credentials.' };
      }
      // Offline fallback if backend server is not running
      const isEmail = cleanId.includes('@');
      const fallback: DemoUser = {
        id: role === 'driver' ? 'demo_driver_1' : 'demo_rider_1',
        fullName: role === 'driver' ? 'Karan Mehta' : this.deriveName(cleanId),
        email: isEmail ? cleanId : 'rider@zepgo.demo',
        phone: isEmail ? '+91 98765 43210' : cleanId,
        role,
        city: 'Ahmedabad, IN',
        preferredVehicle: 'Sedan',
        isDemoAccount: true
      };
      this.persistSession(fallback, null);
      return { ok: true, user: fallback };
    }
  }

  async loginWithTestAccount(role: 'rider' | 'driver' = 'rider'): Promise<DemoUser> {
    try {
      const res = await firstValueFrom(
        this.http.post<{ token: string; user: DemoUser }>('/api/auth/login', { demoRole: role })
      );
      this.persistSession(res.user, res.token);
      return res.user;
    } catch {
      const fallback: DemoUser =
        role === 'driver'
          ? {
              id: 'demo_driver_1',
              fullName: 'Karan Mehta',
              email: 'driver@zepgo.demo',
              phone: '+91 98765 11223',
              role: 'driver',
              city: 'Ahmedabad, IN',
              preferredVehicle: 'Sedan',
              isDemoAccount: true
            }
          : {
              id: 'demo_rider_1',
              fullName: 'Aarav Patel',
              email: 'rider@zepgo.demo',
              phone: '+91 98765 43210',
              role: 'rider',
              city: 'Ahmedabad, IN',
              preferredVehicle: 'Sedan',
              isDemoAccount: true
            };
      this.persistSession(fallback, null);
      return fallback;
    }
  }

  async register(payload: {
    fullName: string;
    identifier: string;
    password: string;
    role: 'rider' | 'driver';
    city: string;
    vehicleCategory?: VehicleCategory;
    vehicleModel?: string;
    plateNumber?: string;
  }): Promise<{ ok: boolean; error?: string; user?: DemoUser }> {
    if (payload.fullName.trim().length < 2) {
      return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
    }
    if (!payload.identifier.trim() || payload.password.trim().length < 6) {
      return { ok: false, error: 'Provide a valid email/phone and a password with at least 6 characters.' };
    }

    try {
      const res = await firstValueFrom(
        this.http.post<{ token: string; user: DemoUser }>('/api/auth/register', payload)
      );
      this.persistSession(res.user, res.token);
      return { ok: true, user: res.user };
    } catch (err: any) {
      if (err?.status >= 400 && err?.status < 500) {
        return { ok: false, error: err?.error?.error || 'Registration failed.' };
      }
      const isEmail = payload.identifier.includes('@');
      const fallback: DemoUser = {
        id: `usr_${Date.now()}`,
        fullName: payload.fullName.trim(),
        email: isEmail ? payload.identifier.trim() : `${payload.fullName.trim().toLowerCase().replace(/\s+/g, '.')}@zepgo.demo`,
        phone: isEmail ? '+91 98765 43210' : payload.identifier.trim(),
        role: payload.role,
        city: payload.city || 'Ahmedabad, IN',
        preferredVehicle: payload.vehicleCategory || 'Sedan',
        isDemoAccount: true
      };
      this.persistSession(fallback, null);
      return { ok: true, user: fallback };
    }
  }

  async updateProfile(
    updates: Partial<Pick<DemoUser, 'fullName' | 'phone' | 'city' | 'preferredVehicle'>>
  ): Promise<{ ok: boolean; error?: string }> {
    const current = this.userSubject.value;
    if (!current) {
      return { ok: false, error: 'Please sign in first.' };
    }
    if (updates.fullName !== undefined && updates.fullName.trim().length < 2) {
      return { ok: false, error: 'Full name cannot be shorter than 2 characters.' };
    }

    if (this.tokenValue) {
      try {
        const res = await firstValueFrom(
          this.http.patch<{ user: DemoUser }>('/api/profile', updates, { headers: this.authHeaders() })
        );
        this.persistSession(res.user, this.tokenValue);
        return { ok: true };
      } catch (err: any) {
        if (err?.status >= 400 && err?.status < 500) {
          return { ok: false, error: err?.error?.error || 'Unable to update profile.' };
        }
      }
    }

    const updated: DemoUser = {
      ...current,
      ...updates,
      fullName: (updates.fullName ?? current.fullName).trim()
    };
    this.persistSession(updated, this.tokenValue);
    return { ok: true };
  }

  setSession(user: DemoUser, token: string | null): void {
    this.persistSession(user, token);
  }

  logout(): void {
    this.userSubject.next(null);
    this.tokenValue = null;
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  private persistSession(user: DemoUser, token: string | null): void {
    this.userSubject.next(user);
    this.tokenValue = token;
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }

  private loadStoredUser(): DemoUser | null {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as DemoUser) : null;
    } catch {
      return null;
    }
  }

  private loadStoredToken(): string | null {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  }

  private deriveName(identifier: string): string {
    if (identifier.includes('@')) {
      const prefix = identifier.split('@')[0].replace(/[._-]+/g, ' ');
      return prefix.replace(/\b\w/g, (ch) => ch.toUpperCase());
    }
    return 'ZepGo Rider';
  }
}
