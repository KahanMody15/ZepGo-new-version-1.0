import { AfterViewInit, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-loader',
  imports: [CommonModule],
  templateUrl: './loader.component.html',
  styleUrl: './loader.component.css'
})
export class LoaderComponent implements AfterViewInit {
  isLoading = true;

  ngAfterViewInit() {
    // Ensure Angular finished rendering the view
    setTimeout(() => {
      this.isLoading = false;
    }, 500);
  }
}
