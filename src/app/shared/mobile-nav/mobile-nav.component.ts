import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-mobile-nav',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="zg-mobile-dock" aria-label="Mobile quick navigation">
      <a routerLink="/" class="zg-dock-item" [class.active]="isRouteActive('/')" aria-label="Home">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 10.5L12 3l9 7.5"></path>
          <path d="M5 9.5V20h14V9.5"></path>
        </svg>
        <span>Home</span>
      </a>

      <a routerLink="/services" class="zg-dock-item" [class.active]="isRoutePrefix('/services')" aria-label="Services">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1.5"></rect>
          <rect x="14" y="3" width="7" height="7" rx="1.5"></rect>
          <rect x="3" y="14" width="7" height="7" rx="1.5"></rect>
          <rect x="14" y="14" width="7" height="7" rx="1.5"></rect>
        </svg>
        <span>Services</span>
      </a>

      <a routerLink="/rider" class="zg-dock-item zg-dock-center" [class.active]="isRoutePrefix('/rider')" aria-label="Book Ride">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M5 15l1.5-5A2 2 0 0 1 8.4 8.5h7.2a2 2 0 0 1 1.9 1.5L19 15"></path>
          <rect x="3" y="15" width="18" height="4" rx="1.5"></rect>
        </svg>
        <span>Ride</span>
      </a>

      <a routerLink="/trips" class="zg-dock-item" [class.active]="isRoutePrefix('/trips')" aria-label="Activity">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <path d="M14 2v6h6M8 13h8M8 17h5"></path>
        </svg>
        <span>Activity</span>
      </a>

      <a
        [routerLink]="(auth.user$ | async) ? '/profile' : '/login'"
        class="zg-dock-item"
        [class.active]="isRoutePrefix('/profile') || isRoutePrefix('/login')"
        aria-label="Account"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
        <span>Account</span>
      </a>
    </nav>
  `,
  styles: [`
    .zg-mobile-dock {
      display: none;
    }

    @media (max-width: 768px) {
      .zg-mobile-dock {
        position: fixed;
        left: 12px;
        right: 12px;
        bottom: max(12px, env(safe-area-inset-bottom));
        z-index: 1200;
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        align-items: center;
        background: #141715;
        color: #a3aba5;
        border-radius: 9999px;
        padding: 6px 8px;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
        border: 1px solid rgba(255, 255, 255, 0.08);
      }

      .zg-dock-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        padding: 6px 4px;
        border-radius: 9999px;
        font-size: 11px;
        font-weight: 600;
        color: #b4bcb6;
        text-decoration: none;
        transition: color 0.15s ease, background-color 0.15s ease;
      }

      .zg-dock-item.active {
        color: #ffffff;
        background-color: rgba(1, 147, 20, 0.28);
      }

      .zg-dock-item.active svg {
        color: #4ade80;
      }

      .zg-dock-center {
        color: #ffffff;
      }

      .zg-dock-center.active {
        background-color: #019314;
      }

      .zg-dock-center.active svg {
        color: #ffffff;
      }
    }
  `]
})
export class MobileNavComponent {
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);

  isRouteActive(path: string): boolean {
    const clean = this.router.url.split('#')[0].split('?')[0];
    return clean === path || (path === '/' && clean === '/ride');
  }

  isRoutePrefix(prefix: string): boolean {
    const clean = this.router.url.split('#')[0].split('?')[0];
    return clean === prefix || clean.startsWith(prefix + '/');
  }
}
