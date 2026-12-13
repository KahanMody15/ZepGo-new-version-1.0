import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { TestimonialSliderComponent } from '../testimonial-slider/testimonial-slider.component';
import { LoaderComponent } from '../loader/loader.component';

@Component({
  selector: 'app-basepage',
  standalone: true,
  imports: [TestimonialSliderComponent, LoaderComponent, CommonModule, RouterModule],
  templateUrl: './basepage.component.html',
  styleUrls: ['./basepage.component.css'],
})
export class BasepageComponent implements OnInit {
  selectedCategory: 'bike' | 'auto' | 'cab' = 'bike';

  ngOnInit(): void {
    window.scrollTo(0, 0);
  }

  selectCategory(category: 'bike' | 'auto' | 'cab'): void {
    this.selectedCategory = category;
  }
}
