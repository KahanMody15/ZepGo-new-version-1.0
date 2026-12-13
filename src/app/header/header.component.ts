import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  private readonly router = inject(Router);

  isAboutOpen = false;
  isLangOpen = false;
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
    return url === '/' || url === '/ride';
  }

  isAboutActive(): boolean {
    const url = this.router.url.split('#')[0].split('?')[0];
    return ['/about', '/aboutus', '/safety', '/cities', '/contact', '/invest'].includes(url);
  }

  toggleAboutDropdown(event: Event): void {
    event.stopPropagation();
    this.isAboutOpen = !this.isAboutOpen;
    this.isLangOpen = false;
  }

  toggleLangDropdown(event: Event): void {
    event.stopPropagation();
    this.isLangOpen = !this.isLangOpen;
    this.isAboutOpen = false;
  }

  selectLanguage(code: string): void {
    this.selectedLang = code;
    this.isLangOpen = false;
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    this.isAboutOpen = false;
    this.isLangOpen = false;
  }

  closeAll(): void {
    this.isAboutOpen = false;
    this.isLangOpen = false;
    this.isMobileMenuOpen = false;
  }
}
