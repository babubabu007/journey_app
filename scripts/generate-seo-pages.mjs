import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://www.journeycarrentals.in';
const LAST_MOD = '2026-12-30';
const DIST_DIR = path.resolve('dist');
const PUBLIC_DIR = path.resolve('public');

const TARIFFS = [
  { cls: 'Hatchback', models: 'Suzuki Wagon R, Tata Xpres, Hyundai i10', seats: '4+1', oneWay: '₹14/km', roundTrip: '₹12/km', bata: '₹400/day' },
  { cls: 'Sedan', models: 'Suzuki Dzire, Toyota Etios, Honda Amaze, Hyundai Aura', seats: '4+1', oneWay: '₹15/km', roundTrip: '₹13/km', bata: '₹450/day' },
  { cls: 'SUV', models: 'Suzuki Ertiga, Kia Carens, Toyota Innova, Mahindra Marazzo', seats: '6-7+1', oneWay: '₹20/km', roundTrip: '₹18/km', bata: '₹500/day' },
  { cls: 'Premium Innova Crysta', models: 'Toyota Innova Crysta & Innova Hycross', seats: '7+1', oneWay: '₹25/km', roundTrip: '₹22/km', bata: '₹550/day' },
  { cls: 'Tempo Traveller', models: '12 / 14 / 18 Seater (A/C or Non-A/C)', seats: '12-18', oneWay: 'Round-Trip / Local', roundTrip: '₹24–₹28/km', bata: '₹999/day' },
  { cls: 'Force Urbania A/C', models: '12 / 14 / 16 Seater Luxury Van', seats: '12-16', oneWay: 'Round-Trip / Local', roundTrip: '₹36–₹38/km', bata: '₹999/day' },
];

const PAGES = [
  {
    slug: 'car-booking-tamil-nadu',
    priority: '0.95',
    title: 'Car Booking Online Tamil Nadu | Outstation Cabs & Drop Taxi – Journey Car Rentals',
    navLabel: 'Tamil Nadu Cabs',
    description:
      'Online car booking across Tamil Nadu with 0% surge pricing. Book one-way drop taxi from ₹14/km, round-trip outstation cabs from ₹12/km, airport transfers, Innova Crysta & Tempo Traveller in Chennai, Coimbatore, Madurai, Trichy, Salem & Ooty.',
    eyebrow: 'Tamil Nadu • 24/7 Chauffeur Cabs',
    h1: 'Car Booking Online in Tamil Nadu',
    lead:
      'Book verified A/C cars across all 38 districts of Tamil Nadu with instant fare calculation, 0% surge pricing, and doorstep pickup. Choose one-way drop taxi, round-trip outstation cabs, airport transfers, or hourly rentals.',
    highlights: [
      'One-way drop taxi across Tamil Nadu from ₹14/km (130 km min)',
      'Round-trip outstation cabs starting at ₹12/km (250 km/day)',
      'Zero surge pricing during rain, weekends, and festival peak hours',
      'Senior hill-station chauffeurs for Ooty, Kodaikanal, Yercaud & Coonoor',
    ],
    routes: [
      { from: 'Chennai Central / Guindy, TN', to: 'Puducherry (White Town), PY', km: '148 km', note: 'East Coast Road (ECR)' },
      { from: 'Coimbatore Junction, TN', to: 'Ooty (Udhagamandalam), TN', km: '86 km', note: 'Via Mettupalayam & Coonoor' },
      { from: 'Madurai Meenakshi / City, TN', to: 'Kodaikanal Lake, TN', km: '116 km', note: 'Via Batlagundu Ghat' },
      { from: 'Chennai Central / Guindy, TN', to: 'Tirupati Balaji / Tirumala, AP', km: '135 km', note: 'NH 716 Direct Corridor' },
      { from: 'Madurai Meenakshi / City, TN', to: 'Rameswaram Temple Hub, TN', km: '174 km', note: 'NH 87 Pamban Route' },
      { from: 'Tiruchirappalli (Trichy) Airport, TN', to: 'Thanjavur, Tamil Nadu', km: '58 km', note: 'Delta Temple Corridor' },
    ],
    cities: [
      'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli (Trichy)', 'Salem', 'Tirunelveli',
      'Erode', 'Tiruppur', 'Vellore', 'Thanjavur', 'Ooty', 'Kodaikanal',
      'Rameswaram', 'Kanyakumari', 'Kumbakonam', 'Hosur', 'Dindigul', 'Nagercoil',
    ],
    body: [
      'Whether you need a quick Chennai airport pickup, a family pilgrimage taxi from Madurai to Rameswaram, a hill-station drive from Coimbatore to Ooty, or an interstate cab into Kerala, Karnataka, Andhra Pradesh, or Puducherry, Journey Car Rentals offers transparent per-kilometer pricing with no hidden app markups.',
      'All vehicles are commercially registered, air-conditioned, GPS-monitored, and driven by background-verified chauffeurs fluent in Tamil and English (plus Hindi, Malayalam, Kannada, and Telugu on request).',
    ],
    faqs: [
      {
        q: 'How do I book a car online in Tamil Nadu with Journey Car Rentals?',
        a: 'Open our live fare calculator, enter your pickup and drop locations across Tamil Nadu, compare Hatchbacks, Sedans, SUVs, Innova Crysta, or Tempo Travellers, and confirm instantly via WhatsApp or call +91 95666 67165.',
      },
      {
        q: 'What is the per-km rate for online car booking in Tamil Nadu?',
        a: 'Round-trip outstation tariffs start at ₹12/km for Hatchback, ₹13/km for Sedan, ₹18/km for SUV, and ₹22/km for Premium Innova Crysta. One-way drop taxis start at ₹14/km (Hatchback) and ₹15/km (Sedan).',
      },
      {
        q: 'Do you cover interstate trips from Tamil Nadu?',
        a: 'Yes. We serve Tamil Nadu, Kerala, Karnataka, Andhra Pradesh, and Puducherry with proper interstate border permits computed transparently before confirmation.',
      },
    ],
  },
  {
    slug: 'drop-taxi-tamil-nadu',
    priority: '0.9',
    title: 'One-Way Drop Taxi Tamil Nadu from ₹14/km | Journey Car Rentals',
    navLabel: 'Drop Taxi TN',
    description:
      'Pay only for one-way distance with Journey Car Rentals drop taxi across Tamil Nadu, Puducherry, Bengaluru, Tirupati & Kochi. Sedan ₹15/km, Hatchback ₹14/km, SUV ₹20/km, 0% surge.',
    eyebrow: 'One-Way Outstation • Pay Only Single Side',
    h1: 'One-Way Drop Taxi in Tamil Nadu',
    lead:
      'Skip paying return fare for empty seats. Our one-way drop taxi covers every major city pair in Tamil Nadu, Puducherry, Bengaluru, Tirupati, and border hubs at flat per-km rates starting from ₹14/km.',
    highlights: [
      'Hatchback ₹14/km • Sedan ₹15/km • SUV ₹20/km • Innova Crysta ₹25/km',
      'Minimum billing of 130 km per one-way drop trip',
      'Doorstep pickup & drop anywhere inside city limits',
      'No return fare, no hidden surge charges, instant WhatsApp confirmation',
    ],
    routes: [
      { from: 'Chennai Central / Guindy, TN', to: 'Vellore, Tamil Nadu', km: '138 km', note: 'NH 48 Highway' },
      { from: 'Chennai International Airport (MAA)', to: 'Puducherry (White Town), PY', km: '148 km', note: 'ECR Scenic Route' },
      { from: 'Coimbatore Junction, TN', to: 'Ooty (Udhagamandalam), TN', km: '86 km', note: 'Hill-Station Drop' },
      { from: 'Salem Junction, TN', to: 'Coimbatore Junction, TN', km: '170 km', note: 'NH 544 Express' },
      { from: 'Madurai Meenakshi / City, TN', to: 'Tiruchirappalli (Trichy) Airport, TN', km: '132 km', note: 'NH 38 Direct' },
      { from: 'Chennai Central / Guindy, TN', to: 'Tirupati Balaji / Tirumala, AP', km: '135 km', note: 'Pilgrimage Drop' },
    ],
    cities: ['Chennai', 'Coimbatore', 'Madurai', 'Trichy', 'Salem', 'Erode', 'Tiruppur', 'Vellore', 'Thanjavur', 'Tirunelveli', 'Hosur', 'Puducherry'],
    body: [
      'Our one-way drop taxi model is built for solo business travellers, students, families relocating, and airport passengers who do not want to pay for an unused round trip. Tolls, parking, and applicable interstate permits are itemized clearly.',
    ],
    faqs: [
      {
        q: 'What is the minimum kilometer rule for a one-way drop taxi?',
        a: 'One-way outstation drop trips have a minimum billing distance of 130 km plus standard driver bata.',
      },
      {
        q: 'Are tolls and driver bata included in the per-km rate?',
        a: 'Per-km rates cover fuel and vehicle hire. Driver bata (₹400–₹550/day for cars), Fastag tolls, and interstate permits where applicable are shown separately in your live fare quote.',
      },
    ],
  },
  {
    slug: 'chennai-outstation-cabs',
    priority: '0.85',
    title: 'Chennai Outstation Cabs & Airport Taxi (MAA) | Journey Car Rentals',
    navLabel: 'Chennai Cabs',
    description:
      'Book Chennai outstation cabs & Chennai Airport (MAA) taxi to Pondicherry, Tirupati, Vellore, Mahabalipuram, Trichy & Madurai. Verified chauffeurs, 0% surge, starting ₹12/km round-trip.',
    eyebrow: 'Chennai & MAA Airport Dispatch',
    h1: 'Chennai Outstation Cabs & Airport Taxi',
    lead:
      '24/7 pickups across Chennai Central, Guindy, Tambaram, Adyar, OMR, Velachery, Anna Nagar, and Chennai International Airport (MAA). Fixed fares for Pondicherry, Tirupati, Vellore, Bengaluru, and Madurai.',
    highlights: [
      'On-time Chennai Airport (MAA) pickups with flight-delay buffer',
      'Direct ECR cabs to Mahabalipuram & Puducherry (White Town)',
      'Popular pilgrimage cabs to Tirupati Balaji, Kanchipuram & Tiruvannamalai',
      'Sedans, SUVs, Innova Crysta & Force Urbania available 24/7',
    ],
    routes: [
      { from: 'Chennai International Airport (MAA)', to: 'Puducherry (White Town), PY', km: '148 km', note: 'ECR Direct' },
      { from: 'Chennai Central / Guindy, TN', to: 'Tirupati Balaji / Tirumala, AP', km: '135 km', note: 'NH 716' },
      { from: 'Chennai Central / Guindy, TN', to: 'Vellore, Tamil Nadu', km: '138 km', note: 'Golden Temple / CMC' },
      { from: 'Chennai Central / Guindy, TN', to: 'Mahabalipuram, Tamil Nadu', km: '58 km', note: 'Coastal Heritage' },
      { from: 'Chennai Central / Guindy, TN', to: 'Madurai Meenakshi / City, TN', km: '460 km', note: 'NH 38 Overnight' },
      { from: 'Chennai Central / Guindy, TN', to: 'Bengaluru (MG Road / Koramangala), KA', km: '348 km', note: 'Interstate Express' },
    ],
    cities: ['Chennai Central', 'Chennai Airport (MAA)', 'Guindy', 'Tambaram', 'OMR / Sholinganallur', 'Velachery', 'Anna Nagar', 'Kanchipuram', 'Chengalpattu', 'Mahabalipuram'],
    body: [
      'Avoid peak-hour airport surge pricing and last-minute cancellations. Our Chennai dispatch team assigns dedicated chauffeurs 4 hours before your pickup time with direct WhatsApp contact.',
    ],
    faqs: [
      {
        q: 'Do you charge surge pricing for early morning Chennai Airport (MAA) pickups?',
        a: 'Never. Journey Car Rentals guarantees 0% surge pricing 24 hours a day including late-night and early-morning airport transfers.',
      },
      {
        q: 'How much is a cab from Chennai to Pondicherry?',
        a: 'Chennai to Puducherry (approx. 148 km) starts at fixed one-way rates based on vehicle class (Hatchback ₹14/km, Sedan ₹15/km, SUV ₹20/km, plus driver bata, toll, and PY permit).',
      },
    ],
  },
  {
    slug: 'coimbatore-outstation-cabs',
    priority: '0.85',
    title: 'Coimbatore Outstation Cabs & Ooty Drop Taxi (CJB) | Journey Car Rentals',
    navLabel: 'Coimbatore Cabs',
    description:
      'Reliable Coimbatore outstation cabs & CJB Airport taxi to Ooty, Coonoor, Munnar, Isha Yoga, Palani, Valparai & Kodaikanal. Experienced ghat-road drivers, 0% surge.',
    eyebrow: 'Coimbatore • Nilgiris & Western Ghats',
    h1: 'Coimbatore Outstation Cabs & Ooty Taxi',
    lead:
      'Instant bookings from Coimbatore Junction, Gandhipuram, Peelamedu, and Coimbatore International Airport (CJB) to Ooty, Coonoor, Kotagiri, Munnar, Valparai, Palani, Isha Yoga Center, and Kerala.',
    highlights: [
      'Ghat-road certified chauffeurs for Ooty 36 hairpin bends & Valparai',
      'Coimbatore Airport (CJB) pickups with zero waiting surge',
      'Fast intercity cabs to Tiruppur, Erode, Salem, Kochi & Mysuru',
      'Ertiga, Innova Crysta & Tempo Traveller for Nilgiris family tours',
    ],
    routes: [
      { from: 'Coimbatore Junction, TN', to: 'Ooty (Udhagamandalam), TN', km: '86 km', note: 'Via Mettupalayam' },
      { from: 'Coimbatore International Airport (CJB)', to: 'Coonoor, Nilgiris, TN', km: '70 km', note: 'Tea Estate Climb' },
      { from: 'Coimbatore Junction, TN', to: 'Munnar Hill Station, Kerala', km: '160 km', note: 'TN → KL Ghat' },
      { from: 'Coimbatore Junction, TN', to: 'Kodaikanal Lake, TN', km: '172 km', note: 'Princess of Hills' },
      { from: 'Coimbatore Junction, TN', to: 'Cochin International Airport (COK)', km: '165 km', note: 'NH 544 Express' },
      { from: 'Coimbatore Junction, TN', to: 'Salem Junction, TN', km: '170 km', note: 'NH 544' },
    ],
    cities: ['Coimbatore Junction', 'Coimbatore Airport (CJB)', 'Mettupalayam', 'Ooty', 'Coonoor', 'Tiruppur', 'Erode', 'Pollachi', 'Valparai', 'Palani'],
    body: [
      'Navigating the steep Nilgiris and Anamalai hills requires experienced chauffeurs and well-maintained vehicles. Every hill-station trip from Coimbatore is dispatched with senior drivers familiar with hairpin turns and tourist sightseeing points.',
    ],
    faqs: [
      {
        q: 'Are your Coimbatore to Ooty drivers experienced on hairpin bends?',
        a: 'Yes. All Nilgiris, Coonoor, Valparai, and Munnar trips are assigned exclusively to senior chauffeurs certified on ghat roads.',
      },
      {
        q: 'Can I book a Coimbatore Airport (CJB) to Ooty cab online?',
        a: 'Yes. Use our calculator to select CJB Airport as pickup and Ooty as drop for an instant live fare estimate.',
      },
    ],
  },
  {
    slug: 'madurai-outstation-cabs',
    priority: '0.85',
    title: 'Madurai Outstation Cabs, Kodaikanal & Rameswaram Taxi | Journey Car Rentals',
    navLabel: 'Madurai Cabs',
    description:
      'Book Madurai outstation cabs & Madurai Airport (IXM) taxi to Kodaikanal, Rameswaram, Kanyakumari, Munnar, Trichy & Tirunelveli. Fixed per-km fares, 24/7 dispatch.',
    eyebrow: 'Madurai • Temple Circuits & Kodaikanal',
    h1: 'Madurai Outstation Cabs, Kodaikanal & Rameswaram Taxi',
    lead:
      'Trusted cab service from Madurai Meenakshi Temple, Madurai Junction, and Madurai International Airport (IXM) to Kodaikanal, Rameswaram, Dhanushkodi, Kanyakumari, Tiruchendur, and Munnar.',
    highlights: [
      'Dedicated temple tour packages: Madurai – Rameswaram – Kanyakumari',
      'Hill-station cabs to Kodaikanal Lake & Munnar Tea Estates',
      'Tempo Traveller (12/14/18 seater) & Innova Crysta for group pilgrimages',
      'Direct airport drop & pickup from Madurai Airport (IXM)',
    ],
    routes: [
      { from: 'Madurai Meenakshi / City, TN', to: 'Kodaikanal Lake, TN', km: '116 km', note: 'Via Batlagundu Ghat' },
      { from: 'Madurai Meenakshi / City, TN', to: 'Rameswaram Temple Hub, TN', km: '174 km', note: 'Pamban Bridge Route' },
      { from: 'Madurai Meenakshi / City, TN', to: 'Kanyakumari, Tamil Nadu', km: '245 km', note: 'NH 44 South' },
      { from: 'Madurai Meenakshi / City, TN', to: 'Munnar Hill Station, Kerala', km: '155 km', note: 'Via Theni & Bodi' },
      { from: 'Madurai International Airport (IXM), TN', to: 'Tiruchirappalli (Trichy) Airport, TN', km: '132 km', note: 'NH 38' },
      { from: 'Madurai Meenakshi / City, TN', to: 'Tirunelveli, Tamil Nadu', km: '160 km', note: 'NH 44' },
    ],
    cities: ['Madurai City', 'Madurai Airport (IXM)', 'Kodaikanal', 'Rameswaram', 'Kanyakumari', 'Dindigul', 'Theni', 'Virudhunagar', 'Sivakasi', 'Tirunelveli'],
    body: [
      'Planning a multi-day South Tamil Nadu temple tour or a relaxing weekend in Kodaikanal? Book comfortable Sedans, Ertiga SUVs, Innova Crysta, or spacious Force Urbania / Tempo Travellers with transparent daily bata and zero hidden charges.',
    ],
    faqs: [
      {
        q: 'Do you offer multi-day Madurai – Rameswaram – Kanyakumari cab packages?',
        a: 'Yes. Select Round-Trip in our booking widget for transparent per-km rates (250 km/day for cars, 300 km/day for Force Urbania & Tempo Traveller) plus clear daily driver bata.',
      },
    ],
  },
  {
    slug: 'bangalore-to-tamil-nadu-cabs',
    priority: '0.8',
    title: 'Bengaluru to Tamil Nadu Outstation Cabs & BLR Airport Taxi | Journey Car Rentals',
    navLabel: 'BLR → TN Cabs',
    description:
      'Interstate outstation cabs from Bengaluru & Kempegowda Airport (BLR) to Hosur, Vellore, Chennai, Salem, Coimbatore, Ooty, Tiruvannamalai & Mysuru. Transparent permits & 0% surge.',
    eyebrow: 'Karnataka ↔ Tamil Nadu Interstate Cabs',
    h1: 'Bengaluru to Tamil Nadu Outstation Cabs',
    lead:
      'Seamless interstate rides from Kempegowda International Airport (BLR), MG Road, Koramangala, Whitefield, and Electronic City to Hosur, Krishnagiri, Vellore, Tiruvannamalai, Chennai, Salem, Ooty, and Coimbatore.',
    highlights: [
      'Clear interstate permit calculation — no surprise border charges',
      'Direct pickups from BLR Airport Terminals 1 & 2',
      'Fast trips to Hosur, Krishnagiri, Dharmapuri, Vellore & Chennai',
      'Popular weekend cabs to Mysuru, Coorg & Ooty',
    ],
    routes: [
      { from: 'Kempegowda International Airport (BLR)', to: 'Mysuru Palace / City Centre, KA', km: '185 km', note: 'Expressway' },
      { from: 'Bengaluru (MG Road / Koramangala), KA', to: 'Hosur, Tamil Nadu', km: '40 km', note: 'NH 44 Border' },
      { from: 'Bengaluru (MG Road / Koramangala), KA', to: 'Vellore, Tamil Nadu', km: '215 km', note: 'NH 48' },
      { from: 'Bengaluru (MG Road / Koramangala), KA', to: 'Chennai Central / Guindy, TN', km: '348 km', note: 'KA → TN Express' },
      { from: 'Bengaluru (MG Road / Koramangala), KA', to: 'Ooty (Udhagamandalam), TN', km: '275 km', note: 'Via Mysuru & Bandipur' },
      { from: 'Bengaluru (MG Road / Koramangala), KA', to: 'Coimbatore Junction, TN', km: '365 km', note: 'Via Salem NH 544' },
    ],
    cities: ['Bengaluru', 'BLR Airport', 'Electronic City', 'Whitefield', 'Hosur', 'Krishnagiri', 'Dharmapuri', 'Vellore', 'Salem', 'Mysuru'],
    body: [
      'Crossing between Karnataka and Tamil Nadu is hassle-free with Journey Car Rentals. Interstate border permits are accurately detected based on your pickup and drop states before you confirm.',
    ],
    faqs: [
      {
        q: 'How are state permits calculated for Bengaluru to Tamil Nadu cabs?',
        a: 'Our live fare calculator detects the pickup and destination states and clearly displays applicable interstate border permits only when your trip crosses into another state.',
      },
    ],
  },
  {
    slug: 'innova-crysta-rental-tamil-nadu',
    priority: '0.85',
    title: 'Innova Crysta & Hycross Rental Tamil Nadu | ₹22/km – Journey Car Rentals',
    navLabel: 'Innova Crysta',
    description:
      'Rent Toyota Innova Crysta & Innova Hycross A/C with chauffeur across Tamil Nadu & South India. Round-trip ₹22/km, one-way ₹25/km, local hourly packages from ₹2,000.',
    eyebrow: 'Premium 7-Seater Chauffeur Fleet',
    h1: 'Innova Crysta & Hycross Rental in Tamil Nadu',
    lead:
      'Travel in flagship comfort with plush captain seats, generous luggage space, dual-zone climate control, and senior chauffeurs. Ideal for corporate travel, VIP airport pickups, family holidays, and weddings across South India.',
    highlights: [
      'Round-trip ₹22/km • One-way ₹25/km • Driver bata ₹550/day',
      'Local hourly packages: 4 hr / 40 km ₹2,000 • 8 hr / 80 km ₹4,000 • 12 hr / 120 km ₹6,000',
      'Toyota Innova Crysta & flagship Innova Hycross available',
      'Active South India permits covering TN, KL, KA, AP & PY',
    ],
    routes: [
      { from: 'Coimbatore Junction, TN', to: 'Ooty (Udhagamandalam), TN', km: '86 km', note: 'Premium Hill Ride' },
      { from: 'Chennai International Airport (MAA)', to: 'Puducherry (White Town), PY', km: '148 km', note: 'Executive ECR' },
      { from: 'Cochin International Airport (COK)', to: 'Munnar Hill Station, Kerala', km: '110 km', note: 'Luxury Ghat Tour' },
      { from: 'Madurai Meenakshi / City, TN', to: 'Kodaikanal Lake, TN', km: '116 km', note: 'Family Comfort' },
    ],
    cities: ['Chennai', 'Coimbatore', 'Madurai', 'Trichy', 'Salem', 'Ooty', 'Kodaikanal', 'Bengaluru', 'Kochi', 'Tirupati'],
    body: [
      'For long highway journeys or steep Western Ghats ascents, nothing matches the ride stability and rear-seat space of a chauffeur-driven Toyota Innova Crysta or Innova Hycross.',
    ],
    faqs: [
      {
        q: 'What is the Innova Crysta per-km rate in Tamil Nadu?',
        a: 'Toyota Innova Crysta and Innova Hycross are billed at ₹22/km for round trips (250 km/day min) and ₹25/km for one-way drops (130 km min), plus ₹550/day driver bata.',
      },
    ],
  },
  {
    slug: 'tempo-traveller-urbania-tamil-nadu',
    priority: '0.85',
    title: 'Force Urbania & Tempo Traveller Rental Tamil Nadu (12–18 Seater) | Journey Car Rentals',
    navLabel: 'Urbania / TT',
    description:
      'Hire Force Urbania A/C (12/14/16 seater) & Tempo Traveller (12/14/18 seater A/C or Non-A/C) in Tamil Nadu & South India. Round-trip from ₹24/km, local packages from ₹3,250.',
    eyebrow: 'Group Tours, Weddings & Corporate Offsites',
    h1: 'Force Urbania & Tempo Traveller Rental in Tamil Nadu',
    lead:
      'Spacious pushback recliner coaches with individual AC louvers and dedicated luggage bays for family tours, temple circuits, weddings, college excursions, and corporate retreats across TN, KL, KA, AP & PY.',
    highlights: [
      'Tempo Traveller 12/14 Seater: ₹24/km • 18 Seater: ₹28/km (Non-A/C ₹1/km less)',
      'Force Urbania A/C: 12 Seater ₹36/km • 14 Seater ₹37/km • 16 Seater ₹38/km',
      'Local 5 hr/50 km from ₹3,250 (TT) • ₹4,500 (Urbania)',
      'Driver bata ₹999/day • Round-trip minimum 300 km/day',
    ],
    routes: [
      { from: 'Chennai Central / Guindy, TN', to: 'Tirupati Balaji / Tirumala, AP', km: '135 km', note: 'Group Pilgrimage' },
      { from: 'Coimbatore Junction, TN', to: 'Ooty (Udhagamandalam), TN', km: '86 km', note: 'Team / Family Outing' },
      { from: 'Madurai Meenakshi / City, TN', to: 'Rameswaram Temple Hub, TN', km: '174 km', note: 'Temple Circuit' },
      { from: 'Cochin International Airport (COK)', to: 'Munnar Hill Station, Kerala', km: '110 km', note: 'Hill Group Tour' },
    ],
    cities: ['Chennai', 'Coimbatore', 'Madurai', 'Trichy', 'Salem', 'Erode', 'Tiruppur', 'Vellore', 'Bengaluru', 'Kochi'],
    body: [
      'Force Urbania and Tempo Traveller vehicles are available for Round-Trip outstation journeys and Local Hourly packages across Tamil Nadu and neighboring South Indian states.',
    ],
    faqs: [
      {
        q: 'Are Force Urbania and Tempo Traveller available for one-way drop trips?',
        a: 'Force Urbania (12/14/16 seater) and Tempo Traveller (12/14/18 seater) are offered for Round-Trip outstation journeys (300 km/day min) and Local Hourly packages (5 hr/50 km or 10 hr/100 km).',
      },
      {
        q: 'Is Non-A/C available for Tempo Traveller?',
        a: 'Yes, Tempo Traveller 12, 14, and 18 seater models offer a Non-A/C option at ₹1/km lower than the A/C tariff.',
      },
    ],
  },
];

function esc(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderPage(page) {
  const canonical = `${SITE_URL}/${page.slug}`;
  const siblingLinks = PAGES.filter((p) => p.slug !== page.slug)
    .map(
      (p) =>
        `<a class="chip-link" href="/${p.slug}">${esc(p.navLabel)} →</a>`
    )
    .join('\n          ');

  const routeCards = page.routes
    .map((r) => {
      const qs = new URLSearchParams({
        pickup: r.from,
        drop: r.to,
        trip: 'oneway',
      }).toString();
      return `<a class="route-card" href="/?${esc(qs)}">
          <div class="route-meta"><span>${esc(r.note)}</span><span>${esc(r.km)}</span></div>
          <div class="route-title">${esc(r.from.split(',')[0])} → ${esc(r.to.split(',')[0])}</div>
          <div class="route-cta">Check Live Fare →</div>
        </a>`;
    })
    .join('\n        ');

  const tariffRows = TARIFFS.map(
    (t) => `<tr>
          <td><strong>${esc(t.cls)}</strong><div class="muted">${esc(t.models)}</div></td>
          <td>${esc(t.seats)}</td>
          <td>${esc(t.oneWay)}</td>
          <td class="gold-num">${esc(t.roundTrip)}</td>
          <td>${esc(t.bata)}</td>
        </tr>`
  ).join('\n        ');

  const STATE_BY_CITY = {
    Bengaluru: 'Karnataka',
    'BLR Airport': 'Karnataka',
    'Electronic City': 'Karnataka',
    Whitefield: 'Karnataka',
    Mysuru: 'Karnataka',
    Kochi: 'Kerala',
    Munnar: 'Kerala',
    Tirupati: 'Andhra Pradesh',
    Puducherry: 'Puducherry',
  };
  const cityPills = page.cities
    .map((c) => {
      const state = STATE_BY_CITY[c] || 'Tamil Nadu';
      const qs = new URLSearchParams({ pickup: `${c}, ${state}`, trip: 'oneway' }).toString();
      return `<a class="city-pill" href="/?${esc(qs)}">${esc(c)}</a>`;
    })
    .join('\n          ');

  const faqHtml = page.faqs
    .map(
      (f) => `<details class="faq-item" open>
          <summary>${esc(f.q)}</summary>
          <p>${esc(f.a)}</p>
        </details>`
    )
    .join('\n        ');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: page.h1, item: canonical },
        ],
      },
      {
        '@type': 'TaxiService',
        name: `Journey Car Rentals — ${page.h1}`,
        url: canonical,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/android-chrome-512x512.png`,
          width: 512,
          height: 512,
        },
        image: `${SITE_URL}/og-image-v2.jpg`,
        telephone: ['+91-95666-67165', '+91-88706-53525'],
        areaServed: page.cities.map((c) => ({ '@type': 'Place', name: c })),
        priceRange: '₹12/km - ₹38/km',
        address: {
          '@type': 'PostalAddress',
          addressRegion: 'TN',
          addressCountry: 'IN',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: page.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  return `<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${esc(page.title)}</title>
  <link rel="canonical" href="${canonical}" />
  <link rel="alternate" hreflang="en-IN" href="${canonical}" />
  <meta name="description" content="${esc(page.description)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <meta name="google-site-verification" content="8gdwOrvbfZ8KGmcI6ZmMVxudof0ZRAL19sTxrLEfVik" />
  <meta name="msvalidate.01" content="F7419AF4AF40AD77921A6F9EFFA19F5D" />
  <meta name="geo.region" content="IN-TN" />
  <meta name="geo.placename" content="Tamil Nadu, India" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Journey Car Rentals" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:title" content="${esc(page.title)}" />
  <meta property="og:description" content="${esc(page.description)}" />
  <meta property="og:image" content="${SITE_URL}/og-image-v2.jpg" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(page.title)}" />
  <meta name="twitter:description" content="${esc(page.description)}" />
  <meta name="twitter:image" content="${SITE_URL}/og-image-v2.jpg" />
  <link rel="shortcut icon" href="/favicon.ico" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
  <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png" />
  <link rel="icon" type="image/png" sizes="144x144" href="/favicon-144x144.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="/android-chrome-192x192.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <meta name="theme-color" content="#04115C" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Lato:wght@400;700;900&family=Urbanist:wght@600;700;800&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; font-family: 'Lato', system-ui, -apple-system, sans-serif; background: #FFFFFF; color: #0A0D1C; line-height: 1.6; }
    h1, h2, h3, .brand-font { font-family: 'Urbanist', system-ui, sans-serif; }
    a { color: inherit; text-decoration: none; }
    .topbar { background: #020A38; color: #ECE7DC; border-bottom: 1px solid rgba(199,214,245,.18); position: sticky; top: 0; z-index: 20; }
    .wrap { max-width: 1024px; margin: 0 auto; padding: 0 16px; }
    .topbar-inner { height: 60px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .logo img { height: 38px; width: auto; display: block; }
    .actions { display: flex; gap: 8px; align-items: center; }
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 9px 16px; border-radius: 999px; font-weight: 800; font-size: 13px; cursor: pointer; }
    .btn-gold { background: #F4B942; color: #020A38; }
    .btn-gold:hover { background: #E0A228; }
    .btn-wa { background: #128C4A; color: #fff; }
    .btn-outline { border: 1px solid rgba(199,214,245,.45); color: #ECE7DC; }
    .hero { background: linear-gradient(135deg, #020A38 0%, #04115C 60%, #1E40B8 100%); color: #fff; padding: 40px 0 44px; }
    .crumb { font-size: 12px; color: #C7D6F5; margin-bottom: 12px; }
    .crumb a { text-decoration: underline; }
    .eyebrow { display: inline-block; font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; background: #F4B942; color: #020A38; padding: 4px 12px; border-radius: 999px; margin-bottom: 12px; }
    .hero h1 { margin: 0 0 12px; font-size: clamp(26px, 4.5vw, 40px); line-height: 1.15; }
    .hero p { margin: 0 0 22px; max-width: 720px; color: #DCE6FB; font-size: 15px; }
    .hero-cta { display: flex; flex-wrap: wrap; gap: 10px; }
    .section { padding: 34px 0; border-bottom: 1px solid #E5DFD2; }
    .section-alt { background: #F8F9FC; }
    h2 { margin: 0 0 14px; font-size: 22px; color: #020A38; }
    .bullets { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
    .bullets li { background: #FEF7E6; border: 1px solid rgba(244,185,66,.55); border-radius: 12px; padding: 12px 14px; font-size: 14px; font-weight: 700; color: #020A38; }
    .route-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
    .route-card { display: flex; flex-direction: column; justify-content: space-between; gap: 8px; padding: 14px; border-radius: 14px; border: 1px solid #D8D1C4; background: #fff; }
    .route-card:hover { border-color: #F4B942; background: #FEF7E6; }
    .route-meta { display: flex; justify-content: space-between; gap: 8px; font-size: 11px; font-weight: 700; color: #04115C; }
    .route-title { font-family: 'Urbanist', sans-serif; font-weight: 800; font-size: 16px; color: #020A38; }
    .route-cta { font-size: 12px; font-weight: 800; color: #1E40B8; }
    .table-wrap { overflow-x: auto; border: 1px solid #D8D1C4; border-radius: 14px; background: #fff; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; min-width: 540px; }
    th { background: #DCE6FB; color: #04115C; text-align: left; padding: 11px 14px; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; }
    td { padding: 11px 14px; border-top: 1px solid #ECE7DC; }
    .muted { font-size: 11px; color: #3E4663; font-weight: 400; }
    .gold-num { color: #8F6507; font-weight: 900; }
    .cities { display: flex; flex-wrap: wrap; gap: 8px; }
    .city-pill { padding: 6px 12px; border-radius: 999px; border: 1px solid #D8D1C4; background: #fff; font-size: 12px; font-weight: 700; color: #020A38; }
    .city-pill:hover { border-color: #F4B942; background: #FEF7E6; }
    .faq-item { border-bottom: 1px solid #D8D1C4; padding: 12px 0; }
    .faq-item summary { font-weight: 800; cursor: pointer; color: #020A38; font-size: 14px; }
    .faq-item p { margin: 8px 0 0; color: #3E4663; font-size: 14px; }
    .links { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip-link { padding: 8px 14px; border-radius: 999px; border: 1px solid #C7D6F5; background: #EEF3FD; color: #04115C; font-size: 12px; font-weight: 800; }
    .chip-link:hover { border-color: #F4B942; background: #FEF7E6; color: #8F6507; }
    .footer { background: #020A38; color: #C7D6F5; padding: 28px 0; font-size: 13px; }
    .footer-inner { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px; }
    @media (max-width: 600px) { .hide-sm { display: none; } }
  </style>
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
  <header class="topbar">
    <div class="wrap topbar-inner">
      <a class="logo" href="/" aria-label="Journey Car Rentals Home"><img src="/brand-logo-v2.svg" alt="Journey Car Rentals" /></a>
      <div class="actions">
        <a class="btn btn-outline hide-sm" href="/fleet">Fleet</a>
        <a class="btn btn-wa hide-sm" href="https://wa.me/919566667165?text=${encodeURIComponent(`Hello Journey Car Rentals, I want to inquire about ${page.h1}.`)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a class="btn btn-gold" href="tel:+919566667165">95666 67165</a>
      </div>
    </div>
  </header>

  <main>
    <section class="hero">
      <div class="wrap">
        <div class="crumb"><a href="/">Home</a> › ${esc(page.h1)}</div>
        <span class="eyebrow">${esc(page.eyebrow)}</span>
        <h1>${esc(page.h1)}</h1>
        <p>${esc(page.lead)}</p>
        <div class="hero-cta">
          <a class="btn btn-gold" href="/">Calculate Live Fare &amp; Book →</a>
          <a class="btn btn-wa" href="https://wa.me/919566667165?text=${encodeURIComponent(`Hello Journey Car Rentals, I need a cab (${page.h1}).`)}" target="_blank" rel="noopener noreferrer">Book on WhatsApp</a>
          <a class="btn btn-outline" href="/fleet">Browse All 15 Vehicles</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <h2>Why Book With Journey Car Rentals</h2>
        <ul class="bullets">
          ${page.highlights.map((h) => `<li>${esc(h)}</li>`).join('\n          ')}
        </ul>
        ${page.body.map((p) => `<p style="margin:16px 0 0;color:#3E4663;font-size:15px;">${esc(p)}</p>`).join('\n        ')}
      </div>
    </section>

    <section class="section section-alt">
      <div class="wrap">
        <h2>Popular Cab Routes</h2>
        <div class="route-grid">
          ${routeCards}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <h2>Transparent Per-Km Tariff Schedule</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Vehicle Class</th><th>Seats</th><th>One-Way</th><th>Round-Trip</th><th>Driver Bata</th></tr>
            </thead>
            <tbody>
              ${tariffRows}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="wrap">
        <h2>Cities &amp; Pickup Hubs Covered</h2>
        <div class="cities">
          ${cityPills}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <h2>Frequently Asked Questions</h2>
        ${faqHtml}
      </div>
    </section>

    <section class="section section-alt">
      <div class="wrap">
        <h2>More South India Cab Services</h2>
        <div class="links">
          <a class="chip-link" href="/">Live Fare Calculator →</a>
          <a class="chip-link" href="/fleet">Full Fleet →</a>
          ${siblingLinks}
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="wrap footer-inner">
      <div><strong style="color:#ECE7DC;">JOURNEY CAR RENTALS</strong> • TN · KL · KA · AP · PY</div>
      <div>
        <a href="tel:+919566667165" style="margin-right:16px;">+91 95666 67165</a>
        <a href="tel:+918870653525">+91 88706 53525</a>
      </div>
    </div>
  </footer>
</body>
</html>
`;
}

function renderSitemap() {
  const urls = [
    { loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${SITE_URL}/fleet`, priority: '0.9', changefreq: 'weekly' },
    ...PAGES.map((p) => ({
      loc: `${SITE_URL}/${p.slug}`,
      priority: p.priority,
      changefreq: 'weekly',
    })),
  ];
  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${LAST_MOD}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

fs.mkdirSync(DIST_DIR, { recursive: true });
for (const page of PAGES) {
  const html = renderPage(page);
  const outPath = path.join(DIST_DIR, `${page.slug}.html`);
  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`Generated ${path.relative(process.cwd(), outPath)} (${html.length} bytes)`);
}

const sitemap = renderSitemap();
fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemap, 'utf8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemap, 'utf8');
console.log(`Updated sitemap.xml with ${PAGES.length + 2} URLs.`);
