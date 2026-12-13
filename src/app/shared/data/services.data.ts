export type ServiceStatus = 'available' | 'planned';

export interface ZepGoService {
  slug: string;
  name: string;
  category: 'On-Demand' | 'Scheduled' | 'Long-Distance' | 'Delivery';
  status: ServiceStatus;
  tagline: string;
  description: string;
  seats: string;
  eta: string;
  baseFare: string;
  perKmRate: string;
  minFare: string;
  highlights: string[];
  useCases: string[];
  image: string;
  imageAlt: string;
}

export const ZEPGO_SERVICES: ZepGoService[] = [
  {
    slug: 'bike',
    name: 'ZepGo Bike',
    category: 'On-Demand',
    status: 'available',
    tagline: 'Zip past city traffic with quick two-wheeler pickups.',
    description:
      'Ideal for solo commuters looking for the fastest, most affordable doorstep-to-destination rides during busy hours.',
    seats: '1 passenger',
    eta: '2–4 min',
    baseFare: '₹20',
    perKmRate: '₹7/km',
    minFare: '₹25',
    highlights: [
      'BIS-certified spare helmet provided by every rider partner',
      'Fastest pickup times across congested city corridors',
      'Upfront transparent fare before you confirm'
    ],
    useCases: ['Daily office or college commute', 'Last-mile metro or bus connections', 'Quick solo errands'],
    image: 'assets/illustrations/hero-ride.jpg',
    imageAlt: 'ZepGo Bike quick urban commute illustration'
  },
  {
    slug: 'auto',
    name: 'ZepGo Auto',
    category: 'On-Demand',
    status: 'available',
    tagline: 'Everyday three-wheeler rides with zero haggling.',
    description:
      'Step right outside and hop into an auto-rickshaw with digital upfront pricing, GPS tracking, and cash or UPI options.',
    seats: 'Up to 3 passengers',
    eta: '3–5 min',
    baseFare: '₹25',
    perKmRate: '₹11/km',
    minFare: '₹35',
    highlights: [
      'No meter negotiation — see your estimated fare upfront',
      'Doorstep pickup from neighborhood lanes and main roads',
      'Share live trip status with family in one tap'
    ],
    useCases: ['Market runs and shopping trips', 'Short neighborhood hops', 'Daily station commutes'],
    image: 'assets/illustrations/hero-ride.jpg',
    imageAlt: 'ZepGo Auto everyday city travel'
  },
  {
    slug: 'mini',
    name: 'ZepGo Mini',
    category: 'On-Demand',
    status: 'available',
    tagline: 'Compact, air-conditioned hatchbacks for everyday comfort.',
    description:
      'Our most popular four-wheeler option combining budget-friendly pricing with clean AC cabins and verified drivers.',
    seats: 'Up to 4 passengers',
    eta: '4–6 min',
    baseFare: '₹45',
    perKmRate: '₹14/km',
    minFare: '₹55',
    highlights: [
      'Guaranteed air-conditioned four-wheeler cabin',
      'Space for 1–2 cabin bags or everyday backpacks',
      'Best value for solo or small-group city trips'
    ],
    useCases: ['Office commutes in comfort', 'Evening outings with friends', 'All-weather city travel'],
    image: 'assets/illustrations/hero-ride.jpg',
    imageAlt: 'ZepGo Mini compact electric hatchback ride'
  },
  {
    slug: 'sedan',
    name: 'ZepGo Sedan',
    category: 'On-Demand',
    status: 'available',
    tagline: 'Extra legroom and boot capacity for smoother rides.',
    description:
      'Travel in spacious sedans with top-rated driver partners, extra luggage space, and quiet highway-ready comfort.',
    seats: 'Up to 4 passengers',
    eta: '5–7 min',
    baseFare: '₹65',
    perKmRate: '₹17/km',
    minFare: '₹75',
    highlights: [
      'Generous trunk space for 2–3 medium suitcases',
      'Top-rated drivers and executive cabin comfort',
      'Ideal for client meetings and airport runs'
    ],
    useCases: ['Business & client meetings', 'Airport pickups with luggage', 'Comfortable weekend travel'],
    image: 'assets/illustrations/hero-business.jpg',
    imageAlt: 'ZepGo Sedan executive business travel'
  },
  {
    slug: 'xl',
    name: 'ZepGo XL',
    category: 'On-Demand',
    status: 'available',
    tagline: 'Spacious SUVs and MPVs built for groups and families.',
    description:
      'Keep everyone together in a single roomy 6-seater vehicle with plenty of space for passengers and full-size luggage.',
    seats: 'Up to 6 passengers',
    eta: '6–9 min',
    baseFare: '₹95',
    perKmRate: '₹22/km',
    minFare: '₹110',
    highlights: [
      '6-passenger seating so your whole group rides together',
      'Extra cargo room for family suitcases and strollers',
      'Dual-zone AC comfort on city and highway routes'
    ],
    useCases: ['Family airport transfers', 'Group celebrations & weddings', 'Multi-bag outstation travel'],
    image: 'assets/illustrations/hero-travel.jpg',
    imageAlt: 'ZepGo XL spacious group travel'
  },
  {
    slug: 'reserve',
    name: 'ZepGo Reserve',
    category: 'Scheduled',
    status: 'available',
    tagline: 'Lock in your pickup up to 90 days ahead.',
    description:
      'Plan early-morning flights, important meetings, or event arrivals ahead of time with included extra wait grace and free cancellation up to 60 minutes prior.',
    seats: 'Mini, Sedan & XL',
    eta: 'Scheduled',
    baseFare: 'Upfront',
    perKmRate: 'Standard + Reserve fee',
    minFare: '₹149',
    highlights: [
      'Schedule pickups from 2 hours to 90 days in advance',
      '15 minutes of included wait time at pickup',
      'Cancel free of charge up to 60 minutes before pickup'
    ],
    useCases: ['Early morning 4 AM flight departures', 'Important client or hospital appointments', 'Planned intercity departures'],
    image: 'assets/illustrations/hero-ride.jpg',
    imageAlt: 'ZepGo Reserve scheduled pickup'
  },
  {
    slug: 'intercity',
    name: 'ZepGo Intercity',
    category: 'Long-Distance',
    status: 'available',
    tagline: 'Direct city-to-city highway rides across Gujarat & India.',
    description:
      'Skip crowded bus terminals and rigid train schedules with private one-way or round-trip rides between Ahmedabad, Surat, Vadodara, Rajkot, and Bhavnagar.',
    seats: '4–6 passengers',
    eta: '10–15 min or scheduled',
    baseFare: 'Route-based',
    perKmRate: '₹15–₹20/km',
    minFare: '₹899',
    highlights: [
      'Door-to-door pickup and dropoff across cities',
      'Available in Sedan and XL configurations',
      'Upfront toll & distance estimate before departure'
    ],
    useCases: ['Ahmedabad ↔ Vadodara / Surat / Rajkot trips', 'Same-day business round trips', 'Family weekend visits'],
    image: 'assets/illustrations/hero-about.jpg',
    imageAlt: 'ZepGo Intercity highway mobility'
  },
  {
    slug: 'airport',
    name: 'ZepGo Airport',
    category: 'Long-Distance',
    status: 'available',
    tagline: 'Seamless terminal pickups and dropoffs without stress.',
    description:
      'Dedicated pickup zones, luggage-ready Sedans and XLs, and Reserve scheduling tailored for smooth departures and arrivals.',
    seats: '4–6 passengers',
    eta: '4–8 min or scheduled',
    baseFare: '₹75',
    perKmRate: '₹16/km',
    minFare: '₹199',
    highlights: [
      'Clear terminal pickup instructions for AMD, STV, BDQ, BOM & DEL',
      'Combine with ZepGo Reserve for guaranteed early departures',
      'Luggage-friendly Sedan and XL vehicle options'
    ],
    useCases: ['On-time terminal dropoffs', 'Late-night flight arrivals', 'Corporate visitor pickups'],
    image: 'assets/illustrations/hero-travel.jpg',
    imageAlt: 'ZepGo Airport terminal pickup and dropoff'
  },
  {
    slug: 'parcel',
    name: 'ZepGo Parcel',
    category: 'Delivery',
    status: 'planned',
    tagline: 'Same-day local courier and package delivery (Planned).',
    description:
      'Send documents, gifts, or small business packages across your city with live tracking. ZepGo Parcel is currently planned for a post-prototype phase and is not yet active for live orders.',
    seats: 'Up to 15 kg parcel',
    eta: 'Planned',
    baseFare: 'TBD',
    perKmRate: 'TBD',
    minFare: 'Planned',
    highlights: [
      'Status: Planned (unlaunched service in 7-day prototype)',
      'OTP-verified pickup and recipient handoff planned',
      'Designed for two-wheeler courier dispatch in Phase 2'
    ],
    useCases: ['Forgotten keys or documents', 'Small D2C merchant deliveries', 'Same-city gift dropoffs'],
    image: 'assets/illustrations/hero-about.jpg',
    imageAlt: 'ZepGo Parcel planned courier service'
  }
];
