import { Routes } from '@angular/router';

import { GetARideComponent } from './get-a-ride/get-a-ride.component';
import { BasepageComponent } from './basepage/basepage.component';
import { JoinDriverHeroComponent } from './join-driver-hero/join-driver-hero.component';
import { FleetComponent } from './fleet/fleet.component';
import { AboutusComponent } from './aboutus/aboutus.component';
import { InvestComponent } from './invest/invest.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';
import { TermConditionComponent } from './term-condition/term-condition.component';
import { DeleteAccountComponent } from './delete-account/delete-account.component';
import { BookingComponent } from './booking/booking.component';
import { TripDetailsComponent } from './trip-details/trip-details.component';

export const routes: Routes = [
    {
        path:"",
        component:BasepageComponent
    },
    {
        path:"getAride",
        component:GetARideComponent
    },
    {
        path:"joinAsDriver",
        component:JoinDriverHeroComponent
    },
    {
        path:"fleet",
        component:FleetComponent
    },
    {
        path:"aboutus",
        component:AboutusComponent
    },
    {
        path:"invest",
        component:InvestComponent
    },
    {
        path:"privacy",
        component:PrivacyPolicyComponent
    },
    {
        path:"term",
        component:TermConditionComponent
    },
    {
        path: 'delete-account',
        component: DeleteAccountComponent
    },
    {
        path: 'booking',
        component: TripDetailsComponent
    },
    {
        path: 'booking/form',
        component: BookingComponent
    }
];
