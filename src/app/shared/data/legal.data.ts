export type LegalDocKey = 'privacy' | 'terms' | 'cancellation' | 'guidelines';

export interface LegalSubsection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LegalTable {
  headers: string[];
  rows: string[][];
}

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  subsections?: LegalSubsection[];
  table?: LegalTable;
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
    title: 'Zepgo Privacy Policy',
    subnavTitle: 'Privacy Policy',
    draftNotice:
      'REVIEW DRAFT — Riders, guests and trip recipients • Effective date: [confirm date]. Every optional feature and data use must be checked against actual operations before publication. Bracketed fields require completion. This draft covers Zepgo’s four ride services: SUV, Sedan, Reserve, Intercity, and Driver.',
    lastUpdated: 'ZEPGO / PRIVACY NOTICE • REVIEW DRAFT',
    summary:
      'This notice describes proposed privacy practices for the Zepgo ride-booking platform across our five core ride services: SUV, Sedan, Reserve, Intercity, and Driver. Advertising, enterprise, and optional verification features are included for review, not asserted as existing services.',
    sections: [
      {
        id: 'overview',
        heading: 'I. Overview',
        paragraphs: [],
        subsections: [
          {
            title: 'Scope',
            paragraphs: [
              'This notice concerns personal information associated with requests for transportation through Zepgo applications, websites, and related channels across our five ride categories: ZepGo SUV, ZepGo Sedan, ZepGo Reserve, ZepGo Intercity, and ZepGo Driver.',
              'It applies to people booking rides, receiving rides arranged by someone else, and guest checkout or trip recipients where available. Business customers may arrange SUV, Sedan, Reserve, Intercity, or Driver rides for employees, clients, and other beneficiaries. A separate provider notice should address driver onboarding, earnings, and provider-specific processing. The term "user" includes service requesters, recipients, and providers where relevant.'
            ]
          },
          {
            title: 'Regional applicability',
            paragraphs: [
              'Privacy obligations depend on the location of the user, the service, and the responsible entity. If services are available across borders, local restrictions may change the information collected and the permitted purposes. [Confirm India and all other operating territories, regional supplements, local representatives, complaint authorities, and any prohibited processing.] No foreign operations or certifications are assumed.'
            ]
          },
          {
            title: 'Children and family accounts',
            paragraphs: [
              '[Confirm age eligibility, guardian consent, family or teen accounts, and safety controls.] If a service is offered to children, applicable child-data rules must be followed, including any restrictions on tracking and targeted advertising. A guardian arranging an SUV, Sedan, Reserve, Intercity, or Driver ride for a child should receive appropriate information about the processing involved.'
            ]
          }
        ]
      },
      {
        id: 'info-collected',
        heading: 'II.A. Information collected',
        paragraphs: [
          'Information can come directly from you, arise during use of the platform, or be supplied by another person. The following categories describe potential collection across SUV, Sedan, Reserve, Intercity, and Driver rides; optional and sensitive processing requires specific verification.'
        ],
        subsections: [
          {
            title: '1. Information supplied by you',
            bullets: [
              'Account details: Registration and profile changes may involve name, address, telephone, email, login credentials, payment method and verification, profile image, language, accessibility options, preferences, and linked loyalty information. Credentials should be protected and payment storage arrangements confirmed.',
              'Demographic information: Age or birth date may be needed to determine eligibility (for example, age eligibility for adult ride bookings or chauffeur Driver services); gender may be supplied or inferred only if a lawful, confirmed feature requires it. Confirm whether inference is used and exclude prohibited profiling.',
              'Identity verification: If necessary and lawful, verification may involve government identification, document number, expiry date, photograph, demographic fields, a submitted selfie, or facial comparison results. Biometric processing requires particular safeguards and a confirmed legal basis. Confirm the vendor, purpose, access, and deletion schedule.',
              'User submissions: Ratings given and received for SUV, Sedan, Reserve, Intercity, and Driver trips, reviews, feedback, survey answers, photographs, audio or video submitted for support, and recordings made through an optional in-app feature may be collected. Explain whether any content becomes public and how ratings affect the service.'
            ]
          },
          {
            title: '2. Information generated through service use',
            bullets: [
              'Location: Approximate location may be inferred from network information; precise GPS may be obtained with appropriate permissions. A driver’s position may be linked to the rider’s SUV, Sedan, Reserve, Intercity, or Driver trip to show progress. Confirm collection while the app is visible, from booking through completion, and any background access. If manual address entry is supported, explain how disabling GPS affects convenience and functionality.',
              'Trip records: Records may include dates, times, pickup and destination, distance, selected vehicle type (SUV, Sedan, Reserve, Intercity, or Driver), fare, payment method, special instructions, accessibility preferences, and tax identifiers where required. Derived statistics may include average spending, cancellation frequency, and total bookings.',
              'Usage information: App and website visits, search queries, screens viewed, feature interactions (such as selecting SUV, Sedan, Reserve, Intercity, or Driver fare estimates), access times, crashes, and responses to promotions or advertisements may be logged to operate and assess the service.',
              'Device information: Possible fields include IP address, device identifiers, advertising identifiers, browser, hardware, operating system and version, mobile network, language, and motion sensor information. Confirm which SDKs obtain these fields and for what purposes.',
              'Communications: Support requests, safety reports, and messages or calls between riders and drivers may produce records of channel, time, content, chat history, recordings, and transcripts. Recording must be disclosed and authorized as required.',
              'Vehicle recordings: If vehicles (such as Sedan or SUV fleet cars) have cameras or audio systems, footage or recordings may be received for safety or support. Confirm whether any such fleet exists, who controls recordings, and how passengers are notified.'
            ]
          },
          {
            title: '3. Information received from others',
            bullets: [
              'Public authorities: Police, public health agencies, and other authorities may provide contact information, names, and material connected with lawful investigations or safety matters.',
              'Marketing and analytics partners: Where lawful and actually used, partners may provide campaign interactions, device and contact details, rewards or cashback activity, and audience attributes. Confirm any data brokers and exclude unsupported or prohibited enrichment.',
              'Verification and risk providers: Identity and fraud services may return identity match results, contact details, date of birth, mobile carrier and network details, document information, or risk indicators.',
              'Account owners and enterprise customers: A person or business arranging an SUV, Sedan, Reserve, Intercity, or Driver ride for you may supply your name, contact details, location, and booking information.',
              'Integrated services: Account creation or login through a payment provider, social platform, loyalty service, or API integration may supply information determined by the permissions involved.',
              'Financial partners: If a co-branded payment card exists, its issuer may provide transaction activity under card terms and applicable law. No such arrangement is assumed.',
              'Claims and support sources: Other users, fleet partners, witnesses, or insurers may provide names, evidence, photos, recordings, or incident details relevant to a complaint or dispute.',
              'Referrals: A referring user may provide a prospective user’s name or contact details. Confirm consent, notification, and limits on unsolicited communications.'
            ]
          }
        ]
      },
      {
        id: 'purposes',
        heading: 'II.B. Purposes of processing',
        paragraphs: [
          'The purposes below describe the proposed use of information. Each purpose must be mapped to the actual fields collected and a lawful ground.'
        ],
        subsections: [
          {
            title: '1. Providing and maintaining services',
            bullets: [
              'Account administration: Use contact, profile, eligibility, and location information to register users, authenticate access, update preferences, and manage account status.',
              'Booking and service features: Use account, device, location, ratings, and relevant partner information to locate pickup points, estimate arrival times, match SUV, Sedan, Reserve, Intercity, or Driver drivers, navigate, and track progress. Optional functions include shared arrival times, split fares, accessibility preferences, and linked rewards.',
              'Prices and provider compensation: Use route, distance, time, selected vehicle category (SUV, Sedan, Reserve, Intercity, or Driver), and transaction records to calculate customer charges and amounts payable to drivers.',
              'Payments: Use account, transaction, payment verification, and relevant partner data to authorize charges, process refunds, and reconcile transactions. Wallet or electronic-money services require separate confirmation and applicable disclosures.',
              'Personalization: Use previous bookings, destinations, searches, and preferred vehicle type (SUV, Sedan, Reserve, Intercity, or Driver) to suggest relevant services or saved destinations, if implemented.',
              'Updates and receipts: Use contact and transaction details to provide booking confirmation, arrival alerts, status changes, and receipts.',
              'Service notices & operational maintenance: Communicate changes to terms, availability, or policies, and use activity logs to diagnose software failures and maintain availability.'
            ]
          },
          {
            title: '2. Safety, security and fraud',
            bullets: [
              'Identity and eligibility: Account details and verification results may confirm user eligibility, duplicate-account checks, age checks, and vehicle/driver safety compliance checks. Confirm each feature and avoid unnecessary biometric processing.',
              'Fraud prevention: Account, communications, device, identity, location, booking, and activity records help identify unauthorized access, payment abuse, or suspicious bookings, including guest bookings.',
              'Safer matching: If implemented, previous complaints, ratings, cancellations, and reported incidents may inform decisions to avoid repeating problematic pairings. Confirm fairness safeguards and review options.',
              'Live safety support & enforcing platform rules: Account, trip, location, and incident reports help authorized support staff respond during an active SUV, Sedan, Reserve, Intercity, or Driver ride and investigate violations of terms or community guidelines.'
            ]
          },
          {
            title: '3. Marketing and advertising',
            bullets: [
              'Personalized promotions: If offered and permitted, account, device, booking, location, and preference information may help select promotions or sponsored listings. Exclude guests and children where required.',
              'Contextual advertising: If advertising is offered, the current ride request, time, or general destination category may select relevant ads. Confirm whether precise location or sensitive information is excluded.',
              'Campaign measurement: Account, device, and activity information may measure campaign performance and ad interactions. Confirm partners, consent, and opt-out options.'
            ]
          },
          {
            title: '4–8. Additional purposes',
            bullets: [
              '4. User communications: Enable a driver and rider to clarify pickup details or ask about a lost item left in an SUV, Sedan, Reserve, Intercity, or Driver. Confirm phone-number masking and message retention.',
              '5. Customer support: Resolve complaints, investigate misconduct, review support quality, and invite research participants. Confirm whether AI-assisted support is used and what information it receives.',
              '6. Research and development: Analyze service, device, usage, and feedback data to improve reliability, accessibility, safety, and product design. Separate confirmation and safeguards apply to ML training.',
              '7. Non-promotional communications: Send service surveys or regulatory notices.',
              '8. Legal requirements and disputes: Maintain records needed for claims, insurance, operating licenses, regulatory compliance, and lawful requests from authorities.'
            ]
          }
        ]
      },
      {
        id: 'automated',
        heading: 'II.C. Automated processes',
        paragraphs: [],
        subsections: [
          {
            title: '1. Matching',
            paragraphs: [
              'When a booking is submitted for an SUV, Sedan, Reserve, Intercity, or Driver, a matching system may evaluate pickup and destination, driver availability and proximity, traffic, and historical service information. A request is sent to an eligible driver and confirmation delivered to both parties after acceptance. Confirm actual matching inputs, safety exclusions, and regional variations.'
            ]
          },
          {
            title: '2. Pricing',
            paragraphs: [
              'Automated fare calculations may consider vehicle category (SUV, Sedan, Reserve, Intercity, or Driver), location, estimated duration and distance, available providers, traffic, time, and demand. Tolls, fees, tips, promotions, and route changes may affect the final amount. If demand-based pricing exists, explain when it applies and show the price before booking.'
            ]
          },
          {
            title: '3. Fraud detection',
            paragraphs: [
              'Automated systems may compare current and historical account, device, transaction, location, and usage patterns to detect unusual activity. A risk result may trigger additional verification or temporary restrictions. Confirm human review and support channels for challenging an error.'
            ]
          }
        ]
      },
      {
        id: 'cookies',
        heading: 'II.D. Cookies and related technologies',
        paragraphs: [
          'Cookies, local storage, pixels, SDKs, and similar identifiers may be used on websites, apps, messages, and advertisements. Essential technologies maintain sessions, authenticate users, and remember settings (such as selected city or preferred ride type among SUV, Sedan, Reserve, Intercity, or Driver). Analytics measure traffic, crashes, and feature usage. Optional advertising technologies require confirmation of actual tools, durations, consent mechanism, and cookie notice link.'
        ]
      },
      {
        id: 'sharing',
        heading: 'II.E. Sharing and disclosure',
        paragraphs: [
          'Information may be disclosed to fulfill a ride request, operate a feature, comply with law, or protect users. The following recipients and fields are proposed and must be verified:'
        ],
        subsections: [
          {
            title: '1. Other users',
            bullets: [
              'Drivers: First name, rating, pickup and destination, accessibility preferences, and necessary contact or booking details for the assigned SUV, Sedan, Reserve, Intercity, or Driver driver.',
              'Shared rides and gifts: If supported, other passengers or gift recipients may receive limited identity and booking details necessary for the feature.',
              'Account administrators: A family, senior, teen, or enterprise account owner may receive authorized account and booking information for rides arranged or paid through that account.',
              'Public content: If reviews or public lists are offered, a chosen display name and published content may be visible to other users.'
            ]
          },
          {
            title: '2. Disclosures requested or authorized by you',
            bullets: [
              'Sharing features: A recipient chosen by you may receive trip status, estimated arrival, location, or fare-splitting details.',
              'Business integrations: A partner accessed through the platform may receive account, device, or transaction information necessary for an integrated service.',
              'Emergency responders: Where enabled or otherwise lawful, emergency services may receive name, telephone, location, route, and vehicle (SUV, Sedan, Reserve, Intercity, or Driver) or driver details necessary to respond.',
              'Insurance: An insurer handling an incident or claim may receive relevant account, communications, device, location, booking, usage, and evidence records.'
            ]
          },
          {
            title: '3. Service providers and business partners',
            bullets: [
              'Professional advisers (lawyers, accountants, auditors, consultants), advertising and measurement partners (if used), cloud hosting and customer support providers, mapping and navigation providers, identity and payment processors, research and social integrations, safety and AI vendors, fleet and vehicle partners (supporting SUV, Sedan, Reserve, Intercity, and Driver operations), and loyalty providers.'
            ]
          },
          {
            title: '4. Related companies & 5. Legal matters and business transactions',
            paragraphs: [
              'If Zepgo has affiliates or subsidiaries, they may process information for defined operational purposes under appropriate agreements. [Confirm legal entities, roles, and locations.]',
              'Relevant information may also be disclosed when legally required, to respond to valid government requests, address safety incidents, enforce agreements, resolve insurance or payment disputes, or evaluate a merger, acquisition, or restructuring subject to appropriate safeguards.'
            ]
          }
        ]
      },
      {
        id: 'retention',
        heading: 'II.F. Retention and deletion',
        paragraphs: [
          'Retention should be limited to the time necessary for the stated purpose, taking account of legal obligations, service requirements, safety, disputes, and backup schedules. The following schedule must be completed before publication; periods from reference templates are not assumed to apply.'
        ],
        table: {
          headers: ['Category', 'Retention criterion', 'Confirmed period'],
          rows: [
            ['Account', 'Active account and justified post-closure needs', '[confirm]'],
            ['Communications', 'Support and dispute resolution', '[confirm]'],
            ['Demographics', 'Eligibility or other disclosed purpose', '[confirm]'],
            ['Device', 'Security and operational requirements', '[confirm]'],
            ['Identity documents', 'Verification and legal obligations', '[confirm]'],
            ['Selfies / biometrics', 'Minimum necessary for verification', '[confirm]'],
            ['Location', 'Trip operations and justified claims', '[confirm]'],
            ['Trip / booking (SUV, Sedan, Reserve, Intercity, Driver)', 'Transaction, tax and insurance needs', '[confirm]'],
            ['Usage', 'Analytics and security needs', '[confirm]'],
            ['Advertising', 'Campaign purpose and consent', '[confirm]'],
            ['Recordings', 'Incident or support purpose', '[confirm]']
          ]
        },
        subsections: [
          {
            title: 'Account deletion',
            paragraphs: [
              'Users should be able to request closure through [confirmed channel / Account Deletion page]. Explain the verification process, deletion deadline, and backup expiry. Some information may need to remain for unresolved balances, claims, fraud prevention, serious safety violations, or statutory obligations. [Confirm actual deletion timeline and exceptions.]'
            ]
          }
        ]
      },
      {
        id: 'choice',
        heading: 'III. Choice and transparency',
        paragraphs: [],
        subsections: [
          {
            title: '1. Privacy settings',
            bullets: [
              'Location collection: Explain how to manage device location permissions and what changes when precise GPS is disabled.',
              'Live location sharing: Control whether real-time device position is shared with assigned SUV, Sedan, Reserve, Intercity, or Driver drivers.',
              'Gender information: Review and correct gender information and manage any optional matching preferences, if collected.',
              'Emergency sharing: Control sharing of contact, location, vehicle, route, and driver information with emergency responders, if supported.',
              'Notifications & third-party access: Manage promotional notices separately from essential trip alerts and revoke third-party permissions. [Confirm actual settings paths.]'
            ]
          },
          {
            title: '2. Device permissions & 3. Ratings',
            paragraphs: [
              'Mobile operating systems provide controls for location, camera, microphone, contacts, and notifications. Explain which permissions Zepgo requests and which features become unavailable when declined.',
              'If ratings are supported across SUV, Sedan, Reserve, Intercity, and Driver rides, disclose the rating scale, calculation, visibility to drivers, anonymity, and dispute process. [Confirm actual rating system.]'
            ]
          },
          {
            title: '4. Marketing and advertising choices',
            paragraphs: [
              'Explain how to unsubscribe from promotional messages, disable use of booking or search history for personalized ads (if offered), distinguish contextual ads, and manage browser or consent-manager cookie preferences.'
            ]
          },
          {
            title: '5. User data requests',
            bullets: [
              'Access and portability: Confirm how users access profile, trip history (SUV, Sedan, Reserve, Intercity, Driver), ratings, and downloadable archives.',
              'Correction: Update name, telephone, email, profile image, and payment method or request correction of inaccurate records.',
              'Deletion: Submit account or data deletion requests subject to identity verification and statutory exceptions.',
              'Objection and restriction: Object to or restrict processing where applicable, and withdraw consent for consent-based processing.',
              'Complaints: Contact [privacy or grievance channel] and, where applicable, the relevant data protection authority. Confirm response deadlines and escalation procedures.'
            ]
          }
        ]
      },
      {
        id: 'legal-info',
        heading: 'IV. Legal information',
        paragraphs: [],
        subsections: [
          {
            title: 'A. Responsible entity and privacy contact',
            paragraphs: [
              'The entity responsible for processing is [registered legal name], located at [registered address]. Contact [privacy email], [request form], or [grievance officer / data protection officer details]. If multiple entities determine processing purposes, disclose their respective responsibilities and contact routes. Do not publish another company’s addresses or officer details.'
            ]
          },
          {
            title: 'B. Legal grounds for processing',
            paragraphs: [
              'The legal ground for each activity depends on applicable law and must be mapped to Zepgo’s actual activities. For India, confirm the applicable Digital Personal Data Protection Act (DPDP Act) requirements and commencement dates, including consent and specified legitimate uses; do not assume a general GDPR-style legitimate-interest ground applies.'
            ],
            bullets: [
              'Service or contractual necessity: Supporting registration, SUV/Sedan/Reserve/Intercity/Driver matching, fare calculation, payment, customer support, and maintenance.',
              'Consent: Voluntary, informed consent for optional cookies, personalized third-party ads, or sensitive data where required.',
              'Legitimate interests (only where recognized by applicable law): Fraud prevention, security, safety support, research, and verification after balancing user rights.',
              'Legal obligation: Meeting statutory, regulatory, tax, or lawful procedural requirements.'
            ]
          },
          {
            title: 'C. International transfers',
            bullets: [
              'Processing locations: Confirm where servers, backups, support staff, and vendors are located.',
              'Safeguards: Confirm encryption during transmission and storage, access restrictions, staff training, and vendor controls without promising unimplemented safeguards.',
              'Transfer mechanisms: Identify lawful transfer grounds and confirm Indian transfer restrictions and any sector localization rules.',
              'Certification and dispute resolution: [No certification has been verified; omit any framework claim unless documented.]'
            ]
          },
          {
            title: 'D. Updates to this notice',
            paragraphs: [
              'The notice should carry an effective date and be revised when processing practices or legal requirements change. Material changes should be communicated through appropriate channels before implementation where required.'
            ]
          }
        ]
      },
      {
        id: 'publication-checklist',
        heading: 'Internal publication checklist (Remove before launch)',
        paragraphs: [
          'Remove this internal section from the public website after legal and operational review. This draft adapts structured privacy categories for Zepgo’s SUV, Sedan, Reserve, Intercity, and Driver services and does not copy external company names, subsidiaries, retention periods, or certifications.'
        ],
        bullets: [
          'Confirm legal entity, operating countries, active ride types (SUV, Sedan, Reserve, Intercity, Driver), and age eligibility.',
          'Verify every collection field, optional feature, automated decision, and data recipient.',
          'Complete retention periods in Section II.F, privacy settings paths, request links, and grievance contact details.',
          'Confirm advertising, AI, biometric, recording, and cross-border practices; remove unsupported statements.',
          'Obtain legal and operational approval before publishing.'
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
      'These draft terms govern access to the ZepGo website, ride estimation tools across SUV, Sedan, Reserve, Intercity, and Driver, driver partner interfaces, and business travel portals.',
    sections: [
      {
        id: 'platform-role',
        heading: '1. Platform Role & Active Ride Categories',
        paragraphs: [
          'ZepGo provides a technology platform connecting riders with independent drivers and fleet operators across five core ride services: ZepGo SUV, ZepGo Sedan, ZepGo Reserve, ZepGo Intercity, and ZepGo Driver.',
          'This current build is a prototype demonstration focused on SUV, Sedan, Reserve, Intercity, and Driver rides and does not offer live public commercial transport.'
        ]
      },
      {
        id: 'eligibility',
        heading: '2. Accounts & Eligibility',
        paragraphs: ['To use ZepGo services in production, riders and drivers must maintain accurate account information:'],
        bullets: [
          'Users must be at least 18 years old to create an independent rider or driver account.',
          'Accounts may not be shared, resold, or used for unlawful transport.',
          'Drivers operating SUV, Sedan, Reserve, Intercity, or Driver vehicles must hold valid permits, vehicle fitness, and active insurance required by local RTO rules.'
        ]
      },
      {
        id: 'fares',
        heading: '3. Fare Estimates & Payments',
        paragraphs: [
          'Upfront fares shown on the Ride homepage reflect estimated distance, duration, vehicle class (SUV, Sedan, Reserve, Intercity, or Driver), and applicable tolls or wait fees.',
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
      'Clear draft rules explaining when riders can cancel SUV, Sedan, Reserve, Intercity, or Driver trips for free, when a cancellation fee applies, and how refunds are processed.',
    sections: [
      {
        id: 'ondemand-cancel',
        heading: '1. City & Intercity Rides (SUV, Sedan, Reserve, Intercity, Driver)',
        paragraphs: ['Cancellation windows depend on whether you book on demand or schedule with Reserve:'],
        bullets: [
          'On-demand Sedan & SUV rides: Free cancellation within 3 minutes of driver acceptance.',
          'ZepGo Reserve: Free cancellation up to 60 minutes before scheduled pickup, with 15 minutes of wait grace included.',
          'Intercity & Driver bookings: Free cancellation up to 60 minutes prior; late cancellations may incur a dispatch fee.',
          'If the driver cancels or fails to arrive within the estimated window, no fee is charged to the rider.'
        ]
      },
      {
        id: 'refunds',
        heading: '2. Refunds & Duplicate Charges',
        paragraphs: [
          'In the prototype, payment flows run in sandbox/mock mode and do not settle real funds.',
          'In production, eligible refunds for UPI, cards, or wallets are initiated within 24 hours of ticket approval and typically reflect in the source account within 5–7 business days depending on the issuing bank.'
        ]
      },
      {
        id: 'disputes',
        heading: '3. Fare Review & Support',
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
      'Our shared standards to keep every ZepGo SUV, Sedan, Reserve, Intercity, and Driver ride respectful, safe, and reliable for riders, drivers, and fleet partners.',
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
          'Seatbelts must be worn in Sedan, SUV, Reserve, and Intercity rides where fitted.',
          'Do not exceed rated passenger capacity (up to 4 on Sedan, up to 6 on SUV).',
          'No impaired driving, speeding, reckless overtaking, or distracted mobile usage while driving.',
          'Verify the 4-digit trip-start PIN and vehicle plate before beginning every trip.'
        ]
      },
      {
        id: 'vehicle-care',
        heading: '3. Clean Vehicles & Honest Ratings',
        paragraphs: [
          'Drivers should maintain clean cabins and accurate vehicle documents. Riders should avoid damaging seats or spilling food/drinks.',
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
