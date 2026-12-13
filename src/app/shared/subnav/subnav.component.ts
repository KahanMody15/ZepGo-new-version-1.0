import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export interface SubnavLink {
  label: string;
  route?: string;
  fragment?: string;
}

@Component({
  selector: 'app-subnav',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="zg-subnav">
      <div class="zg-subnav-inner">
        <span class="zg-subnav-title">{{ title }}</span>
        <nav class="zg-subnav-links" [attr.aria-label]="title + ' quick navigation'" *ngIf="links.length">
          <a
            *ngFor="let item of links"
            [routerLink]="item.route || []"
            [fragment]="item.fragment"
            class="zg-subnav-link"
          >
            {{ item.label }}
          </a>
        </nav>
      </div>
    </div>
  `,
  styles: [`
    .zg-subnav {
      background-color: #ffffff;
      border-bottom: 1px solid #eeeeee;
      width: 100%;
    }
    .zg-subnav-inner {
      max-width: 1280px;
      margin: 0 auto;
      padding: 14px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .zg-subnav-title {
      font-size: 22px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #000000;
    }
    .zg-subnav-links {
      display: flex;
      align-items: center;
      gap: 24px;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .zg-subnav-links::-webkit-scrollbar {
      display: none;
    }
    .zg-subnav-link {
      font-size: 14px;
      font-weight: 500;
      color: #545454;
      white-space: nowrap;
      transition: color 0.15s ease;
    }
    .zg-subnav-link:hover {
      color: #019314;
    }
    @media (max-width: 768px) {
      .zg-subnav-inner {
        padding: 12px 16px;
        flex-wrap: wrap;
        gap: 10px;
      }
      .zg-subnav-links {
        gap: 16px;
        width: 100%;
      }
    }
  `]
})
export class SubnavComponent {
  @Input() title = '';
  @Input() links: SubnavLink[] = [];
}
