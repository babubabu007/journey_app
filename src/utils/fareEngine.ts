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

export function findHub(label: string): HubLocation | undefined {
  const lower = label.trim().toLowerCase();
  return (
    SOUTH_INDIA_HUBS.find((h) => h.name.toLowerCase() === lower) ??
    SOUTH_INDIA_HUBS.find(
      (h) =>
        lower.includes(h.city.toLowerCase()) ||
        (h.code && lower.includes(h.code.toLowerCase()))
    )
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

export function isSameCityTrip(pickup: string, drop: string, distanceKm?: number): boolean {
  if (!pickup.trim() || !drop.trim()) return false;
  const c1 = extractCityToken(pickup);
  const c2 = extractCityToken(drop);
  if (c1 && c2 && c1 === c2) return true;
  if (typeof distanceKm === 'number' && distanceKm > 0 && distanceKm <= 35) return true;
  return false;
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

  return tripType === 'airport' ? 35 : 140;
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
  liveDistanceKm?: number
): FareBreakdown {
  const oneWayDistance =
    liveDistanceKm ?? estimateDistanceKm(search.pickup, search.drop, search.tripType);
  const days = calculateTripDays(search.pickupDate, search.returnDate, search.tripType);

  if (search.tripType === 'hourly') {
    const pkgFare = vehicle.hourlyRates[search.hourlyPackage];
    const pkgKm = search.hourlyPackage === '4hr_40km' ? 40 : search.hourlyPackage === '8hr_80km' ? 80 : 120;
    const gstAmount = Math.round(pkgFare * 0.05);
    const totalFare = pkgFare + gstAmount;
    return {
      distanceKm: pkgKm,
      billableKm: pkgKm,
      days: 1,
      baseFare: pkgFare,
      driverBata: 0,
      estimatedTollAndPermit: 0,
      gstAmount,
      totalFare,
      perKmRate: Math.round(pkgFare / pkgKm),
      minKmApplied: false,
      minKmRuleLabel: `${pkgKm} km package`,
      savingsVsSurge: 0,
    };
  }

  if (search.tripType === 'airport') {
    const extraKm = Math.max(0, oneWayDistance - vehicle.airportIncludedKm);
    const baseFare = vehicle.airportBaseFare + extraKm * vehicle.extraKmRate;
    const estimatedTollAndPermit = oneWayDistance > 40 ? 140 : 0;
    const gstAmount = Math.round(baseFare * 0.05);
    const totalFare = baseFare + estimatedTollAndPermit + gstAmount;
    return {
      distanceKm: oneWayDistance,
      billableKm: Math.max(oneWayDistance, vehicle.airportIncludedKm),
      days: 1,
      baseFare,
      driverBata: 0,
      estimatedTollAndPermit,
      gstAmount,
      totalFare,
      perKmRate: vehicle.extraKmRate,
      minKmApplied: oneWayDistance <= vehicle.airportIncludedKm,
      minKmRuleLabel: `Up to ${vehicle.airportIncludedKm} km included`,
      savingsVsSurge: 0,
    };
  }

  if (search.tripType === 'roundtrip') {
    const rawTotalKm = oneWayDistance * 2;
    const minKm = days * 250;
    const billableKm = Math.max(rawTotalKm, minKm);
    const minKmApplied = rawTotalKm < minKm;
    const perKmRate = vehicle.ratePerKmRoundTrip;
    const baseFare = billableKm * perKmRate;
    const driverBata = days * vehicle.driverBataPerDay;
    const estimatedTollAndPermit = Math.round(oneWayDistance * 1.4) * 2;
    const gstAmount = Math.round((baseFare + driverBata) * 0.05);
    const totalFare = baseFare + driverBata + estimatedTollAndPermit + gstAmount;
    return {
      distanceKm: rawTotalKm,
      billableKm,
      days,
      baseFare,
      driverBata,
      estimatedTollAndPermit,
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
  const gstAmount = Math.round((baseFare + driverBata) * 0.05);
  const totalFare = baseFare + driverBata + estimatedTollAndPermit + gstAmount;

  return {
    distanceKm: oneWayDistance,
    billableKm,
    days: 1,
    baseFare,
    driverBata,
    estimatedTollAndPermit,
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
