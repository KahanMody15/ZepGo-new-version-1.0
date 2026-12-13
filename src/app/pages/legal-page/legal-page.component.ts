import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';
import { LEGAL_DOCUMENTS, LegalDocKey, LegalDocument } from '../../shared/data/legal.data';

@Component({
  selector: 'app-legal-page',
  standalone: true,
  imports: [CommonModule, RouterModule, SubnavComponent],
  template: `
    <app-subnav [title]="doc.subnavTitle" [links]="subnavLinks"></app-subnav>

    <main class="zg-legal-wrap">
      <div class="zg-container">
        <div class="zg-draft-banner" role="note">
          <span class="zg-draft-pill">REVIEW DRAFT</span>
          <p>{{ doc.draftNotice }}</p>
        </div>

        <div class="zg-legal-layout">
          <aside class="zg-legal-toc">
            <div class="zg-toc-card">
              <strong>Contents</strong>
              <a *ngFor="let sec of doc.sections" [routerLink]="[]" [fragment]="sec.id">
                {{ sec.heading }}
              </a>
              <div class="zg-toc-divider"></div>
              <strong>All policy drafts</strong>
              <a routerLink="/privacy" routerLinkActive="active">Privacy Policy</a>
              <a routerLink="/term" routerLinkActive="active">Terms of Service</a>
              <a routerLink="/cancellation-policy" routerLinkActive="active">Cancellation &amp; Refund</a>
              <a routerLink="/community-guidelines" routerLinkActive="active">Community Guidelines</a>
            </div>
          </aside>

          <article class="zg-legal-content">
            <div class="zg-legal-meta">{{ doc.lastUpdated }}</div>
            <h1>{{ doc.title }}</h1>
            <p class="zg-legal-summary">{{ doc.summary }}</p>

            <section *ngFor="let sec of doc.sections" [id]="sec.id" class="zg-legal-section">
              <h2>{{ sec.heading }}</h2>
              <p *ngFor="let para of sec.paragraphs">{{ para }}</p>
              <ul *ngIf="sec.bullets?.length">
                <li *ngFor="let b of sec.bullets">{{ b }}</li>
              </ul>

              <div class="zg-legal-table-wrap" *ngIf="sec.table as tbl">
                <table class="zg-legal-table">
                  <thead>
                    <tr>
                      <th *ngFor="let h of tbl.headers">{{ h }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let row of tbl.rows">
                      <td *ngFor="let cell of row">{{ cell }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div class="zg-legal-sub" *ngFor="let sub of sec.subsections">
                <h3>{{ sub.title }}</h3>
                <p *ngFor="let p of sub.paragraphs">{{ p }}</p>
                <ul *ngIf="sub.bullets?.length">
                  <li *ngFor="let b of sub.bullets">{{ b }}</li>
                </ul>
              </div>
            </section>

            <div class="zg-legal-footer-box">
              <strong>Questions or Legal Review Feedback?</strong>
              <p>
                Verify actual data practices and contact our team via the <a routerLink="/contact">Contact page</a> or manage data requests at <a routerLink="/delete-account">Account Deletion</a>.
              </p>
            </div>
          </article>
        </div>
      </div>
    </main>
  `,
  styles: [`
    .zg-legal-wrap {
      background: #ffffff;
      padding: 36px 0 64px;
    }
    .zg-draft-banner {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      padding: 14px 18px;
      border-radius: 12px;
      background-color: #fffbeb;
      border: 1.5px solid #f59e0b;
      margin-bottom: 32px;
    }
    .zg-draft-pill {
      padding: 4px 10px;
      border-radius: 9999px;
      background: #b45309;
      color: #ffffff;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.04em;
    }
    .zg-draft-banner p {
      margin: 0;
      font-size: 14px;
      font-weight: 500;
      color: #78350f;
    }
    .zg-legal-layout {
      display: grid;
      grid-template-columns: 270px minmax(0, 1fr);
      gap: 40px;
      align-items: start;
    }
    .zg-toc-card {
      position: sticky;
      top: 84px;
      display: flex;
      flex-direction: column;
      gap: 7px;
      padding: 20px;
      border-radius: 12px;
      background: var(--zg-card-bg);
      border: 1px solid var(--zg-border);
      max-height: calc(100vh - 108px);
      overflow-y: auto;
    }
    .zg-toc-card strong {
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--zg-text-muted);
      margin-bottom: 2px;
    }
    .zg-toc-card a {
      font-size: 13px;
      color: var(--zg-text-secondary);
      padding: 3px 0;
    }
    .zg-toc-card a:hover,
    .zg-toc-card a.active {
      color: var(--zg-green);
      font-weight: 600;
    }
    .zg-toc-divider {
      height: 1px;
      background: var(--zg-border);
      margin: 8px 0;
    }
    .zg-legal-meta {
      font-size: 13px;
      font-weight: 700;
      color: var(--zg-green);
      margin-bottom: 8px;
    }
    .zg-legal-content h1 {
      margin: 0 0 14px;
      font-size: clamp(30px, 3.6vw, 42px);
      font-weight: 800;
      letter-spacing: -0.025em;
    }
    .zg-legal-summary {
      margin: 0 0 28px;
      font-size: 16px;
      color: var(--zg-text-muted);
      line-height: 1.65;
    }
    .zg-legal-section {
      padding-top: 24px;
      margin-top: 24px;
      border-top: 1px solid #eeeeee;
    }
    .zg-legal-section h2 {
      margin: 0 0 12px;
      font-size: 21px;
      font-weight: 800;
      color: #01660d;
    }
    .zg-legal-sub {
      margin-top: 16px;
    }
    .zg-legal-sub h3 {
      margin: 0 0 8px;
      font-size: 16px;
      font-weight: 700;
      color: #000000;
    }
    .zg-legal-section p,
    .zg-legal-section li {
      font-size: 15px;
      color: var(--zg-text-secondary);
      line-height: 1.7;
    }
    .zg-legal-section ul {
      padding-left: 20px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .zg-legal-table-wrap {
      overflow-x: auto;
      margin: 16px 0;
      border: 1px solid var(--zg-border);
      border-radius: 10px;
    }
    .zg-legal-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }
    .zg-legal-table th {
      text-align: left;
      padding: 12px 14px;
      background: var(--zg-green);
      color: #ffffff;
      font-weight: 700;
    }
    .zg-legal-table td {
      padding: 10px 14px;
      border-top: 1px solid #eeeeee;
      color: var(--zg-text-secondary);
    }
    .zg-legal-table tr:nth-child(even) td {
      background: #f9fafb;
    }
    .zg-legal-footer-box {
      margin-top: 36px;
      padding: 20px;
      border-radius: 12px;
      background: var(--zg-green-tint);
      border: 1px solid var(--zg-green-border);
    }
    .zg-legal-footer-box p {
      margin: 6px 0 0;
      font-size: 14px;
    }
    .zg-legal-footer-box a {
      color: var(--zg-green-active);
      font-weight: 700;
      text-decoration: underline;
    }
    @media (max-width: 880px) {
      .zg-legal-layout {
        grid-template-columns: 1fr;
        gap: 24px;
      }
      .zg-toc-card {
        position: static;
        max-height: none;
      }
    }
  `]
})
export class LegalPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);

  doc: LegalDocument = LEGAL_DOCUMENTS.privacy;

  readonly subnavLinks: SubnavLink[] = [
    { label: 'Privacy Policy', route: '/privacy' },
    { label: 'Terms of Service', route: '/term' },
    { label: 'Cancellation & Refund', route: '/cancellation-policy' },
    { label: 'Community Guidelines', route: '/community-guidelines' }
  ];

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      const key = (data['docKey'] as LegalDocKey) || 'privacy';
      this.doc = LEGAL_DOCUMENTS[key] || LEGAL_DOCUMENTS.privacy;
    });
  }
}
