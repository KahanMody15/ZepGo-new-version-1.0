export type ServiceStatus = 'available' | 'planned';

export interface ZepGoService {
  slug: string;
  name: string;
  category: 'Two-Wheeler' | 'Three-Wheeler' | 'Four-Wheeler';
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
    slug: 'suv',
    name: 'ZepGo SUV',
    category: 'Four-Wheeler',
    status: 'available',
    tagline: 'Spacious AC SUVs built for families, groups, and extra luggage.',
    description:
      'Travel together in comfortable 6-seater SUVs with dual-zone cooling, generous cargo room, and top-rated drivers for city, airport, and intercity journeys.',
    seats: 'Up to 6 passengers',
    eta: '5–8 min',
    baseFare: '₹95',
    perKmRate: '₹22/km',
    minFare: '₹110',
    highlights: [
      'Roomy 6-passenger seating so families and teams travel in one vehicle',
      'Extra luggage capacity for full-size suitcases and airport bags',
      'Verified drivers with live route sharing and upfront trip pricing'
    ],
    useCases: ['Family airport transfers', 'Group outings and events', 'Comfortable intercity highway travel'],
    image: 'assets/illustrations/hero-travel.jpg',
    imageAlt: 'ZepGo SUV group and airport travel'
  },
  {
    slug: 'sedan',
    name: 'ZepGo Sedan',
    category: 'Four-Wheeler',
    status: 'available',
    tagline: 'Smooth, air-conditioned sedans for everyday and executive rides.',
    description:
      'Enjoy quiet cabin comfort, extra legroom, and dedicated boot space with ZepGo Sedan — ideal for office commutes, client meetings, and airport drops.',
    seats: 'Up to 4 passengers',
    eta: '4–6 min',
    baseFare: '₹65',
    perKmRate: '₹17/km',
    minFare: '₹75',
    highlights: [
      'Guaranteed air-conditioned four-wheeler cabin with extra legroom',
      'Generous trunk space for 2–3 cabin bags or suitcases',
      'Upfront fare clarity with digital receipts for personal or business travel'
    ],
    useCases: ['Daily office and client commutes', 'Airport pickups with luggage', 'Comfortable all-weather city rides'],
    image: 'assets/illustrations/hero-ride.jpg',
    imageAlt: 'ZepGo Sedan comfortable electric car ride'
  },
  {
    slug: 'bike',
    name: 'ZepGo Bike',
    category: 'Two-Wheeler',
    status: 'available',
    tagline: 'Fast, budget-friendly two-wheeler rides that beat city traffic.',
    description:
      'Get across town quickly during peak hours with doorstep Bike pickups, spare BIS-certified helmets, and transparent per-kilometer fares.',
    seats: '1 passenger',
    eta: '2–4 min',
    baseFare: '₹20',
    perKmRate: '₹7/km',
    minFare: '₹25',
    highlights: [
      'BIS-certified spare helmet provided by every ZepGo Bike driver',
      'Fastest pickup times through busy city streets and market lanes',
      'Most economical option for solo daily commuting'
    ],
    useCases: ['Quick solo office or college trips', 'Last-mile metro and bus station hops', 'Short peak-hour errands'],
    image: 'assets/illustrations/hero-about.jpg',
    imageAlt: 'ZepGo Bike fast urban city travel'
  },
  {
    slug: 'auto',
    name: 'ZepGo Auto',
    category: 'Three-Wheeler',
    status: 'available',
    tagline: 'Convenient doorstep auto-rickshaws with upfront transparent pricing.',
    description:
      'Request an Auto right from your phone with zero fare haggling, live trip tracking, and easy cash or digital payment options.',
    seats: 'Up to 3 passengers',
    eta: '3–5 min',
    baseFare: '₹25',
    perKmRate: '₹11/km',
    minFare: '₹35',
    highlights: [
      'Upfront estimated fare before booking — no meter negotiation',
      'Doorstep pickup from neighborhood streets and main junctions',
      'Share live ride progress and driver details with family'
    ],
    useCases: ['Neighborhood shopping and errands', 'Short family city trips', 'Railway and bus terminal transfers'],
    image: 'assets/illustrations/hero-drive.jpg',
    imageAlt: 'ZepGo Auto everyday city commute'
  }
];
