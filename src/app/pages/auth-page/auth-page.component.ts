import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { RiderBookingService } from '../../shared/services/rider-booking.service';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <main class="zg-auth-wrap">
      <div class="zg-auth-card">
        <div class="zg-auth-top-row">
          <span class="zg-auth-badge">Demo Auth Sandbox</span>
          <span class="zg-no-id-note">No real ID docs required</span>
        </div>

        <h1>{{ mode === 'login' ? 'Sign in to ZepGo' : 'Create your ZepGo account' }}</h1>
        <p class="zg-auth-sub">
          {{
            mode === 'login'
              ? 'Access your saved locations, fare estimates, live ride status, and trip history.'
              : 'Register in demo mode as a Rider or Driver without real identity documents.'
          }}
        </p>

        <div class="zg-demo-btn-group">
          <button type="button" class="zg-demo-quick-btn" (click)="useDemoRider()">
            <span>Test Rider (Aarav)</span>
          </button>
          <button type="button" class="zg-demo-quick-btn secondary" (click)="useDemoDriver()">
            <span>Test Driver (Karan)</span>
          </button>
          <button type="button" class="zg-demo-quick-btn secondary" (click)="useDemoAdmin()">
            <span>Test Admin</span>
          </button>
        </div>

        <div class="zg-divider-row"><span>or continue with credentials</span></div>

        <div class="zg-role-tabs" role="tablist">
          <button
            type="button"
            class="zg-role-tab"
            [class.active]="role === 'rider'"
            (click)="role = 'rider'"
          >
            Rider
          </button>
          <button
            type="button"
            class="zg-role-tab"
            [class.active]="role === 'driver'"
            (click)="role = 'driver'"
          >
            Driver
          </button>
        </div>

        <form (ngSubmit)="submit()" class="zg-auth-form">
          <label *ngIf="mode === 'signup'">
            <span>Full name</span>
            <input type="text" [(ngModel)]="fullName" name="fullName" placeholder="e.g. Aarav Patel" />
          </label>

          <label *ngIf="mode === 'signup'">
            <span>Primary city</span>
            <select [(ngModel)]="city" name="city">
              <option *ngFor="let c of cities" [value]="c">{{ c }}</option>
            </select>
          </label>

          <label>
            <span>Email or mobile number</span>
            <input type="text" [(ngModel)]="identifier" name="identifier" placeholder="rider@zepgo.demo or +91 98765 43210" />
          </label>

          <label>
            <span>Password (min. 6 characters)</span>
            <input type="password" [(ngModel)]="password" name="password" placeholder="Enter password" />
          </label>

          <p class="zg-auth-error" *ngIf="errorMessage">{{ errorMessage }}</p>

          <button type="submit" class="zg-btn zg-btn-primary zg-auth-submit">
            {{ mode === 'login' ? 'Log in as ' + role : 'Sign up as ' + role }}
          </button>
        </form>

        <div class="zg-auth-switch">
          <span *ngIf="mode === 'login'">
            New to ZepGo? <a routerLink="/signup">Create an account</a>
          </span>
          <span *ngIf="mode === 'signup'">
            Already have an account? <a routerLink="/login">Log in</a>
          </span>
        </div>
      </div>
    </main>
  `,
  styles: [`
    .zg-auth-wrap {
      min-height: calc(100vh - 180px);
      background-color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px 16px;
    }
    .zg-auth-card {
      width: 100%;
      max-width: 450px;
      border: 1px solid var(--zg-border);
      border-radius: 16px;
      padding: 30px;
      background: #ffffff;
      box-shadow: var(--zg-shadow-md);
    }
    .zg-auth-top-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 12px;
    }
    .zg-auth-badge {
      padding: 4px 10px;
      border-radius: 9999px;
      background: var(--zg-green-tint);
      color: var(--zg-green-active);
      font-size: 12px;
      font-weight: 700;
    }
    .zg-no-id-note {
      font-size: 12px;
      font-weight: 600;
      color: var(--zg-text-muted);
    }
    h1 {
      margin: 0 0 8px;
      font-size: 27px;
      font-weight: 800;
      letter-spacing: -0.02em;
    }
    .zg-auth-sub {
      margin: 0 0 18px;
      font-size: 14px;
      color: var(--zg-text-muted);
    }
    .zg-demo-btn-group {
      display: grid;
      grid-template-columns: 1.2fr 1.1fr 0.9fr;
      gap: 8px;
    }
    .zg-demo-quick-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 11px 12px;
      border-radius: 10px;
      border: 1.5px solid var(--zg-green);
      background: var(--zg-green-tint);
      color: var(--zg-green-active);
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    .zg-demo-quick-btn.secondary {
      background: #ffffff;
      border-color: var(--zg-border);
      color: #141815;
    }
    .zg-demo-quick-btn:hover {
      background: #dcf2e0;
    }
    .zg-divider-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 18px 0;
      color: var(--zg-text-muted);
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .zg-divider-row::before,
    .zg-divider-row::after {
      content: '';
      flex: 1;
      height: 1px;
      background: var(--zg-border);
    }
    .zg-role-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      padding: 4px;
      background: var(--zg-surface);
      border-radius: 10px;
      margin-bottom: 16px;
    }
    .zg-role-tab {
      border: none;
      background: transparent;
      padding: 9px 12px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      color: var(--zg-text-muted);
    }
    .zg-role-tab.active {
      background: #ffffff;
      color: var(--zg-green);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    }
    .zg-auth-form {
      display: flex;
      flex-direction: column;
      gap: 13px;
    }
    .zg-auth-form label {
      display: flex;
      flex-direction: column;
      gap: 5px;
      font-size: 13px;
      font-weight: 600;
    }
    .zg-auth-form input,
    .zg-auth-form select {
      height: 45px;
      padding: 0 14px;
      border-radius: 8px;
      border: 1.5px solid transparent;
      background: var(--zg-surface);
      font-size: 15px;
    }
    .zg-auth-form input:focus,
    .zg-auth-form select:focus {
      outline: none;
      background: #ffffff;
      border-color: var(--zg-green);
    }
    .zg-auth-submit {
      width: 100%;
      margin-top: 6px;
      text-transform: capitalize;
    }
    .zg-auth-error {
      margin: 0;
      font-size: 13px;
      color: #b91c1c;
    }
    .zg-auth-switch {
      margin-top: 18px;
      text-align: center;
      font-size: 14px;
      color: var(--zg-text-muted);
    }
    .zg-auth-switch a {
      color: var(--zg-green);
      font-weight: 700;
    }
  `]
})
export class AuthPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly booking = inject(RiderBookingService);

  readonly cities = this.booking.cities;
  mode: 'login' | 'signup' = 'login';
  role: 'rider' | 'driver' = 'rider';
  fullName = '';
  city = 'Ahmedabad, IN';
  identifier = '';
  password = '';
  errorMessage = '';

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      const routeMode = data['mode'];
      if (routeMode === 'signup' || routeMode === 'login') {
        this.mode = routeMode;
      }
    });
  }

  async useDemoRider(): Promise<void> {
    await this.auth.loginWithTestAccount('rider');
    this.router.navigate(['/rider']);
  }

  async useDemoDriver(): Promise<void> {
    await this.auth.loginWithTestAccount('driver');
    this.router.navigate(['/driver']);
  }

  async useDemoAdmin(): Promise<void> {
    await this.auth.loginWithTestAccount('admin');
    this.router.navigate(['/admin']);
  }

  async submit(): Promise<void> {
    const result =
      this.mode === 'login'
        ? await this.auth.login(this.identifier, this.password, this.role)
        : await this.auth.register({
            fullName: this.fullName,
            identifier: this.identifier,
            password: this.password,
            role: this.role,
            city: this.city
          });

    if (!result.ok) {
      this.errorMessage = result.error || 'Please check your entries.';
      return;
    }
    this.errorMessage = '';
    this.router.navigate([result.user?.role === 'driver' ? '/driver' : '/rider']);
  }
}
