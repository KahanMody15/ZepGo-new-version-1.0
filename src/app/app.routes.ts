import { Routes } from '@angular/router';

import { RideHomeComponent } from './pages/ride-home/ride-home.component';
import { DrivePageComponent } from './pages/drive-page/drive-page.component';
import { TravelPageComponent } from './pages/travel-page/travel-page.component';
import { BusinessPageComponent } from './pages/business-page/business-page.component';
import { AboutPageComponent } from './pages/about-page/about-page.component';
import { HelpPageComponent } from './pages/help-page/help-page.component';
import { AuthPageComponent } from './pages/auth-page/auth-page.component';
import { RiderBookingComponent } from './pages/rider-booking/rider-booking.component';
import { ProfilePageComponent } from './pages/profile-page/profile-page.component';
import { TripsPageComponent } from './pages/trips-page/trips-page.component';
import { DriverDashboardComponent } from './pages/driver-dashboard/driver-dashboard.component';
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard.component';
import { ServicePageComponent } from './pages/service-page/service-page.component';
import { SafetyPageComponent } from './pages/safety-page/safety-page.component';
import { CitiesPageComponent } from './pages/cities-page/cities-page.component';
import { ContactPageComponent } from './pages/contact-page/contact-page.component';
import { LegalPageComponent } from './pages/legal-page/legal-page.component';

import { InvestComponent } from './invest/invest.component';
import { DeleteAccountComponent } from './delete-account/delete-account.component';
import { BookingComponent } from './booking/booking.component';

export const routes: Routes = [
  { path: '', component: RideHomeComponent },
  { path: 'ride', component: RideHomeComponent },
  { path: 'getAride', component: RideHomeComponent },

  { path: 'services', component: ServicePageComponent },
  { path: 'services/:slug', component: ServicePageComponent },

  { path: 'drive', component: DrivePageComponent },
  { path: 'joinAsDriver', component: DrivePageComponent },

  { path: 'travel', component: TravelPageComponent },

  { path: 'business', component: BusinessPageComponent },
  { path: 'fleet', component: BusinessPageComponent },

  { path: 'about', component: AboutPageComponent },
  { path: 'aboutus', component: AboutPageComponent },
  { path: 'safety', component: SafetyPageComponent },
  { path: 'cities', component: CitiesPageComponent },
  { path: 'contact', component: ContactPageComponent },

  { path: 'help', component: HelpPageComponent },
  { path: 'support', component: HelpPageComponent },

  { path: 'login', component: AuthPageComponent, data: { mode: 'login' } },
  { path: 'signup', component: AuthPageComponent, data: { mode: 'signup' } },
  { path: 'rider', component: RiderBookingComponent },
  { path: 'driver', component: DriverDashboardComponent },
  { path: 'admin', component: AdminDashboardComponent },
  { path: 'profile', component: ProfilePageComponent },
  { path: 'trips', component: TripsPageComponent },

  { path: 'privacy', component: LegalPageComponent, data: { docKey: 'privacy' } },
  { path: 'term', component: LegalPageComponent, data: { docKey: 'terms' } },
  { path: 'terms', component: LegalPageComponent, data: { docKey: 'terms' } },
  { path: 'cancellation-policy', component: LegalPageComponent, data: { docKey: 'cancellation' } },
  { path: 'community-guidelines', component: LegalPageComponent, data: { docKey: 'guidelines' } },

  { path: 'invest', component: InvestComponent },
  { path: 'delete-account', component: DeleteAccountComponent },
  { path: 'booking', component: RiderBookingComponent },
  { path: 'booking/form', component: BookingComponent },

  { path: '**', redirectTo: '' }
];
