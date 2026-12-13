import { Routes } from '@angular/router';

import { RideHomeComponent } from './pages/ride-home/ride-home.component';
import { DrivePageComponent } from './pages/drive-page/drive-page.component';
import { TravelPageComponent } from './pages/travel-page/travel-page.component';
import { BusinessPageComponent } from './pages/business-page/business-page.component';
import { AboutPageComponent } from './pages/about-page/about-page.component';
import { HelpPageComponent } from './pages/help-page/help-page.component';
import { AuthPageComponent } from './pages/auth-page/auth-page.component';

import { InvestComponent } from './invest/invest.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';
import { TermConditionComponent } from './term-condition/term-condition.component';
import { DeleteAccountComponent } from './delete-account/delete-account.component';
import { BookingComponent } from './booking/booking.component';
import { TripDetailsComponent } from './trip-details/trip-details.component';

export const routes: Routes = [
  { path: '', component: RideHomeComponent },
  { path: 'ride', component: RideHomeComponent },
  { path: 'getAride', component: RideHomeComponent },

  { path: 'drive', component: DrivePageComponent },
  { path: 'joinAsDriver', component: DrivePageComponent },

  { path: 'travel', component: TravelPageComponent },

  { path: 'business', component: BusinessPageComponent },
  { path: 'fleet', component: BusinessPageComponent },

  { path: 'about', component: AboutPageComponent },
  { path: 'aboutus', component: AboutPageComponent },

  { path: 'help', component: HelpPageComponent },
  { path: 'support', component: HelpPageComponent },

  { path: 'login', component: AuthPageComponent, data: { mode: 'login' } },
  { path: 'signup', component: AuthPageComponent, data: { mode: 'signup' } },

  { path: 'invest', component: InvestComponent },
  { path: 'privacy', component: PrivacyPolicyComponent },
  { path: 'term', component: TermConditionComponent },
  { path: 'delete-account', component: DeleteAccountComponent },
  { path: 'booking', component: TripDetailsComponent },
  { path: 'booking/form', component: BookingComponent },

  { path: '**', redirectTo: '' }
];
