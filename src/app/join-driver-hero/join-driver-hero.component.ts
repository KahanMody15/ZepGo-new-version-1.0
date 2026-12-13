import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DriverRegisterComponent } from '../driver-register/driver-register.component';
import { LoaderComponent } from '../loader/loader.component';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-join-driver-hero',
  imports: [
    CommonModule,
    DriverRegisterComponent,
    LoaderComponent
  ],
  templateUrl: './join-driver-hero.component.html',
  styleUrl: './join-driver-hero.component.css'
})
export class JoinDriverHeroComponent implements OnInit, AfterViewInit {
  
  @ViewChild('heroSection', { static: true }) heroSection!: ElementRef;

  ngOnInit(): void {
    window.scrollTo(0, 0);
  }

  ngAfterViewInit(): void {
    this.animateHeroSection()
  }
  ridePoints = [
  
  { icon: '🪪', text: 'Valid Driving License' },                          // ID Card
  { icon: '💳', text: 'Aadhaar Card' },                                  // Credit card (works well for Aadhaar too)
  { icon: '📍', text: 'Proof of Current & Permanent Address' },         // Location pin
  { icon: '👥', text: 'One Reference (with Address & Phone Number)' },  // People / contact
  { icon: '🏦', text: 'Bank Details (Passbook or Cancelled Cheque)' }   // Bank
  ];

  
  scrollToRegister() {
    setTimeout(() => {
      const element = document.getElementById('register-form');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    }, 200);
  }

 
   /** Animate hero section */
  private animateHeroSection(): void {
     const hero = this.heroSection.nativeElement;

    // 1. Tagline animation
    gsap.from(hero.querySelector('.tagline'), {
      y: -50,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
    });
    
    // 1. Tagline animation
    gsap.from(hero.querySelector('.hero-title'), {
      y: -50,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
    });

    // 2. Safely wrap visible text in .letter spans
    const heading = hero.querySelector('.hero-subtitle') as HTMLElement;

    function wrapTextNodes(node: Node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const wrappedText = (node.textContent || '').replace(/./g, char =>
          char === ' ' ? ' ' : `<span class="letter">${char}</span>`
        );
        const wrapper = document.createElement('span');
        wrapper.innerHTML = wrappedText;
        (node as ChildNode).replaceWith(...Array.from(wrapper.childNodes));

      } else if (node.nodeType === Node.ELEMENT_NODE) {
        Array.from(node.childNodes).forEach(wrapTextNodes);
      }
    }

    wrapTextNodes(heading);

    // Animate letters
    gsap.from(heading.querySelectorAll('.letter'), {
      opacity: 0,
      y: 50,
      stagger: 0.05,
      delay: 0.3,
      duration: 0.6,
      ease: 'power3.out',
    });

    // 3. Description
    gsap.from(hero.querySelector('.hero-description'), {
      x: -100,
      opacity: 0,
      delay: 1.2,
      duration: 1,
      ease: 'power3.out',
    });

   

    // 6. Image scroll-in animation
    gsap.from(hero.querySelector('.hero-image img'), {
      y: 100,
      opacity: 0,
      scale: 0.95,
      duration: 1.5,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: hero.querySelector('.hero-image img'),
        start: 'top 80%',
      }
    });

    // 7. Parallax image scroll
    gsap.to(hero.querySelector('.hero-image img'), {
      y: -30,
      ease: 'none',
      scrollTrigger: {
        trigger: hero,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      }
    });
  }
}
