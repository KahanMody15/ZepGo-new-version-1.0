import { AfterViewInit, Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoaderComponent } from '../loader/loader.component';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-get-a-ride',
  imports: [CommonModule, LoaderComponent],
  templateUrl: './get-a-ride.component.html',
  styleUrl: './get-a-ride.component.css'
})
export class GetARideComponent implements OnInit, AfterViewInit {

@ViewChild('heroSection', { static: true }) heroSection!: ElementRef;
@ViewChild('howItWorks') howItWorksSection!: ElementRef;
@ViewChildren('stepCards') stepCards!: QueryList<ElementRef>;
  
  ngOnInit(): void {
    window.scrollTo(0, 0);
  }
  
  ridePoints = [
    { icon: '⏱️', text: 'No waiting at bus stops or for others transport.' },
    { icon: '💳', text: 'Transparent, affordable pricing per passenger' },
    { icon: '🌱', text: 'Zero fuel. Zero CO₂. Fully electric and solar-powered' },
    { icon: '🛋️', text: 'Feels like your own personal vehicle, not a shared car' }
  ];

   steps = [
    {
      icon: 'assets/route.png',
      title: 'Choose Route',
      heading: 'Enter <span class="highlight">Pickup</span> & <span class="highlight">Drop</span> Location',
      text: 'Choose where you are and where you want to go (city-to-city only).'
    },
    {
      icon: 'assets/seat.png',
      title: 'Confirm Seat',
      heading: 'Select <span class="highlight">Number</span> of Passengers',
      text: 'Pay only for your seat. Our pricing is fair and per passenger.'
    },
    {
      icon: 'assets/conformridetime.png',
      title: 'Confirm Ride Time',
      heading: 'Confirm <span class="highlight">Ride</span> Time',
      text: 'Book instantly or schedule a pickup at your convenience.'
    },
    {
      icon: 'assets/evarrived.png',
      title: 'EV Arrival',
      heading: 'EV <span class="highlight">Arrives</span> at Your Doorstep',
      text: 'Within approximately 15 minutes, our EV car will arrive—clean, quiet, and ready'
    },
    {
      icon: 'assets/ride.png',
      title: 'Enjoy Ride',
      heading: 'Enjoy a <span class="highlight">Smooth</span> & <span class="highlight">Safe</span> Journey',
      text: 'Relax in a comfortable ride with professional drivers and no noise, no pollution.'
    }
  ];

  ngAfterViewInit(): void {
    // this.howitsworkAnimation()
    this.heroAnimation()
  }

  heroAnimation(){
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
