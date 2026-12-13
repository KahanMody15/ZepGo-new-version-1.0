import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient, HttpErrorResponse, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-booking',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.css'
})
export class BookingComponent implements OnInit {
  bookingForm!: FormGroup;
  submitted = false;
  minTime = '';

  constructor(private formBuilder: FormBuilder, private http: HttpClient) {}

  ngOnInit(): void {
    this.initializeForm();
    window.scrollTo(0, 0);

    // update minTime whenever the date field changes
    this.bookingForm.get('date')?.valueChanges.subscribe((val) => {
      this.updateMinTime(val);
    });
  }

  initializeForm(): void {
    this.bookingForm = this.formBuilder.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      mobile: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      fromLocation: ['', [Validators.required]],
      toLocation: ['', [Validators.required]],
      date: ['', [Validators.required]],
      time: ['', [Validators.required]],
      rideType: ['private', [Validators.required]],
      numberOfPassengers: [1, [Validators.required, Validators.min(1), Validators.max(5)]]
    });
  }

  get formControls() {
    return this.bookingForm.controls;
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.bookingForm.valid) {
      const bookingData = this.bookingForm.value;
      console.log('Booking Data:', bookingData);
      
      // call backend API to create ride
      this.createRide(bookingData);
      
      // Reset form after successful submission (done in callback)
      this.resetForm();
    }
  }

  sendBookingConfirmation(data: any): void {
    // keep for backwards compatibility, may trigger an email after ride creation
    console.log('Sending confirmation email to:', data.email);
    alert(`Booking confirmed! Confirmation email sent to ${data.email}`);
  }

  resetForm(): void {
    this.bookingForm.reset({ rideType: 'private', numberOfPassengers: 1 });
    this.submitted = false;
  }

  private createRide(data: any): void {
   // const url = 'https://api.zepgo.co.in/api/booking/create-ride'; // replace with real endpoint
    const url = 'http://localhost:8000/api/booking/create-ride';
   this.http.post(url, data).subscribe({
      next: (response) => {
        console.log('Ride created successfully', response);
        // optionally send confirmation email
        this.sendBookingConfirmation(data);
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error creating ride', err);
        alert('Sorry, we could not complete your booking. Please try again later.');
      }
    });
  }

  getTodayDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  private updateMinTime(selectedDate: string): void {
    if (!selectedDate) {
      this.minTime = '';
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    if (selectedDate === today) {
      // set min time to current time rounded to next 15 minutes
      const now = new Date();
      now.setMinutes(now.getMinutes() + 15 - (now.getMinutes() % 15));
      const hh = now.getHours().toString().padStart(2, '0');
      const mm = now.getMinutes().toString().padStart(2, '0');
      this.minTime = `${hh}:${mm}`;
    } else {
      this.minTime = '';
    }
  }
}
