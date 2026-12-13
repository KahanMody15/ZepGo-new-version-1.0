import { Component, OnInit } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import gsap from 'gsap';

@Component({
  selector: 'app-header',
  imports: [
    RouterModule,
    CommonModule
  ],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  isMenuOpen = false;
   isDropdownOpen = false;
  isDesktop = false;

  constructor(private router: Router) {}

  ngOnInit(): void {
    // GSAP Animation for Navbar Elements on Load
    gsap.fromTo(".logo", { opacity: 0, x: -50 }, { opacity: 1, x: 0, duration: 1 });
    gsap.fromTo(".brand-name", { opacity: 0, x: -50 }, { opacity: 1, x: 0, duration: 1, delay: 0.3 });
    gsap.fromTo(".navbar-center li a", { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 1, stagger: 0.2, delay: 0.5 });
    gsap.fromTo(".green-3d-btn", { opacity: 0 }, { opacity: 1, duration: 1, delay: 1 });

      this.checkScreenSize();
    window.addEventListener('resize', this.checkScreenSize.bind(this));
  }

   checkScreenSize() {
    this.isDesktop = window.innerWidth > 890;
    if (this.isDesktop) {
      this.isDropdownOpen = false; // reset on resize to desktop
    }
  }

   toggleDropdown(event: Event): void {
    if (!this.isDesktop) {
      event.preventDefault(); // prevent scroll to top
      this.isDropdownOpen = !this.isDropdownOpen;
    }
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;

    if (this.isMenuOpen) {
      // Slide-in animation for mobile menu
      gsap.fromTo(".mobile-menu", { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.5 });
    } else {
      // Slide-out animation for mobile menu
      gsap.to(".mobile-menu", { opacity: 0, y: -20, duration: 0.3 });
    }
  }

  closeMenuOnNavigation() {
    if (this.isMenuOpen) {
      this.isMenuOpen = false;
       this.isDropdownOpen = false;
      gsap.to(".mobile-menu", { opacity: 0, y: -20, duration: 0.3 });
    }
  }

  
}
