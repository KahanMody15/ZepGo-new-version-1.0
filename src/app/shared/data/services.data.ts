export type ServiceStatus = 'available' | 'planned';

export interface ZepGoService {
  slug: string;
  name: string;
  category: 'City Cab' | 'Scheduled' | 'Outstation' | 'Chauffeur';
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
    category: 'City Cab',
    status: 'available',
    tagline: 'Spacious AC SUVs built for families, groups, and extra luggage.',
    description:
      'Travel together in comfortable 6-seater SUVs with dual-zone cooling, generous cargo room, and verified drivers for city, airport, and group journeys.',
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
    useCases: ['Family airport transfers', 'Group outings and celebrations', 'Multi-bag city and highway travel'],
    image: 'assets/illustrations/hero-travel.jpg',
    imageAlt: 'ZepGo SUV group and airport travel'
  },
  {
    slug: 'sedan',
    name: 'ZepGo Sedan',
    category: 'City Cab',
    status: 'available',
    tagline: 'Smooth, air-conditioned sedans for everyday and executive rides.',
    description:
      'Enjoy quiet cabin comfort, extra legroom, and dedicated boot space with ZepGo Sedan — ideal for daily office commutes, client meetings, and airport drops.',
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
    slug: 'reserve',
    name: 'ZepGo Reserve',
    category: 'Scheduled',
    status: 'available',
    tagline: 'Book your ride in advance up to 90 days ahead with extra wait grace.',
    description:
      'Plan early-morning flights, important meetings, or event arrivals ahead of time. Your driver is assigned ahead of schedule with 15 minutes of included wait time and free cancellation up to 60 minutes prior.',
    seats: 'Sedan & SUV',
    eta: 'Scheduled pickup',
    baseFare: '₹120',
    perKmRate: '₹18/km',
    minFare: '₹149',
    highlights: [
      'Lock in your exact pickup date and time up to 90 days in advance',
      '15 minutes of included pickup wait time so you never feel rushed',
      'Free cancellation up to 60 minutes before your scheduled pickup'
    ],
    useCases: ['Early morning 4 AM flight departures', 'Important client or hospital appointments', 'Guaranteed event pickups'],
    image: 'assets/illustrations/hero-ride.jpg',
    imageAlt: 'ZepGo Reserve scheduled pickup'
  },
  {
    slug: 'intercity',
    name: 'ZepGo Intercity',
    category: 'Outstation',
    status: 'available',
    tagline: 'Comfortable city-to-city highway rides across Gujarat and India.',
    description:
      'Skip crowded terminals and rigid timetables with private one-way or round-trip Sedan and SUV cabs between Ahmedabad, Surat, Vadodara, Rajkot, and nearby destinations.',
    seats: '4–6 passengers',
    eta: '10–15 min or scheduled',
    baseFare: '₹399',
    perKmRate: '₹15–₹20/km',
    minFare: '₹899',
    highlights: [
      'Door-to-door pickup and dropoff across cities without transfers',
      'Available in AC Sedan and spacious 6-seater SUV configurations',
      'Upfront distance, toll, and return estimate before departure'
    ],
    useCases: ['Ahmedabad ↔ Vadodara / Surat / Rajkot trips', 'Same-day business round trips', 'Weekend family getaways'],
    image: 'assets/illustrations/hero-about.jpg',
    imageAlt: 'ZepGo Intercity highway mobility'
  },
  {
    slug: 'driver',
    name: 'ZepGo Driver',
    category: 'Chauffeur',
    status: 'available',
    tagline: 'Hire a verified professional driver for your own car — or drive with ZepGo.',
    description:
      'Need a trusted chauffeur for your personal or family car? Book a background-verified ZepGo Driver for hourly city errands, late-night returns, or outstation trips — or join our driver partner network to earn on your own schedule.',
    seats: 'Your personal car',
    eta: '12–18 min',
    baseFare: '₹199 / 2 hrs',
    perKmRate: '₹99/extra hr',
    minFare: '₹199',
    highlights: [
      'Background-verified chauffeurs trained for manual & automatic cars',
      'Flexible hourly city packages and outstation chauffeur trips',
      'Looking to drive & earn instead? Switch to Drive with ZepGo anytime'
    ],
    useCases: ['Elderly or family medical visits in your own car', 'Safe late-night returns after events', 'Full-day business meetings across town'],
    image: 'assets/illustrations/hero-drive.jpg',
    imageAlt: 'ZepGo verified professional driver inside vehicle'
  }
];
