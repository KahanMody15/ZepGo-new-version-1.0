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

interface StoredLocalAccount {
  user: DemoUser;
  password: string;
}

const USER_STORAGE_KEY = 'zepgo_day4_user';
const TOKEN_STORAGE_KEY = 'zepgo_day4_token';
const LOCAL_REGISTRY_KEY = 'zepgo_registered_accounts_v1';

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
      return { ok: false, error: 'Enter your registered email/mobile and a password of at least 6 characters.' };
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
      if (err?.status === 401 || err?.status === 400 || err?.status === 403) {
        return {
          ok: false,
          error: err?.error?.error || 'Account not found or wrong password. Please sign up first.'
        };
      }

      // Offline fallback: strictly verify against registered local accounts (NEVER auto-create on login!)
      const localMatch = this.findLocalAccount(cleanId);
      if (!localMatch) {
        return {
          ok: false,
          error: 'No account exists for this email/mobile. Please click "Create an account" to Sign up first, or use the Test Demo Account.'
        };
      }
      if (localMatch.password !== password) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }
      this.persistSession(localMatch.user, null);
      return { ok: true, user: localMatch.user };
    }
  }

  async loginWithTestAccount(role: 'rider' | 'driver' | 'admin' = 'rider'): Promise<DemoUser> {
    try {
      const res = await firstValueFrom(
        this.http.post<{ token: string; user: DemoUser }>('/api/auth/login', { demoRole: role })
      );
      this.persistSession(res.user, res.token);
      return res.user;
    } catch {
      const fallback: DemoUser =
        role === 'admin'
          ? {
              id: 'demo_admin_1',
              fullName: 'ZepGo Demo Admin',
              email: 'admin@zepgo.demo',
              phone: '+91 99090 92399',
              role: 'admin',
              city: 'Ahmedabad, IN',
              preferredVehicle: 'Sedan',
              isDemoAccount: true
            }
          : role === 'driver'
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
      this.saveLocalAccount(res.user, payload.password);
      this.persistSession(res.user, res.token);
      return { ok: true, user: res.user };
    } catch (err: any) {
      if (err?.status >= 400 && err?.status < 500) {
        return { ok: false, error: err?.error?.error || 'Registration failed.' };
      }

      const cleanId = payload.identifier.trim();
      if (this.findLocalAccount(cleanId)) {
        return { ok: false, error: 'An account with this email or mobile already exists. Please log in.' };
      }

      const isEmail = cleanId.includes('@');
      const fallback: DemoUser = {
        id: `usr_${Date.now()}`,
        fullName: payload.fullName.trim(),
        email: isEmail ? cleanId : `${payload.fullName.trim().toLowerCase().replace(/\s+/g, '.')}@zepgo.demo`,
        phone: isEmail ? '+91 98765 43210' : cleanId,
        role: payload.role,
        city: payload.city || 'Ahmedabad, IN',
        preferredVehicle: payload.vehicleCategory || 'Sedan',
        isDemoAccount: true
      };
      this.saveLocalAccount(fallback, payload.password);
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

  private findLocalAccount(identifier: string): StoredLocalAccount | undefined {
    const clean = identifier.trim().toLowerCase();
    const list = this.loadLocalAccounts();
    return list.find(
      (a) => a.user.email.toLowerCase() === clean || a.user.phone.toLowerCase() === clean
    );
  }

  private saveLocalAccount(user: DemoUser, password: string): void {
    const list = this.loadLocalAccounts().filter(
      (a) => a.user.email.toLowerCase() !== user.email.toLowerCase()
    );
    list.push({ user, password });
    try {
      localStorage.setItem(LOCAL_REGISTRY_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage errors
    }
  }

  private loadLocalAccounts(): StoredLocalAccount[] {
    const seeded: StoredLocalAccount[] = [
      {
        password: 'demo1234',
        user: {
          id: 'demo_rider_1',
          fullName: 'Aarav Patel',
          email: 'rider@zepgo.demo',
          phone: '+91 98765 43210',
          role: 'rider',
          city: 'Ahmedabad, IN',
          preferredVehicle: 'Sedan',
          isDemoAccount: true
        }
      },
      {
        password: 'demo1234',
        user: {
          id: 'demo_driver_1',
          fullName: 'Karan Mehta',
          email: 'driver@zepgo.demo',
          phone: '+91 98765 11223',
          role: 'driver',
          city: 'Ahmedabad, IN',
          preferredVehicle: 'Sedan',
          isDemoAccount: true
        }
      }
    ];
    try {
      const raw = localStorage.getItem(LOCAL_REGISTRY_KEY);
      if (!raw) return seeded;
      const saved = JSON.parse(raw) as StoredLocalAccount[];
      return [...seeded, ...saved];
    } catch {
      return seeded;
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
}
