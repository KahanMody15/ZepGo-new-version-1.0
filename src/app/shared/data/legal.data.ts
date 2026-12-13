export type LegalDocKey = 'privacy' | 'terms' | 'cancellation' | 'guidelines';

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalDocument {
  key: LegalDocKey;
  title: string;
  subnavTitle: string;
  draftNotice: string;
  lastUpdated: string;
  summary: string;
  sections: LegalSection[];
}

export const LEGAL_DOCUMENTS: Record<LegalDocKey, LegalDocument> = {
  privacy: {
    key: 'privacy',
    title: 'Privacy Policy',
    subnavTitle: 'Privacy Policy',
    draftNotice:
      'DRAFT FOR LEGAL REVIEW — Verify actual data collection, retention, third-party SDKs, and DPDP Act 2023 compliance before public launch.',
    lastUpdated: 'Draft v1.0 • Prototype Review',
    summary:
      'This draft explains how ZepGo intends to collect, process, store, and protect personal information across rider, driver, and business accounts.',
    sections: [
      {
        id: 'scope',
        heading: '1. Scope & Prototype Boundary',
        paragraphs: [
          'This document applies to the ZepGo web prototype and companion demo applications. During the seven-day prototype phase, forms and booking previews operate with synthetic demo data and do not onboard real passengers or commercial payments.',
          'Before production launch, legal counsel and engineering must audit every API endpoint, analytics script, and cloud storage bucket to ensure published statements match actual data flows.'
        ]
      },
      {
        id: 'data-collected',
        heading: '2. Information We Plan to Collect',
        paragraphs: ['Depending on your role on ZepGo, the platform may process the following categories of data:'],
        bullets: [
          'Account & Identity Data: Name, email address, phone number, and role preference (Rider, Driver, or Business admin).',
          'Trip & Location Data: Pickup/dropoff coordinates, route estimates, trip timestamps, and active-trip GPS updates.',
          'Driver Verification Data (Production Only): Driving license, vehicle registration, insurance, and bank payout details — not collected in prototype demo mode.',
          'Payment Metadata: Payment method preference (Cash, UPI, Card) and sandbox transaction reference IDs without storing raw card numbers.'
        ]
      },
      {
        id: 'purpose',
        heading: '3. How Data Is Used',
        paragraphs: ['Personal data is processed strictly to operate, secure, and improve mobility services:'],
        bullets: [
          'Calculate upfront fare estimates, match nearby drivers, and display live trip status.',
          'Provide safety workflows such as trip-start PINs, trip sharing links, and support resolution.',
          'Process test/sandbox receipts, refunds, and driver earnings summaries.',
          'Prevent fraud, unauthorized access, and abuse of platform resources.'
        ]
      },
      {
        id: 'retention-rights',
        heading: '4. Data Retention & User Rights',
        paragraphs: [
          'Users may request access, correction, or permanent deletion of their account data via the Account Deletion page or by contacting info@zepgo.co.in.',
          'Action Required Before Launch: Define exact retention periods for trip logs, tax invoices, and safety incident records under applicable Indian law (IT Act 2000 & DPDP Act 2023).'
        ]
      }
    ]
  },

  terms: {
    key: 'terms',
    title: 'Terms of Service',
    subnavTitle: 'Terms',
    draftNotice:
      'DRAFT FOR LEGAL REVIEW — Confirm commercial entity registration, transport permits, arbitration jurisdiction, and liability caps before publication.',
    lastUpdated: 'Draft v1.0 • Prototype Review',
    summary:
      'These draft terms govern access to the ZepGo website, ride estimation tools, driver partner interfaces, and business travel portals.',
    sections: [
      {
        id: 'platform-role',
        heading: '1. Platform Role & Prototype Status',
        paragraphs: [
          'ZepGo provides a technology platform connecting riders with independent drivers and fleet operators. This current build is a seven-day demonstration prototype and does not offer live public commercial transport.',
          'Unlaunched categories such as Parcel delivery are explicitly labelled as Planned and cannot be ordered.'
        ]
      },
      {
        id: 'eligibility',
        heading: '2. Accounts & Eligibility',
        paragraphs: ['To use ZepGo services in production, riders and drivers must maintain accurate account information:'],
        bullets: [
          'Users must be at least 18 years old to create an independent rider or driver account.',
          'Accounts may not be shared, resold, or used for unlawful transport of prohibited goods.',
          'Drivers must hold valid commercial driving permits, vehicle fitness, and active insurance where required by local RTO rules.'
        ]
      },
      {
        id: 'fares',
        heading: '3. Fare Estimates & Payments',
        paragraphs: [
          'Upfront fares shown on the Ride homepage reflect estimated distance, duration, vehicle class (Bike, Auto, Mini, Sedan, XL), and applicable tolls or wait fees.',
          'In production, significant route changes, mid-trip detours, or extended waiting beyond grace periods may adjust the final payable fare.'
        ]
      },
      {
        id: 'liability',
        heading: '4. Acceptable Use & Limitation of Liability',
        paragraphs: [
          'Users agree to abide by the ZepGo Community Guidelines. ZepGo reserves the right to suspend accounts involved in fraud, safety violations, or payment chargeback abuse.',
          'Action Required Before Launch: Legal counsel must finalize governing law, dispute resolution venue, and statutory liability language.'
        ]
      }
    ]
  },

  cancellation: {
    key: 'cancellation',
    title: 'Cancellation & Refund Policy',
    subnavTitle: 'Cancellation & Refund',
    draftNotice:
      'DRAFT FOR LEGAL REVIEW — Verify city-specific cancellation fee slabs, Razorpay/UPI settlement timelines, and driver compensation splits before launch.',
    lastUpdated: 'Draft v1.0 • Prototype Review',
    summary:
      'Clear draft rules explaining when riders can cancel for free, when a cancellation fee applies, and how refunds are processed.',
    sections: [
      {
        id: 'ondemand-cancel',
        heading: '1. On-Demand Rides (Bike, Auto, Mini, Sedan, XL)',
        paragraphs: ['On-demand rides are designed for quick dispatch, with a short grace window after a driver accepts:'],
        bullets: [
          'Free cancellation within 3 minutes of driver acceptance or before the driver is en route past the grace threshold.',
          'If a driver has waited at the pickup pin for more than 5 minutes after arrival and the rider cancels or does not appear, a nominal wait/cancellation fee may apply.',
          'If the driver cancels or fails to arrive within the estimated window, no fee is charged to the rider.'
        ]
      },
      {
        id: 'reserve-cancel',
        heading: '2. ZepGo Reserve & Intercity Bookings',
        paragraphs: ['Scheduled rides reserve a dedicated vehicle slot in advance:'],
        bullets: [
          'Cancel at no charge up to 60 minutes before the scheduled pickup time.',
          'Cancellations made less than 60 minutes prior to pickup may incur a scheduled-dispatch fee to compensate the assigned driver.',
          '15 minutes of pickup wait time is included in ZepGo Reserve bookings.'
        ]
      },
      {
        id: 'refunds',
        heading: '3. Refunds & Duplicate Charges',
        paragraphs: [
          'In the prototype, payment flows run in sandbox/mock mode and do not settle real funds.',
          'In production, eligible refunds for UPI, cards, or wallets are initiated within 24 hours of ticket approval and typically reflect in the source account within 5–7 business days depending on the issuing bank.'
        ]
      },
      {
        id: 'disputes',
        heading: '4. Fare Review & Support',
        paragraphs: [
          'If you believe a cancellation fee or fare adjustment was applied in error, contact support within 7 days of the trip through the Help Center or Contact page.'
        ]
      }
    ]
  },

  guidelines: {
    key: 'guidelines',
    title: 'Community Guidelines',
    subnavTitle: 'Community Guidelines',
    draftNotice:
      'DRAFT FOR LEGAL REVIEW — Align zero-tolerance escalation workflows and appeals procedures with local transport regulations before launch.',
    lastUpdated: 'Draft v1.0 • Prototype Review',
    summary:
      'Our shared standards to keep every ZepGo ride respectful, safe, and reliable for riders, drivers, and fleet partners.',
    sections: [
      {
        id: 'respect',
        heading: '1. Treat Everyone With Respect',
        paragraphs: [
          'Polite, respectful behavior is expected from both riders and drivers at all times. Discrimination, verbal abuse, intimidation, or harassment of any kind is strictly prohibited.'
        ]
      },
      {
        id: 'safety-rules',
        heading: '2. Physical Safety & Road Rules',
        paragraphs: ['Safety on the road protects everyone in the vehicle and around it:'],
        bullets: [
          'Seatbelts must be worn in four-wheelers where fitted; BIS helmets are mandatory for both rider and driver on ZepGo Bike trips.',
          'No impaired driving, speeding, reckless overtaking, or distracted mobile usage while driving.',
          'Verify the 4-digit trip-start PIN and vehicle plate before beginning every trip.'
        ]
      },
      {
        id: 'vehicle-care',
        heading: '3. Clean Vehicles & Honest Ratings',
        paragraphs: [
          'Drivers should maintain clean, well-ventilated cabins and accurate vehicle documents. Riders should avoid damaging seats, spilling food/drinks, or exceeding rated passenger capacity.',
          'Leave fair, factual ratings and feedback after trips to help maintain high service quality.'
        ]
      },
      {
        id: 'enforcement',
        heading: '4. Policy Violations & Appeals',
        paragraphs: [
          'Repeated safety reports, fraudulent bookings, off-platform cash solicitation abuse, or zero-tolerance violations may result in temporary hold or permanent deactivation after review.'
        ]
      }
    ]
  }
};
