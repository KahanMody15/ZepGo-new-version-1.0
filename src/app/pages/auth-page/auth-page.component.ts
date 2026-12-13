import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <main class="zg-auth-wrap">
      <div class="zg-auth-card">
        <div class="zg-auth-badge">ZepGo Account</div>
        <h1>{{ mode === 'login' ? 'Welcome back' : 'Create your ZepGo account' }}</h1>
        <p class="zg-auth-sub">
          {{
            mode === 'login'
              ? 'Sign in to view ride estimates, reservations, and upcoming trips.'
              : 'Get started in minutes as a Rider or Driver partner.'
          }}
        </p>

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
            <input type="text" [(ngModel)]="fullName" name="fullName" placeholder="e.g. Aarav Patel" required />
          </label>

          <label>
            <span>Email or mobile number</span>
            <input type="text" [(ngModel)]="identifier" name="identifier" placeholder="name@example.com or +91 98765 43210" required />
          </label>

          <label>
            <span>Password</span>
            <input type="password" [(ngModel)]="password" name="password" placeholder="Enter password" required />
          </label>

          <p class="zg-auth-error" *ngIf="errorMessage">{{ errorMessage }}</p>

          <button type="submit" class="zg-btn zg-btn-primary zg-auth-submit">
            {{ mode === 'login' ? 'Log in as ' + role : 'Sign up as ' + role }}
          </button>
        </form>

        <div class="zg-auth-success" *ngIf="submittedMessage">
          {{ submittedMessage }}
        </div>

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
      min-height: calc(100vh - 200px);
      background-color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px 16px;
    }
    .zg-auth-card {
      width: 100%;
      max-width: 430px;
      border: 1px solid var(--zg-border);
      border-radius: 16px;
      padding: 32px;
      background: #ffffff;
      box-shadow: var(--zg-shadow-md);
    }
    .zg-auth-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 9999px;
      background: var(--zg-green-tint);
      color: var(--zg-green-active);
      font-size: 12px;
      font-weight: 700;
      margin-bottom: 12px;
    }
    h1 {
      margin: 0 0 8px;
      font-size: 28px;
      font-weight: 800;
      letter-spacing: -0.02em;
    }
    .zg-auth-sub {
      margin: 0 0 20px;
      font-size: 14px;
      color: var(--zg-text-muted);
    }
    .zg-role-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      padding: 4px;
      background: var(--zg-surface);
      border-radius: 10px;
      margin-bottom: 18px;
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
      gap: 14px;
    }
    .zg-auth-form label {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 13px;
      font-weight: 600;
    }
    .zg-auth-form input {
      height: 46px;
      padding: 0 14px;
      border-radius: 8px;
      border: 1.5px solid transparent;
      background: var(--zg-surface);
      font-size: 15px;
    }
    .zg-auth-form input:focus {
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
    .zg-auth-success {
      margin-top: 16px;
      padding: 12px;
      border-radius: 8px;
      background: var(--zg-green-tint);
      border-left: 4px solid var(--zg-green);
      font-size: 13px;
      color: #141414;
    }
    .zg-auth-switch {
      margin-top: 20px;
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

  mode: 'login' | 'signup' = 'login';
  role: 'rider' | 'driver' = 'rider';
  fullName = '';
  identifier = '';
  password = '';
  errorMessage = '';
  submittedMessage = '';

  ngOnInit(): void {
    const routeMode = this.route.snapshot.data['mode'];
    if (routeMode === 'signup' || routeMode === 'login') {
      this.mode = routeMode;
    }
  }

  submit(): void {
    if (!this.identifier.trim() || !this.password.trim() || (this.mode === 'signup' && !this.fullName.trim())) {
      this.errorMessage = 'Please complete all required fields.';
      this.submittedMessage = '';
      return;
    }
    this.errorMessage = '';
    this.submittedMessage =
      this.mode === 'login'
        ? `Demo ${this.role} login validated for ${this.identifier}. Full sandbox authentication will be connected in Day 3.`
        : `Demo ${this.role} registration preview ready for ${this.fullName}. Full onboarding arrives in Day 3.`;
  }
}
