import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);

  isAboutOpen = false;
  isLangOpen = false;
  isAccountOpen = false;
  isMobileMenuOpen = false;
  selectedLang = 'EN';

  readonly languages = [
    { code: 'EN', label: 'English' },
    { code: 'HI', label: 'हिन्दी (Hindi)' },
    { code: 'GU', label: 'ગુજરાતી (Gujarati)' }
  ];

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.zg-nav-dropdown')) {
      this.isAboutOpen = false;
      this.isLangOpen = false;
      this.isAccountOpen = false;
    }
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (window.innerWidth >= 960 && this.isMobileMenuOpen) {
      this.isMobileMenuOpen = false;
    }
  }

  isRideActive(): boolean {
    const url = this.router.url.split('#')[0].split('?')[0];
    return url === '/' || url === '/ride' || url === '/rider';
  }

  isAboutActive(): boolean {
    const url = this.router.url.split('#')[0].split('?')[0];
    return ['/about', '/aboutus', '/safety', '/cities', '/contact', '/invest'].includes(url);
  }

  toggleAboutDropdown(event: Event): void {
    event.stopPropagation();
    this.isAboutOpen = !this.isAboutOpen;
    this.isLangOpen = false;
    this.isAccountOpen = false;
  }

  toggleLangDropdown(event: Event): void {
    event.stopPropagation();
    this.isLangOpen = !this.isLangOpen;
    this.isAboutOpen = false;
    this.isAccountOpen = false;
  }

  toggleAccountDropdown(event: Event): void {
    event.stopPropagation();
    this.isAccountOpen = !this.isAccountOpen;
    this.isAboutOpen = false;
    this.isLangOpen = false;
  }

  selectLanguage(code: string): void {
    this.selectedLang = code;
    this.isLangOpen = false;
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    this.isAboutOpen = false;
    this.isLangOpen = false;
    this.isAccountOpen = false;
  }

  logout(): void {
    this.auth.logout();
    this.closeAll();
    this.router.navigate(['/']);
  }

  closeAll(): void {
    this.isAboutOpen = false;
    this.isLangOpen = false;
    this.isAccountOpen = false;
    this.isMobileMenuOpen = false;
  }
}
