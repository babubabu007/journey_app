import { SOUTH_INDIA_HUBS } from '../data/fleetData';
import type { FareBreakdown, HubLocation, SearchQuery, VehicleOption } from '../types/booking';

// Verified Google Maps driving distances (in km) between specific hub IDs
const GOOGLE_MAPS_HUB_DISTANCES: Record<string, number> = {
  'cbe-jnc|ooty': 86,
  'cbe-apt|ooty': 95,
  'cbe-jnc|coonoor': 68,
  'cbe-jnc|munnar': 158,
  'cbe-jnc|kodaikanal': 175,
  'cbe-jnc|blr-city': 365,
  'cbe-jnc|kochi-city': 190,
  'cbe-jnc|madurai': 215,
  'cbe-jnc|che-city': 505,
  'cbe-jnc|mysuru': 205,
  'cbe-jnc|salem': 165,
  'che-city|pondicherry': 155,
  'che-apt|pondicherry': 148,
  'che-city|tirupati': 135,
  'che-apt|tirupati': 142,
  'che-city|blr-city': 348,
  'che-city|madurai': 462,
  'che-city|trichy': 332,
  'blr-city|mysuru': 145,
  'blr-apt|mysuru': 185,
  'blr-city|coorg': 265,
  'blr-apt|coorg': 295,
  'blr-city|ooty': 270,
  'blr-city|tirupati': 250,
  'kochi-city|munnar': 128,
  'kochi-apt|munnar': 110,
  'kochi-city|alleppey': 55,
  'kochi-apt|alleppey': 82,
  'madurai|kodaikanal': 116,
  'madurai|rameswaram': 172,
};

const METRO_KEYWORDS = ['chennai', 'bengaluru', 'bangalore', 'kochi', 'cochin', 'hyderabad', 'coimbatore', 'maa', 'blr', 'cok', 'hyd', 'cjb'];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasWord(text: string, word: string): boolean {
  return new RegExp(`\\b${escapeRegex(word)}\\b`, 'i').test(text);
}

export function findHub(label: string): HubLocation | undefined {
  const cleaned = label.replace(/\s*\(-?\d+\.\d+,\s*-?\d+\.\d+\)\s*$/, '').trim();
  const lower = cleaned.toLowerCase();
  if (!lower) return undefined;

  return (
    SOUTH_INDIA_HUBS.find((h) => h.name.toLowerCase() === lower) ??
    SOUTH_INDIA_HUBS.find((h) => {
      if (hasWord(cleaned, h.city)) return true;
      // Only match airport codes when explicitly wrapped in parentheses like (TIR), (MAA), (CJB)
      // Prevents 'TIR' from matching 'Tirunelveli', 'Tiruppur', 'Tiruchirappalli', etc.
      if (h.code && new RegExp(`\\(${escapeRegex(h.code)}\\)`, 'i').test(cleaned)) {
        return true;
      }
      return false;
    })
  );
}

export function isMetroLocation(label: string): boolean {
  const hub = findHub(label);
  if (hub) return hub.isMetro;
  const lower = label.toLowerCase();
  return METRO_KEYWORDS.some((kw) => lower.includes(kw));
}

const CITY_TOKENS = [
  'chennai',
  'coimbatore',
  'bengaluru',
  'bangalore',
  'kochi',
  'cochin',
  'hyderabad',
  'madurai',
  'trichy',
  'tiruchirappalli',
  'salem',
  'mysuru',
  'mysore',
  'puducherry',
  'pondicherry',
  'ooty',
  'munnar',
  'kodaikanal',
  'tirupati',
  'chidambaram',
  'alleppey',
];

function extractCityToken(label: string): string | null {
  const hub = findHub(label);
  if (hub) return hub.city.toLowerCase();
  const lower = label.toLowerCase();
  for (const token of CITY_TOKENS) {
    if (lower.includes(token)) {
      if (token === 'bangalore') return 'bengaluru';
      if (token === 'cochin') return 'kochi';
      if (token === 'mysore') return 'mysuru';
      if (token === 'pondicherry') return 'puducherry';
      if (token === 'tiruchirappalli') return 'trichy';
      return token;
    }
  }
  return null;
}

export function isAirportLocation(label: string): boolean {
  if (!label.trim()) return false;
  const hub = findHub(label);
  if (hub) return hub.type === 'airport';
  const lower = label.toLowerCase();
  return (
    lower.includes('airport') ||
    /\((maa|cjb|blr|cok|ixm|trz|tir|trv|ccj|cnn|vtz|vga|ixe|myq|hbx|ixg|rja|cdp|tcr|sxv|pny|hyd)\)/.test(
      lower
    )
  );
}

export function isAirportToAirportTrip(search: SearchQuery): boolean {
  if (search.tripType !== 'airport') return false;
  return isAirportLocation(search.pickup) && isAirportLocation(search.drop);
}

export function isSameCityTrip(pickup: string, drop: string, distanceKm?: number): boolean {
  if (!pickup.trim() || !drop.trim()) return false;
  const c1 = extractCityToken(pickup);
  const c2 = extractCityToken(drop);
  if (c1 && c2 && c1 === c2) return true;
  if (typeof distanceKm === 'number' && distanceKm > 0 && distanceKm <= 35) return true;
  return false;
}

const STATE_EXPLICIT_PATTERNS: { state: string; patterns: RegExp[] }[] = [
  {
    state: 'Tamil Nadu',
    patterns: [/\btamil\s*nadu\b/i, /^tn$/i],
  },
  {
    state: 'Kerala',
    patterns: [/\bkerala\b/i, /^kl$/i],
  },
  {
    state: 'Karnataka',
    patterns: [/\bkarnataka\b/i, /^ka$/i],
  },
  {
    state: 'Andhra Pradesh',
    patterns: [/\bandhra(?:\s+pradesh)?\b/i, /^ap$/i],
  },
  {
    state: 'Puducherry',
    patterns: [/\bpuducherry\b/i, /\bpondicherry\b/i, /^py$/i],
  },
  {
    state: 'Telangana',
    patterns: [/\btelangana\b/i, /^ts$/i],
  },
];

const STATE_CITY_PATTERNS: { state: string; cities: string[] }[] = [
  {
    state: 'Tamil Nadu',
    cities: [
      'chennai', 'coimbatore', 'madurai', 'trichy', 'tiruchirappalli', 'salem',
      'erode', 'tiruppur', 'tirunelveli', 'vellore', 'thoothukudi', 'tuticorin',
      'thanjavur', 'dindigul', 'ranipet', 'sivakasi', 'karur', 'ooty', 'udhagamandalam',
      'coonoor', 'kodaikanal', 'rameswaram', 'kanyakumari', 'nagercoil', 'kanchipuram',
      'chidambaram', 'cuddalore', 'villupuram', 'hosur', 'krishnagiri', 'dharmapuri',
      'namakkal', 'tiruvallur', 'tiruvannamalai', 'tiruvarur', 'nagapattinam',
      'mayiladuthurai', 'kumbakonam', 'pollachi', 'mettupalayam', 'palani', 'theni',
      'tenkasi', 'virudhunagar', 'ramanathapuram', 'sivaganga', 'pudukkottai', 'ariyalur',
      'perambalur', 'kallakurichi', 'chengalpattu', 'tambaram', 'avadi', 'tirupattur',
      'tiruttani', 'tiruchengode', 'yelagiri', 'yercaud', 'valparai', 'courtrallam',
    ],
  },
  {
    state: 'Kerala',
    cities: [
      'kochi', 'cochin', 'ernakulam', 'munnar', 'alleppey', 'alappuzha', 'trivandrum',
      'thiruvananthapuram', 'kozhikode', 'calicut', 'wayanad', 'thrissur', 'palakkad',
      'thekkady', 'kovalam', 'kollam', 'kottayam', 'kannur', 'kasaragod', 'malappuram',
      'idukki', 'pathanamthitta', 'varkala', 'guruvayur', 'athirappilly', 'kumarakom',
    ],
  },
  {
    state: 'Karnataka',
    cities: [
      'bengaluru', 'bangalore', 'mysuru', 'mysore', 'coorg', 'madikeri', 'mangaluru',
      'mangalore', 'hubli', 'dharwad', 'belagavi', 'belgaum', 'chikmagalur', 'hampi',
      'udupi', 'shivamogga', 'shimoga', 'hassan', 'tumakuru', 'tumkur', 'mandya',
      'bellary', 'ballari', 'davangere', 'kalaburagi', 'gulbarga', 'kabini', 'gokarna',
    ],
  },
  {
    state: 'Andhra Pradesh',
    cities: [
      'tirupati', 'tirumala', 'vijayawada', 'visakhapatnam', 'vizag', 'nellore',
      'chittoor', 'kurnool', 'kadapa', 'guntur', 'rajahmundry', 'kakinada', 'anantapur',
      'ongole', 'eluru', 'srikakulam', 'vizianagaram', 'srisailam', 'amaravati',
    ],
  },
  {
    state: 'Puducherry',
    cities: ['puducherry', 'pondicherry', 'karaikal', 'yanam', 'mahe', 'auroville'],
  },
  {
    state: 'Telangana',
    cities: ['hyderabad', 'secunderabad', 'warangal', 'nizamabad', 'khammam', 'karimnagar'],
  },
];

function detectIndianState(location: string): string | null {
  const cleaned = location.replace(/\s*\(-?\d+\.\d+,\s*-?\d+\.\d+\)\s*$/, '').trim();
  if (!cleaned) return null;

  // 1. Check explicit state names / comma-separated state codes FIRST (most authoritative!)
  // Ignore street names like "Mysore Road, Chennai, Tamil Nadu" by checking Tamil Nadu/explicit state suffix last-segment first
  const segments = cleaned
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  for (let i = segments.length - 1; i >= 0; i--) {
    const seg = segments[i];
    for (const entry of STATE_EXPLICIT_PATTERNS) {
      if (entry.patterns.some((re) => re.test(seg))) {
        return entry.state;
      }
    }
  }

  // 2. Known South India hubs (strict word boundaries + parenthesized airport codes only)
  const hub = findHub(cleaned);
  if (hub) {
    return hub.state;
  }

  // 3. Fallback: match city name segments from end (district/city) to start (street/landmark)
  for (let i = segments.length - 1; i >= 0; i--) {
    const seg = segments[i];
    for (const entry of STATE_CITY_PATTERNS) {
      if (entry.cities.some((city) => hasWord(seg, city))) {
        return entry.state;
      }
    }
  }

  return null;
}

export function detectInterstateStates(search: SearchQuery): string[] {
  if (search.tripType === 'hourly') return [];
  const originState = detectIndianState(search.pickup) ?? 'Tamil Nadu';
  const locationsToCheck = [
    search.drop,
    ...(search.tripType === 'roundtrip' ? search.stops ?? [] : []),
  ];
  const distinct = new Set<string>();
  for (const loc of locationsToCheck) {
    const st = detectIndianState(loc);
    if (st && st !== originState) {
      distinct.add(st);
    }
  }
  return Array.from(distinct);
}

export function isLuxuryAvailable(search: SearchQuery): boolean {
  const pickupMetro = isMetroLocation(search.pickup);
  if (search.tripType === 'hourly') {
    return pickupMetro;
  }
  if (search.tripType === 'airport') {
    return pickupMetro || isMetroLocation(search.drop);
  }
  // Outstation: Luxury only available between Metro cities
  return pickupMetro && isMetroLocation(search.drop);
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function estimateDistanceKm(pickup: string, drop: string, tripType: SearchQuery['tripType']): number {
  if (tripType === 'hourly') return 80;
  const h1 = findHub(pickup);
  const h2 = findHub(drop);

  if (h1 && h2) {
    if (h1.id === h2.id) return tripType === 'airport' ? 35 : 40;
    const direct =
      GOOGLE_MAPS_HUB_DISTANCES[`${h1.id}|${h2.id}`] ??
      GOOGLE_MAPS_HUB_DISTANCES[`${h2.id}|${h1.id}`];
    if (direct) return direct;

    // Accurate road distance approximation from real coordinates (1.28x highway curvature)
    const straight = haversineKm(h1.lat, h1.lng, h2.lat, h2.lng);
    return Math.max(25, Math.round(straight * 1.28));
  }

  return tripType === 'airport' ? 35 : 130;
}

export function getGoogleMapsUrl(pickup: string, drop: string): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    pickup
  )}&destination=${encodeURIComponent(drop)}&travelmode=driving`;
}

export function calculateTripDays(pickupDate: string, returnDate: string, tripType: SearchQuery['tripType']): number {
  if (tripType !== 'roundtrip') return 1;
  if (!pickupDate || !returnDate) return 1;
  const start = new Date(pickupDate);
  const end = new Date(returnDate);
  const diffMs = end.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, Math.min(30, isNaN(diffDays) ? 1 : diffDays));
}

export function calculateFare(
  vehicle: VehicleOption,
  search: SearchQuery,
  liveDistanceKm?: number,
  options?: { nonAc?: boolean; vanPackage?: '5hr_50km' | '10hr_100km' }
): FareBreakdown {
  const oneWayDistance =
    liveDistanceKm ?? estimateDistanceKm(search.pickup, search.drop, search.tripType);
  const days = calculateTripDays(search.pickupDate, search.returnDate, search.tripType);
  const interstateStates = detectInterstateStates(search);
  const interstatePermitFee = interstateStates.length * 499;

  if (search.tripType === 'hourly') {
    const isVan = vehicle.category === 'Force Urbania / Tempo Traveller';
    if (isVan) {
      const vanPkg: '5hr_50km' | '10hr_100km' =
        options?.vanPackage ??
        (search.hourlyPackage === '5hr_50km' || search.hourlyPackage === '4hr_40km'
          ? '5hr_50km'
          : '10hr_100km');
      const pkgKm = vanPkg === '5hr_50km' ? 50 : 100;
      const pkgHrs = vanPkg === '5hr_50km' ? 5 : 10;
      const pkgFare = vehicle.hourlyRates[vanPkg] ?? 0;
      return {
        distanceKm: pkgKm,
        billableKm: pkgKm,
        days: 1,
        baseFare: pkgFare,
        driverBata: 0,
        estimatedTollAndPermit: 0,
        interstatePermitFee: 0,
        interstateStates: [],
        gstAmount: 0,
        totalFare: pkgFare,
        perKmRate: Math.round(pkgFare / pkgKm),
        minKmApplied: false,
        minKmRuleLabel: `${pkgHrs} Hrs / ${pkgKm} km`,
        savingsVsSurge: 0,
      };
    }

    const carPkg: '4hr_40km' | '8hr_80km' | '12hr_120km' =
      search.hourlyPackage === '5hr_50km'
        ? '4hr_40km'
        : search.hourlyPackage === '10hr_100km'
        ? '8hr_80km'
        : (search.hourlyPackage as '4hr_40km' | '8hr_80km' | '12hr_120km');
    const pkgFare = vehicle.hourlyRates[carPkg] ?? 0;
    const pkgKm = carPkg === '4hr_40km' ? 40 : carPkg === '8hr_80km' ? 80 : 120;
    const perKmRate = Number((pkgFare / pkgKm).toFixed(1));
    return {
      distanceKm: pkgKm,
      billableKm: pkgKm,
      days: 1,
      baseFare: pkgFare,
      driverBata: 0,
      estimatedTollAndPermit: 0,
      interstatePermitFee: 0,
      interstateStates: [],
      gstAmount: 0,
      totalFare: pkgFare,
      perKmRate,
      minKmApplied: false,
      minKmRuleLabel: `${pkgKm} km package`,
      savingsVsSurge: 0,
    };
  }

  if (search.tripType === 'airport') {
    const minAirportKm = 20;
    const billableKm = Math.max(oneWayDistance, minAirportKm);
    const minKmApplied = oneWayDistance < minAirportKm;
    const perKmRate = vehicle.extraKmRate;
    const baseFare = billableKm * perKmRate;
    const estimatedTollAndPermit = oneWayDistance > 40 ? 140 : 0;
    const gstAmount = 0;
    const totalFare = baseFare + estimatedTollAndPermit + interstatePermitFee;
    return {
      distanceKm: oneWayDistance,
      billableKm,
      days: 1,
      baseFare,
      driverBata: 0,
      estimatedTollAndPermit,
      interstatePermitFee,
      interstateStates,
      gstAmount,
      totalFare,
      perKmRate,
      minKmApplied,
      minKmRuleLabel: minKmApplied ? `Min 20 km applied` : `${billableKm} km airport transfer`,
      savingsVsSurge: 0,
    };
  }

  if (search.tripType === 'roundtrip') {
    const rawTotalKm = oneWayDistance * 2;
    const baseKmPerDay =
      vehicle.category === 'Force Urbania / Tempo Traveller' ? 300 : 250;
    const minKm = days * baseKmPerDay;
    const billableKm = Math.max(rawTotalKm, minKm);
    const minKmApplied = rawTotalKm < minKm;
    const discount = options?.nonAc && vehicle.nonAcDiscountPerKm ? vehicle.nonAcDiscountPerKm : 0;
    const perKmRate = Math.max(1, vehicle.ratePerKmRoundTrip - discount);
    const baseFare = billableKm * perKmRate;
    const driverBata = days * vehicle.driverBataPerDay;
    const estimatedTollAndPermit = Math.round(oneWayDistance * 1.4) * 2;
    const gstAmount = 0;
    const totalFare = baseFare + driverBata + estimatedTollAndPermit + interstatePermitFee;
    return {
      distanceKm: rawTotalKm,
      billableKm,
      days,
      baseFare,
      driverBata,
      estimatedTollAndPermit,
      interstatePermitFee,
      interstateStates,
      gstAmount,
      totalFare,
      perKmRate,
      minKmApplied,
      minKmRuleLabel: minKmApplied ? `Min ${minKm} km (${days}d)` : `${billableKm} km round trip`,
      savingsVsSurge: 0,
    };
  }

  // Outstation One-Way
  const minOneWayKm = 130;
  const billableKm = Math.max(oneWayDistance, minOneWayKm);
  const minKmApplied = oneWayDistance < minOneWayKm;
  const perKmRate = vehicle.ratePerKmOneWay;
  const baseFare = billableKm * perKmRate;
  const driverBata = vehicle.driverBataPerDay;
  const estimatedTollAndPermit = Math.round(oneWayDistance * 1.5);
  const gstAmount = 0;
  const totalFare = baseFare + driverBata + estimatedTollAndPermit + interstatePermitFee;

  return {
    distanceKm: oneWayDistance,
    billableKm,
    days: 1,
    baseFare,
    driverBata,
    estimatedTollAndPermit,
    interstatePermitFee,
    interstateStates,
    gstAmount,
    totalFare,
    perKmRate,
    minKmApplied,
    minKmRuleLabel: minKmApplied ? `Min 130 km applied` : `${billableKm} km one-way`,
    savingsVsSurge: 0,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
