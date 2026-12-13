import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SubnavComponent, SubnavLink } from '../../shared/subnav/subnav.component';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SubnavComponent],
  styleUrls: ['../../shared/styles/marketing-page.css'],
  template: `
    <app-subnav title="Contact" [links]="subnavLinks"></app-subnav>

    <main class="zg-page-wrap">
      <section class="zg-section">
        <div class="zg-container">
          <div class="zg-split-hero-grid" style="align-items: flex-start;">
            <div>
              <h1 class="zg-split-hero-title">Contact ZepGo</h1>
              <p class="zg-split-hero-desc">
                Reach out to our team for rider assistance, driver onboarding inquiries, business partnerships, or legal &amp; privacy questions.
              </p>

              <div style="display: flex; flex-direction: column; gap: 16px; margin-top: 24px;">
                <div class="zg-card">
                  <strong style="display: block; margin-bottom: 4px;">Support Email</strong>
                  <a href="mailto:info@zepgo.co.in" style="color: #019314; font-weight: 600;">info&#64;zepgo.co.in</a>
                </div>
                <div class="zg-card">
                  <strong style="display: block; margin-bottom: 4px;">Helpline</strong>
                  <a href="tel:+919909092399" style="color: #019314; font-weight: 600;">+91 99090 92399</a>
                </div>
                <div class="zg-card">
                  <strong style="display: block; margin-bottom: 4px;">Office Location</strong>
                  <span style="font-size: 14px; color: #545454;">
                    Baharpara, Gariyadhar, Bhavnagar - 364505, Gujarat, India
                  </span>
                </div>
              </div>
            </div>

            <div class="zg-card" style="background: #ffffff; border: 1px solid #e5e5e5; padding: 28px;">
              <h2 style="margin: 0 0 16px; font-size: 22px;">Send us a message</h2>
              <form (ngSubmit)="submitForm()" style="display: flex; flex-direction: column; gap: 14px;">
                <label style="display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600;">
                  <span>Your Name</span>
                  <input type="text" [(ngModel)]="name" name="name" placeholder="Full name" style="height: 44px; padding: 0 12px; border-radius: 8px; border: 1px solid #d4d4d4; background: #f6f6f6;" />
                </label>

                <label style="display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600;">
                  <span>Email Address</span>
                  <input type="email" [(ngModel)]="email" name="email" placeholder="you@example.com" style="height: 44px; padding: 0 12px; border-radius: 8px; border: 1px solid #d4d4d4; background: #f6f6f6;" />
                </label>

                <label style="display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600;">
                  <span>Topic</span>
                  <select [(ngModel)]="topic" name="topic" style="height: 44px; padding: 0 12px; border-radius: 8px; border: 1px solid #d4d4d4; background: #f6f6f6;">
                    <option value="Rider Support">Rider Support</option>
                    <option value="Driver Onboarding">Driver Onboarding</option>
                    <option value="ZepGo for Business">ZepGo for Business</option>
                    <option value="Privacy & Legal Review">Privacy &amp; Legal Review</option>
                  </select>
                </label>

                <label style="display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600;">
                  <span>Message</span>
                  <textarea [(ngModel)]="message" name="message" rows="4" placeholder="How can we help?" style="padding: 12px; border-radius: 8px; border: 1px solid #d4d4d4; background: #f6f6f6;"></textarea>
                </label>

                <p *ngIf="formError" style="margin: 0; font-size: 13px; color: #b91c1c;">{{ formError }}</p>

                <button type="submit" class="zg-btn zg-btn-primary">Submit message</button>
              </form>

              <p
                *ngIf="submitted"
                style="margin: 16px 0 0; padding: 12px; border-radius: 8px; background: #eaf7ec; border-left: 4px solid #019314; font-size: 13px;"
              >
                Message recorded in demo mode for <strong>{{ name }}</strong> ({{ topic }}). Our team reviews inquiries via info&#64;zepgo.co.in.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  `
})
export class ContactPageComponent {
  name = '';
  email = '';
  topic = 'Rider Support';
  message = '';
  formError = '';
  submitted = false;

  readonly subnavLinks: SubnavLink[] = [
    { label: 'Help Center', route: '/help' },
    { label: 'Safety', route: '/safety' },
    { label: 'Cities', route: '/cities' },
    { label: 'About ZepGo', route: '/about' }
  ];

  submitForm(): void {
    if (!this.name.trim() || !this.email.trim() || !this.message.trim()) {
      this.formError = 'Please enter your name, email address, and message.';
      this.submitted = false;
      return;
    }
    this.formError = '';
    this.submitted = true;
  }
}
