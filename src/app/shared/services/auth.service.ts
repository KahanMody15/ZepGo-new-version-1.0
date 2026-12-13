import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { VehicleCategory } from './rider-booking.types';

export interface DemoUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'rider' | 'driver';
  city: string;
  preferredVehicle: VehicleCategory;
  isDemoAccount: boolean;
}

const STORAGE_KEY = 'zepgo_day3_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly userSubject = new BehaviorSubject<DemoUser | null>(this.loadStoredUser());
  readonly user$ = this.userSubject.asObservable();

  get currentUser(): DemoUser | null {
    return this.userSubject.value;
  }

  get isLoggedIn(): boolean {
    return this.userSubject.value !== null;
  }

  login(identifier: string, password: string, role: 'rider' | 'driver' = 'rider'): { ok: boolean; error?: string; user?: DemoUser } {
    const cleanId = identifier.trim();
    if (!cleanId || password.trim().length < 6) {
      return { ok: false, error: 'Enter a valid email/mobile and a password of at least 6 characters.' };
    }

    const isEmail = cleanId.includes('@');
    const user: DemoUser = {
      id: `usr_${Date.now()}`,
      fullName: role === 'driver' ? 'Karan Mehta (Demo Driver)' : this.deriveName(cleanId),
      email: isEmail ? cleanId : 'rider@zepgo.demo',
      phone: isEmail ? '+91 98765 43210' : cleanId,
      role,
      city: 'Ahmedabad, IN',
      preferredVehicle: 'Sedan',
      isDemoAccount: true
    };
    this.persistUser(user);
    return { ok: true, user };
  }

  loginWithTestAccount(role: 'rider' | 'driver' = 'rider'): DemoUser {
    const user: DemoUser =
      role === 'driver'
        ? {
            id: 'demo_driver_1',
            fullName: 'Karan Mehta',
            email: 'driver@zepgo.demo',
            phone: '+91 98765 11223',
            role: 'driver',
            city: 'Ahmedabad, IN',
            preferredVehicle: 'SUV',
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
    this.persistUser(user);
    return user;
  }

  register(payload: {
    fullName: string;
    identifier: string;
    password: string;
    role: 'rider' | 'driver';
    city: string;
  }): { ok: boolean; error?: string; user?: DemoUser } {
    if (payload.fullName.trim().length < 2) {
      return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
    }
    if (!payload.identifier.trim() || payload.password.trim().length < 6) {
      return { ok: false, error: 'Provide a valid email/phone and a password with at least 6 characters.' };
    }

    const isEmail = payload.identifier.includes('@');
    const user: DemoUser = {
      id: `usr_${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: isEmail ? payload.identifier.trim() : `${payload.fullName.trim().toLowerCase().replace(/\s+/g, '.')}@zepgo.demo`,
      phone: isEmail ? '+91 98765 43210' : payload.identifier.trim(),
      role: payload.role,
      city: payload.city || 'Ahmedabad, IN',
      preferredVehicle: 'Sedan',
      isDemoAccount: true
    };
    this.persistUser(user);
    return { ok: true, user };
  }

  updateProfile(updates: Partial<Pick<DemoUser, 'fullName' | 'phone' | 'city' | 'preferredVehicle'>>): { ok: boolean; error?: string } {
    const current = this.userSubject.value;
    if (!current) {
      return { ok: false, error: 'Please sign in first.' };
    }
    if (updates.fullName !== undefined && updates.fullName.trim().length < 2) {
      return { ok: false, error: 'Full name cannot be shorter than 2 characters.' };
    }
    const updated: DemoUser = {
      ...current,
      ...updates,
      fullName: (updates.fullName ?? current.fullName).trim()
    };
    this.persistUser(updated);
    return { ok: true };
  }

  logout(): void {
    this.userSubject.next(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  private persistUser(user: DemoUser): void {
    this.userSubject.next(user);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage errors
    }
  }

  private loadStoredUser(): DemoUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as DemoUser) : null;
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
