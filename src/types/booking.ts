export type TripType = 'oneway' | 'roundtrip' | 'airport' | 'hourly';

export type VehicleCategory =
  | 'All'
  | 'Hatchback'
  | 'Sedan'
  | 'SUV'
  | 'Premium Innova Crysta'
  | 'Force Urbania / Tempo Traveller';

export interface CategoryCardMeta {
  category: Exclude<VehicleCategory, 'All'>;
  title: string;
  seatsLabel: string;
  ctaLabel: string;
  rating: string;
  badge?: string;
  imageUrl: string;
  description: string;
}

export type HourlyPackage =
  | '4hr_40km'
  | '8hr_80km'
  | '12hr_120km'
  | '5hr_50km'
  | '10hr_100km';

export interface HubLocation {
  id: string;
  name: string;
  city: string;
  state: 'Tamil Nadu' | 'Kerala' | 'Karnataka' | 'Andhra Pradesh' | 'Puducherry' | 'Telangana';
  type: 'city' | 'airport' | 'hill_station' | 'railway' | 'pilgrimage';
  code?: string;
  lat: number;
  lng: number;
  isMetro: boolean;
}

export interface VehicleOption {
  id: string;
  category: Exclude<VehicleCategory, 'All'>;
  name: string;
  models: string;
  tagline: string;
  seats: number;
  seatLabel?: string;
  bags: number;
  ac: boolean;
  fuel: 'Petrol' | 'CNG' | 'Petrol / CNG' | 'Diesel';
  transmission: 'Manual' | 'Automatic';
  ratePerKmOneWay: number;
  ratePerKmRoundTrip: number;
  driverBataPerDay: number;
  hourlyRates: Partial<Record<HourlyPackage, number>> & {
    '4hr_40km'?: number;
    '8hr_80km'?: number;
    '12hr_120km'?: number;
    '5hr_50km'?: number;
    '10hr_100km'?: number;
  };
  nonAcDiscountPerKm?: number;
  airportBaseFare: number;
  airportIncludedKm: number;
  extraKmRate: number;
  rating: number;
  tripsCompleted: number;
  badge?: string;
  metroOnly?: boolean;
  roundTripAndLocalOnly?: boolean;
  features: string[];
  imageUrl: string;
}

export interface SearchQuery {
  tripType: TripType;
  pickup: string;
  drop: string;
  stops?: string[];
  pickupDate: string;
  returnDate: string;
  pickupTime: string;
  passengers: number;
  hourlyPackage: HourlyPackage;
}

export interface FareBreakdown {
  distanceKm: number;
  billableKm: number;
  days: number;
  baseFare: number;
  driverBata: number;
  estimatedTollAndPermit: number;
  interstatePermitFee?: number;
  interstateStates?: string[];
  gstAmount: number;
  totalFare: number;
  perKmRate: number;
  minKmApplied: boolean;
  minKmRuleLabel: string;
  savingsVsSurge: number;
}

export interface BookingAddon {
  id: string;
  label: string;
  description: string;
  price: number;
  perKm?: boolean;
  badge?: string;
}

export interface ConfirmedBooking {
  bookingId: string;
  createdAt: string;
  status: 'Confirmed' | 'Dispatch Assigned' | 'Completed' | 'Cancelled';
  reviewed?: boolean;
  durationMin?: number;
  search: SearchQuery;
  vehicle: VehicleOption;
  fare: FareBreakdown;
  addons: BookingAddon[];
  totalPayable: number;
  paymentMode: 'reserve_zero' | 'advance_20' | 'whatsapp';
  passenger: {
    fullName: string;
    phone: string;
    email: string;
    pickupAddress: string;
    flightOrTrainNo?: string;
    notes?: string;
  };
}

export interface RouteDistanceResult {
  distanceKm: number;
  durationMin: number;
  source: 'ors' | 'fallback';
}

export interface RideReview {
  id: string;
  bookingId: string;
  customerName: string;
  route: string;
  vehicleName: string;
  rating: number;
  comment: string;
  createdAt: string;
}
