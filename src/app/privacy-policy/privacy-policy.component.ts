import { Component, ElementRef, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { LoaderComponent } from '../loader/loader.component';
import { CommonModule } from '@angular/common';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-privacy-policy',
  imports: [CommonModule, LoaderComponent],
  templateUrl: './privacy-policy.component.html',
  styleUrl: './privacy-policy.component.css'
})
export class PrivacyPolicyComponent {
@ViewChild('privacySection', { static: true }) privacySection!: ElementRef;

  ngOnInit(): void {
    window.scrollTo(0, 0);
  }

  ngAfterViewInit(): void {
    this.privacyAnimation();
  }
  privacyAnimation(){
    const hero = this.privacySection.nativeElement;

    // 1. Tagline animation
    gsap.from(hero.querySelector('.tagline'), {
      y: -50,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
    });
    
    // 1. Tagline animation
    gsap.from(hero.querySelector('.headline'), {
      y: -50,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
    });

    // 2. Safely wrap visible text in .letter spans
    const heading = hero.querySelector('.subheadline') as HTMLElement;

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
    gsap.from(hero.querySelector('.description'), {
      x: -100,
      opacity: 0,
      delay: 1.2,
      duration: 1,
      ease: 'power3.out',
    });

   

    // 6. Image scroll-in animation
    gsap.from(hero.querySelector('.policy-image img'), {
      y: 100,
      opacity: 0,
      scale: 0.95,
      duration: 1.5,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: hero.querySelector('.policy-image img'),
        start: 'top 80%',
      }
    });

    // 7. Parallax image scroll
    gsap.to(hero.querySelector('.policy-image img'), {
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
