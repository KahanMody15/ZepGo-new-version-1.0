import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';
import { AuthService, DemoUser } from '../../shared/services/auth.service';
import { PrivacyPreferences, RiderBookingService } from '../../shared/services/rider-booking.service';
import { SavedLocation, VehicleCategory } from '../../shared/services/rider-booking.types';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SubnavComponent],
  template: `
    <app-subnav title="Profile & Saved Places" [links]="subnavLinks"></app-subnav>

    <main class="zg-profile-wrap">
      <div class="zg-container">
        <ng-container *ngIf="user; else loggedOutView">
          <div class="zg-profile-grid">
            <!-- Left: Rider Profile Card -->
            <section class="zg-profile-card">
              <div class="zg-profile-head">
                <div class="zg-avatar">{{ user.fullName.charAt(0).toUpperCase() }}</div>
                <div>
                  <span class="zg-demo-tag">Test / Demo {{ user.role | titlecase }}</span>
                  <h1>{{ user.fullName }}</h1>
                  <p>{{ user.email }} &bull; {{ user.phone }}</p>
                </div>
              </div>

              <form (ngSubmit)="saveProfile()" class="zg-profile-form">
                <label>
                  <span>Full name</span>
                  <input type="text" [(ngModel)]="editName" name="editName" />
                </label>

                <label>
                  <span>Mobile number</span>
                  <input type="text" [(ngModel)]="editPhone" name="editPhone" />
                </label>

                <label>
                  <span>Default city</span>
                  <select [(ngModel)]="editCity" name="editCity">
                    <option *ngFor="let c of cities" [value]="c">{{ c }}</option>
                  </select>
                </label>

                <label>
                  <span>Preferred ride category</span>
                  <select [(ngModel)]="editVehicle" name="editVehicle">
                    <option value="Sedan">ZepGo Sedan</option>
                    <option value="SUV">ZepGo SUV</option>
                    <option value="Reserve">ZepGo Reserve</option>
                    <option value="Intercity">ZepGo Intercity</option>
                    <option value="Driver">ZepGo Driver</option>
                  </select>
                </label>

                <p class="zg-err" *ngIf="profileError">{{ profileError }}</p>
                <p class="zg-ok" *ngIf="profileSaved">Profile updated in demo storage.</p>

                <div class="zg-profile-actions">
                  <button type="submit" class="zg-btn zg-btn-primary">Save changes</button>
                  <button type="button" class="zg-btn zg-btn-outline" (click)="logout()">Log out</button>
                </div>
              </form>
            </section>

            <!-- Right: Saved Locations Manager -->
            <section id="saved" class="zg-profile-card">
              <div class="zg-saved-head">
                <div>
                  <h2>Saved locations</h2>
                  <p>One-tap pickup and dropoff shortcuts in the Rider booking screen.</p>
                </div>
                <a routerLink="/rider" class="zg-btn zg-btn-secondary">Book a ride</a>
              </div>

              <div class="zg-saved-list">
                <div class="zg-saved-item" *ngFor="let loc of savedLocations">
                  <div>
                    <span class="zg-tag-pill">{{ loc.tag }}</span>
                    <strong>{{ loc.label }}</strong>
                    <p>{{ loc.address }} ({{ loc.city }})</p>
                  </div>
                  <div class="zg-saved-item-actions">
                    <button type="button" class="zg-mini-btn" (click)="useAsPickup(loc)">Set pickup</button>
                    <button type="button" class="zg-remove-btn" (click)="removeLocation(loc.id)" aria-label="Remove saved location">
                      Remove
                    </button>
                  </div>
                </div>
              </div>

              <form (ngSubmit)="addLocation()" class="zg-add-loc-form">
                <h3>Add new saved place</h3>
                <div class="zg-add-row">
                  <input type="text" [(ngModel)]="newLabel" name="newLabel" placeholder="Label (e.g. Gym, Airport)" />
                  <select [(ngModel)]="newTag" name="newTag">
                    <option value="Home">Home</option>
                    <option value="Work">Work</option>
                    <option value="Favorite">Favorite</option>
                  </select>
                </div>
                <input type="text" [(ngModel)]="newAddress" name="newAddress" placeholder="Full address or landmark" />
                <p class="zg-err" *ngIf="locError">{{ locError }}</p>
                <button type="submit" class="zg-btn zg-btn-primary">Save location</button>
              </form>
            </section>
          </div>

          <!-- Day 6: Privacy Controls & Account Deletion Request -->
          <section class="zg-profile-card" style="margin-top: 24px;" *ngIf="privacyPrefs as prefs">
            <div class="zg-saved-head">
              <div>
                <h2>Privacy Controls &amp; Account Deletion (Prototype)</h2>
                <p>Manage how your demo account shares location, notifications, and analytics preferences.</p>
              </div>
              <a routerLink="/privacy" class="zg-link-underline">Read Privacy Policy (Draft)</a>
            </div>

            <div class="zg-privacy-toggles">
              <label class="zg-toggle-row">
                <input type="checkbox" [(ngModel)]="prefs.shareLiveLocation" (ngModelChange)="savePrivacy()" />
                <span>Share live trip position with assigned driver during active rides</span>
              </label>
              <label class="zg-toggle-row">
                <input type="checkbox" [(ngModel)]="prefs.promotionalUpdates" (ngModelChange)="savePrivacy()" />
                <span>Receive promotional fare offers &amp; service updates</span>
              </label>
              <label class="zg-toggle-row">
                <input type="checkbox" [(ngModel)]="prefs.usageAnalytics" (ngModelChange)="savePrivacy()" />
                <span>Allow anonymized prototype usage diagnostics</span>
              </label>
            </div>
            <p class="zg-ok" *ngIf="privacySavedMsg">{{ privacySavedMsg }}</p>

            <div class="zg-delete-box">
              <strong>Request Account Deletion</strong>
              <p>Submit a prototype deletion request logged in the Admin privacy review queue.</p>
              <div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                <input type="text" [(ngModel)]="deletionReason" placeholder="Optional reason..." style="flex: 1; min-width: 220px; height: 40px; padding: 0 12px; border-radius: 8px; border: 1px solid #fecaca;" />
                <button type="button" class="zg-btn zg-btn-dark" (click)="submitDeletionRequest()">
                  Request Account Deletion
                </button>
              </div>
              <p class="zg-ok" *ngIf="deletionMsg" style="margin-top: 8px;">{{ deletionMsg }}</p>
            </div>
          </section>
        </ng-container>

        <ng-template #loggedOutView>
          <div class="zg-empty-auth">
            <h1>Sign in to view your ZepGo profile</h1>
            <p>Use the one-click test rider account or sign in with demo credentials (no real ID documents required).</p>
            <div class="zg-empty-actions">
              <button type="button" class="zg-btn zg-btn-primary" (click)="demoSignIn()">
                Sign in with Test Rider Account
              </button>
              <a routerLink="/login" class="zg-btn zg-btn-outline">Go to Login</a>
            </div>
          </div>
        </ng-template>
      </div>
    </main>
  `,
  styles: [`
    .zg-profile-wrap {
      background: #ffffff;
      padding: 40px 0 64px;
    }
    .zg-profile-grid {
      display: grid;
      grid-template-columns: 1fr 1.15fr;
      gap: 28px;
      align-items: start;
    }
    .zg-profile-card {
      border: 1px solid var(--zg-border);
      border-radius: 16px;
      padding: 28px;
      background: #ffffff;
    }
    .zg-profile-head {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }
    .zg-avatar {
      width: 58px;
      height: 58px;
      border-radius: 50%;
      background: var(--zg-green);
      color: #ffffff;
      font-size: 24px;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .zg-demo-tag {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 9999px;
      background: var(--zg-green-tint);
      color: var(--zg-green-active);
      font-size: 11px;
      font-weight: 700;
      margin-bottom: 4px;
    }
    .zg-profile-head h1 {
      margin: 0;
      font-size: 24px;
    }
    .zg-profile-head p {
      margin: 2px 0 0;
      font-size: 13px;
      color: var(--zg-text-muted);
    }
    .zg-profile-form,
    .zg-add-loc-form {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .zg-profile-form label {
      display: flex;
      flex-direction: column;
      gap: 5px;
      font-size: 13px;
      font-weight: 600;
    }
    .zg-profile-form input,
    .zg-profile-form select,
    .zg-add-loc-form input,
    .zg-add-loc-form select {
      height: 44px;
      padding: 0 12px;
      border-radius: 8px;
      border: 1px solid var(--zg-border);
      background: var(--zg-surface);
      font-size: 14px;
    }
    .zg-profile-actions {
      display: flex;
      gap: 12px;
      margin-top: 6px;
    }
    .zg-saved-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 18px;
    }
    .zg-saved-head h2 {
      margin: 0 0 4px;
      font-size: 21px;
    }
    .zg-saved-head p {
      margin: 0;
      font-size: 13px;
      color: var(--zg-text-muted);
    }
    .zg-saved-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 24px;
    }
    .zg-saved-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding: 14px;
      border-radius: 10px;
      background: var(--zg-card-bg);
    }
    .zg-saved-item p {
      margin: 3px 0 0;
      font-size: 13px;
      color: var(--zg-text-muted);
    }
    .zg-tag-pill {
      display: inline-block;
      margin-right: 8px;
      padding: 2px 8px;
      border-radius: 9999px;
      background: #ffffff;
      border: 1px solid var(--zg-border);
      font-size: 11px;
      font-weight: 700;
    }
    .zg-saved-item-actions {
      display: flex;
      gap: 8px;
      flex-shrink: 0;
    }
    .zg-mini-btn {
      padding: 6px 10px;
      border-radius: 6px;
      border: 1px solid var(--zg-green);
      background: var(--zg-green-tint);
      color: var(--zg-green-active);
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .zg-remove-btn {
      padding: 6px 10px;
      border-radius: 6px;
      border: 1px solid var(--zg-border);
      background: #ffffff;
      color: #b91c1c;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .zg-add-loc-form h3 {
      margin: 0;
      font-size: 16px;
    }
    .zg-add-row {
      display: grid;
      grid-template-columns: 1fr 140px;
      gap: 10px;
    }
    .zg-err {
      margin: 0;
      font-size: 13px;
      color: #b91c1c;
    }
    .zg-ok {
      margin: 0;
      font-size: 13px;
      color: var(--zg-green-active);
      font-weight: 600;
    }
    .zg-privacy-toggles {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 14px;
    }
    .zg-toggle-row {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      cursor: pointer;
    }
    .zg-delete-box {
      margin-top: 18px;
      padding: 16px;
      border-radius: 12px;
      background: #fef2f2;
      border: 1px solid #fecaca;
    }
    .zg-delete-box p {
      margin: 4px 0 10px;
      font-size: 13px;
      color: #7f1d1d;
    }
    .zg-empty-auth {
      max-width: 540px;
      margin: 32px auto;
      text-align: center;
      padding: 36px;
      border: 1px solid var(--zg-border);
      border-radius: 16px;
    }
    .zg-empty-actions {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 20px;
    }
    @media (max-width: 900px) {
      .zg-profile-grid {
        grid-template-columns: 1fr;
      }
      .zg-saved-item {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  `]
})
export class ProfilePageComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly booking = inject(RiderBookingService);
  private readonly router = inject(Router);

  readonly cities = this.booking.cities;
  readonly subnavLinks: SubnavLink[] = [
    { label: 'Book a ride', route: '/rider' },
    { label: 'Trip History', route: '/trips' },
    { label: 'Saved Locations', route: '/profile', fragment: 'saved' }
  ];

  user: DemoUser | null = null;
  savedLocations: SavedLocation[] = [];

  editName = '';
  editPhone = '';
  editCity = 'Ahmedabad, IN';
  editVehicle: VehicleCategory = 'Sedan';
  profileError = '';
  profileSaved = false;

  newLabel = '';
  newAddress = '';
  newTag: 'Home' | 'Work' | 'Favorite' = 'Favorite';
  locError = '';

  privacyPrefs: PrivacyPreferences | null = null;
  privacySavedMsg = '';
  deletionReason = '';
  deletionMsg = '';

  ngOnInit(): void {
    this.auth.user$.subscribe((u) => {
      this.user = u;
      if (u) {
        this.editName = u.fullName;
        this.editPhone = u.phone;
        this.editCity = u.city;
        this.editVehicle = u.preferredVehicle;
        void this.loadPrivacy();
      } else {
        this.privacyPrefs = null;
      }
    });
    this.booking.savedLocations$.subscribe((locs) => {
      this.savedLocations = locs;
    });
  }

  async loadPrivacy(): Promise<void> {
    this.privacyPrefs = await this.booking.fetchPrivacyPreferences();
  }

  async savePrivacy(): Promise<void> {
    if (!this.privacyPrefs) return;
    this.privacyPrefs = await this.booking.updatePrivacyPreferences({
      shareLiveLocation: this.privacyPrefs.shareLiveLocation,
      promotionalUpdates: this.privacyPrefs.promotionalUpdates,
      usageAnalytics: this.privacyPrefs.usageAnalytics
    });
    this.privacySavedMsg = 'Privacy preferences saved.';
  }

  async submitDeletionRequest(): Promise<void> {
    const res = await this.booking.requestAccountDeletion(this.deletionReason || 'User requested from Profile');
    this.deletionMsg = res.message;
  }

  async demoSignIn(): Promise<void> {
    await this.auth.loginWithTestAccount('rider');
  }

  async saveProfile(): Promise<void> {
    const res = await this.auth.updateProfile({
      fullName: this.editName,
      phone: this.editPhone,
      city: this.editCity,
      preferredVehicle: this.editVehicle
    });
    if (!res.ok) {
      this.profileError = res.error || 'Unable to update profile.';
      this.profileSaved = false;
      return;
    }
    this.profileError = '';
    this.profileSaved = true;
  }

  async addLocation(): Promise<void> {
    const res = await this.booking.addSavedLocation({
      label: this.newLabel,
      address: this.newAddress,
      city: this.editCity,
      tag: this.newTag
    });
    if (!res.ok) {
      this.locError = res.error || 'Enter label and address.';
      return;
    }
    this.locError = '';
    this.newLabel = '';
    this.newAddress = '';
  }

  async removeLocation(id: string): Promise<void> {
    await this.booking.removeSavedLocation(id);
  }

  useAsPickup(loc: SavedLocation): void {
    this.booking.setDraftRoute({ city: loc.city, pickup: loc.address });
    this.router.navigate(['/rider']);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
