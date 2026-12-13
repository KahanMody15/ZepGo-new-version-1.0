import { AfterViewInit, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-testimonial-slider',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './testimonial-slider.component.html',
  styleUrls: ['./testimonial-slider.component.css'],
})
export class TestimonialSliderComponent implements AfterViewInit {
  currentIndex = 0;

  testimonials = [
    {
      name: 'Jane Doe',
      role: 'Accountant',
      quote: 'The ride-sharing service is excellent and eco-friendly!',
      image: 'assets/user1.jpeg'
    },
    {
      name: 'John Smith',
      role: 'Developer',
      quote: 'Amazing experience, very smooth and efficient.',
      image: 'assets/user2.jpeg'
    },
    {
      name: 'Emily Stone',
      role: 'Designer',
      quote: 'Highly recommend to everyone who loves green transport.',
      image: 'assets/user3.jpeg'
    }
  ];

  nextSlide(): void {
    this.currentIndex = (this.currentIndex + 1) % this.testimonials.length;
  }

  prevSlide(): void {
    this.currentIndex =
      (this.currentIndex - 1 + this.testimonials.length) % this.testimonials.length;
  }

  ngAfterViewInit(): void {
    this.initAnimation();
  }

  private initAnimation(): void {
    // Section title animation
    gsap.from('.section-tag, .section-title, .section-subtitle', {
      opacity: 0,
      y: 30,
      duration: 0.8,
      stagger: 0.15,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.testimonial-section',
        start: 'top 85%',
      }
    });

    // Active card entry
    gsap.from('.testimonial-card.active', {
      opacity: 0,
      y: 40,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.testimonial-wrapper',
        start: 'top 85%',
      }
    });
  }
}
