import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bus,
  Calendar,
  Car,
  Check,
  ChevronDown,
  Filter,
  Fuel,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  SlidersHorizontal,
  Snowflake,
  Star,
  Users,
  X,
} from 'lucide-react';
import { CATEGORY_CARDS, VEHICLE_FLEET } from '../data/fleetData';
import type { FareBreakdown, SearchQuery, VehicleCategory, VehicleOption } from '../types/booking';
import { calculateFare, formatINR, isAirportToAirportTrip } from '../utils/fareEngine';
import { getExactRouteMapsUrl, getGoogleMapsPinUrl } from '../utils/orsDistance';

interface CabResultsSectionProps {
  search: SearchQuery;
  liveDistanceKm: number;
  activeFleetCategory: VehicleCategory | null;
  onOpenFleetCategory: (category: VehicleCategory) => void;
  onBackToCategories: () => void;
  onSelectVehicle: (vehicle: VehicleOption, fare: FareBreakdown) => void;
}

type FuelFilter = 'All' | 'Petrol' | 'Diesel' | 'CNG';

function formatShortDate(isoDate: string): string {
  if (!isoDate) return '—';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

function matchesFuel(vehicleFuel: VehicleOption['fuel'], filter: FuelFilter): boolean {
  if (filter === 'All') return true;
  return vehicleFuel.toLowerCase().includes(filter.toLowerCase());
}

function getRateLabel(tripType: SearchQuery['tripType']): string {
  if (tripType === 'roundtrip') return 'ROUND-TRIP';
  if (tripType === 'airport') return 'AIRPORT';
  if (tripType === 'hourly') return 'HOURLY';
  return 'ONE-WAY';
}

function getShortCategoryLabel(category: Exclude<VehicleCategory, 'All'>): string {
  if (category === 'Premium Innova Crysta') return 'CRYSTA';
  if (category === 'Force Urbania / Tempo Traveller') return 'VAN / TT';
  return category.toUpperCase();
}

interface VehicleTiltCardProps {
  vehicle: VehicleOption;
  fare: FareBreakdown;
  search: SearchQuery;
  hasRoute: boolean;
  index: number;
  nonAc: boolean;
  onToggleNonAc: (val: boolean) => void;
  vanPackage: '5hr_50km' | '10hr_100km';
  onSelectVanPackage: (pkg: '5hr_50km' | '10hr_100km') => void;
  onSelect: () => void;
}

const VehicleTiltCard: React.FC<VehicleTiltCardProps> = ({
  vehicle,
  fare,
  search,
  hasRoute,
  index,
  nonAc,
  onToggleNonAc,
  vanPackage,
  onSelectVanPackage,
  onSelect,
}) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 6,
      ry: (x - 0.5) * 6,
      gx: x * 100,
      gy: y * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const isVanCategory = vehicle.category === 'Force Urbania / Tempo Traveller';
  const fromMapUrl = search.pickup ? getGoogleMapsPinUrl(search.pickup) : '';
  const toMapUrl = search.drop && search.tripType !== 'hourly' ? getGoogleMapsPinUrl(search.drop) : '';
  const routeMapUrl =
    search.pickup && search.drop && search.tripType !== 'hourly'
      ? getExactRouteMapsUrl(search.pickup, search.drop, search.stops)
      : '';
  const whatsappText = encodeURIComponent(
    [
      `Hello Journey Car Rentals, I want to book ${vehicle.name} (${vehicle.models}).`,
      `From: ${search.pickup || 'Custom Pickup'}`,
      fromMapUrl ? `From Map: ${fromMapUrl}` : '',
      search.tripType !== 'hourly' ? `To: ${search.drop || 'Custom Drop'}` : '',
      toMapUrl ? `To Map: ${toMapUrl}` : '',
      routeMapUrl ? `Route Map: ${routeMapUrl}` : '',
      `Date: ${search.pickupDate} at ${search.pickupTime}`,
      `Estimated Fare: ${formatINR(fare.totalFare)}`,
    ]
      .filter(Boolean)
      .join('\n')
  );

  const seatsDisplay = vehicle.seatLabel ?? String(vehicle.seats);
  const underCapacity = search.passengers > vehicle.seats;

  return (
    <div
      className="animate-fadeUp h-full"
      style={{ animationDelay: `${Math.min(index * 45, 280)}ms` }}
    >
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative h-full"
        style={{
          transformStyle: 'preserve-3d',
          willChange: 'transform',
          transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(1, 1, 1)`,
          transition: 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-[18px] sm:rounded-[24px] transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.28), transparent 60%)`,
          }}
        />

        <div className="group bg-white border border-[#D8D1C4] hover:border-[#0A0D1C] rounded-[18px] sm:rounded-[24px] overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full">
          {/* Top Vehicle Image Area */}
          <div className="relative aspect-[16/10] overflow-hidden bg-[#ECE7DC] select-none border-b border-[#D8D1C4]/50">
            {vehicle.imageUrl ? (
              <img
                src={vehicle.imageUrl}
                alt={vehicle.name}
                loading="lazy"
                className="w-full h-full object-contain bg-white transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-[#ECE7DC] text-[#99989E]">
                <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-white border border-[#D8D1C4] flex items-center justify-center shadow-2xs">
                  {isVanCategory ? (
                    <Bus className="w-5 h-5 sm:w-7 sm:h-7 text-[#3E4663]" />
                  ) : (
                    <Car className="w-5 h-5 sm:w-7 sm:h-7 text-[#3E4663]" />
                  )}
                </div>
                <span className="text-[10px] sm:text-[11px] font-semibold tracking-wide text-[#3E4663]">
                  Image coming soon
                </span>
              </div>
            )}

            {/* Category Badge */}
            <span className="absolute top-2 left-2 sm:top-3.5 sm:left-3.5 bg-white/95 backdrop-blur-xs text-[#0A0D1C] border border-[#D8D1C4] rounded-full px-2 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.45px] shadow-xs">
              {getShortCategoryLabel(vehicle.category)}
            </span>

            {/* Available Badge */}
            <span className="absolute top-2 right-2 sm:top-3.5 sm:right-3.5 bg-[#CFDECA] text-[#4B8039] rounded-full px-2 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.45px] shadow-xs inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4B8039] animate-pulse" />
              <span className="hidden sm:inline">Available</span>
              <span className="sm:hidden">Ready</span>
            </span>
          </div>

          {/* Middle Content */}
          <div className="p-2.5 sm:p-5 text-left space-y-1.5 sm:space-y-2.5 flex-1">
            <h3 className="text-[13px] sm:text-[18px] font-bold leading-[1.3] text-[#0A0D1C] truncate">
              {vehicle.name}
            </h3>

            <p className="text-[10px] sm:text-xs text-[#3E4663] truncate">{vehicle.models}</p>

            {/* Spec Pills */}
            <div className="flex items-center flex-wrap gap-1 sm:gap-1.5 text-[10px] sm:text-[11px] text-[#3E4663] font-medium pt-0.5">
              <span className="inline-flex items-center gap-0.5 sm:gap-1 bg-[#ECE7DC] border border-[#D8D1C4]/70 rounded-[14px] sm:rounded-[20px] px-1.5 py-0.5 sm:px-2 sm:py-1 whitespace-nowrap">
                <Fuel className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#1E40B8] shrink-0" />
                {vehicle.fuel}
              </span>
              <span className="inline-flex items-center gap-0.5 sm:gap-1 bg-[#ECE7DC] border border-[#D8D1C4]/70 rounded-[14px] sm:rounded-[20px] px-1.5 py-0.5 sm:px-2 sm:py-1 whitespace-nowrap">
                <Users className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#0A0D1C] shrink-0" />
                {seatsDisplay}
              </span>
            </div>

            {underCapacity && (() => {
              const cabsNeeded = Math.ceil(search.passengers / vehicle.seats);
              const timesLabel =
                cabsNeeded === 2 ? 'twice' : cabsNeeded === 3 ? 'thrice' : `${cabsNeeded} times`;
              return (
                <div className="text-[10px] sm:text-[11px] font-semibold text-[#04115C] bg-[#C7D6F5]/45 border border-[#C7D6F5] rounded-lg px-2 py-1 inline-flex items-center gap-1">
                  Max {vehicle.seats} seats • Book {cabsNeeded} cabs ({timesLabel}) for {search.passengers} guests ({formatINR(fare.totalFare * cabsNeeded)})
                </div>
              );
            })()}

            {/* Selectable A/C vs Non-A/C option on Tempo Traveller cards */}
            {vehicle.nonAcDiscountPerKm && search.tripType !== 'hourly' && (
              <div className="pt-1 flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase text-[#3E4663]">Cabin:</span>
                <button
                  type="button"
                  onClick={() => onToggleNonAc(false)}
                  className={`px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold border transition-colors cursor-pointer ${
                    !nonAc
                      ? 'bg-[#0A0D1C] text-white border-[#0A0D1C]'
                      : 'bg-white text-[#3E4663] border-[#D8D1C4] hover:border-[#0A0D1C]'
                  }`}
                >
                  A/C (₹{vehicle.ratePerKmRoundTrip}/km)
                </button>
                <button
                  type="button"
                  onClick={() => onToggleNonAc(true)}
                  className={`px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold border transition-colors cursor-pointer ${
                    nonAc
                      ? 'bg-[#1E40B8] text-white border-[#1E40B8]'
                      : 'bg-white text-[#3E4663] border-[#D8D1C4] hover:border-[#1E40B8]'
                  }`}
                >
                  Non-A/C (₹{vehicle.ratePerKmRoundTrip - vehicle.nonAcDiscountPerKm}/km)
                </button>
              </div>
            )}

            {/* Selectable 5 Hrs / 50 Km & 10 Hrs / 100 Km for Force Urbania / Tempo Traveller */}
            {isVanCategory && search.tripType === 'hourly' && (
              <div className="pt-1 flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold uppercase text-[#3E4663]">Package:</span>
                <button
                  type="button"
                  onClick={() => onSelectVanPackage('5hr_50km')}
                  className={`px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold border transition-colors cursor-pointer ${
                    vanPackage === '5hr_50km'
                      ? 'bg-[#1E40B8] text-white border-[#1E40B8]'
                      : 'bg-white text-[#3E4663] border-[#D8D1C4] hover:border-[#1E40B8]'
                  }`}
                >
                  5 Hrs / 50 Km
                </button>
                <button
                  type="button"
                  onClick={() => onSelectVanPackage('10hr_100km')}
                  className={`px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold border transition-colors cursor-pointer ${
                    vanPackage === '10hr_100km'
                      ? 'bg-[#1E40B8] text-white border-[#1E40B8]'
                      : 'bg-white text-[#3E4663] border-[#D8D1C4] hover:border-[#1E40B8]'
                  }`}
                >
                  10 Hrs / 100 Km
                </button>
              </div>
            )}

            {/* Fare Breakdown (Only when pickup & drop are entered; no fake default price) */}
            {hasRoute ? (
              <div className="mt-1.5 p-2.5 sm:p-3 rounded-[14px] sm:rounded-[16px] bg-[#ECE7DC] border border-[#D8D1C4] grid grid-cols-3 gap-1.5 sm:gap-2 text-[10px] sm:text-[11px]">
                <div>
                  <span className="text-[#3E4663]">Base ({fare.billableKm} km)</span>
                  <div className="font-bold text-[#0A0D1C]">{formatINR(fare.baseFare)}</div>
                </div>
                <div>
                  <span className="text-[#3E4663]">Driver Bata</span>
                  <div className="font-bold text-[#0A0D1C]">
                    {fare.driverBata > 0 ? formatINR(fare.driverBata) : 'Included'}
                  </div>
                </div>
                <div>
                  <span className="text-[#3E4663]">Est. Tolls</span>
                  <div className="font-bold text-[#0A0D1C]">
                    {fare.estimatedTollAndPermit > 0
                      ? formatINR(fare.estimatedTollAndPermit)
                      : 'At actuals'}
                  </div>
                </div>
                {(fare.interstatePermitFee ?? 0) > 0 && (
                  <div className="col-span-3 pt-1 border-t border-[#D8D1C4] flex items-center justify-between text-[#020A38]">
                    <span>
                      State Permit ({fare.interstateStates?.join(', ')})
                    </span>
                    <span className="font-bold">+{formatINR(fare.interstatePermitFee ?? 0)}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-1.5 p-2.5 sm:p-3 rounded-[14px] sm:rounded-[16px] bg-[#FEF7E6] border border-[#F4B942]/60 text-[10px] sm:text-[11px] font-semibold text-[#8F6507] text-center">
                {search.tripType === 'hourly'
                  ? 'Enter pickup location to see exact fare & enable booking.'
                  : 'Enter pickup & drop locations to see exact fare & enable booking.'}
              </div>
            )}
          </div>

          {/* Bottom Rate & Action Footer */}
          <div className="p-2.5 sm:p-5 border-t border-[#D8D1C4] bg-[#ECE7DC] space-y-2 sm:space-y-3">
            <div className="flex items-center justify-between gap-1.5">
              <div className="min-w-0">
                <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.5px] text-[#3E4663] leading-none mb-0.5 sm:mb-1">
                  {hasRoute ? getRateLabel(search.tripType) : 'RATE PER KM'}
                </div>
                <div className="flex items-baseline gap-1 flex-wrap">
                  {hasRoute ? (
                    <>
                      <span className="text-[14px] sm:text-[20px] font-extrabold text-[#0A0D1C] leading-tight">
                        {formatINR(fare.totalFare)}
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-normal text-[#3E4663]">
                        ₹{fare.perKmRate}/km
                      </span>
                    </>
                  ) : (
                    <span className="text-[14px] sm:text-[18px] font-extrabold text-[#0A0D1C] leading-tight">
                      ₹{fare.perKmRate}/km
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={!hasRoute}
                title={
                  hasRoute
                    ? 'Book this vehicle'
                    : search.tripType === 'hourly'
                    ? 'Enter pickup location first to book'
                    : 'Enter both pickup and drop locations first to book'
                }
                onClick={onSelect}
                className={`h-[32px] sm:h-[40px] px-2.5 sm:px-5 rounded-full text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.5px] shadow-sm transition-all whitespace-nowrap shrink-0 ${
                  hasRoute
                    ? 'bg-[#F4B942] hover:bg-[#E0A228] text-[#020A38] active:scale-95 cursor-pointer'
                    : 'bg-[#D8D1C4] text-[#3E4663]/70 cursor-not-allowed opacity-80'
                }`}
              >
                {hasRoute ? (
                  <>
                    <span className="sm:hidden">Book</span>
                    <span className="hidden sm:inline">Book Now →</span>
                  </>
                ) : (
                  <>
                    <span className="sm:hidden">Add Route</span>
                    <span className="hidden sm:inline">Enter Route</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:gap-2 pt-1.5 sm:pt-2.5 border-t border-[#D8D1C4]/60">
              {hasRoute ? (
                <a
                  href={`https://wa.me/919566667165?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-[28px] sm:h-[34px] px-2 sm:px-3 rounded-full bg-[#EBF7EE] hover:bg-[#25D366] text-[#1E7E34] hover:text-white border border-[#C3E6CB] hover:border-[#25D366] text-[10px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 shadow-2xs transition-all active:scale-95"
                >
                  <MessageCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  <span>WhatsApp</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  title="Enter pickup and drop locations first"
                  className="h-[28px] sm:h-[34px] px-2 sm:px-3 rounded-full bg-[#F4F1EA] text-[#6B7280] border border-[#D8D1C4] text-[10px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 cursor-not-allowed opacity-75"
                >
                  <MessageCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  <span>WhatsApp</span>
                </button>
              )}
              <a
                href="tel:+919566667165"
                className="h-[28px] sm:h-[34px] px-2 sm:px-3 rounded-full bg-white hover:bg-[#0A0D1C] text-[#0A0D1C] hover:text-white border border-[#D8D1C4] text-[10px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 shadow-2xs transition-all active:scale-95"
              >
                <Phone className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>Call</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CabResultsSection: React.FC<CabResultsSectionProps> = ({
  search,
  liveDistanceKm,
  activeFleetCategory,
  onOpenFleetCategory,
  onBackToCategories,
  onSelectVehicle,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<VehicleCategory>(
    activeFleetCategory ?? 'All'
  );
  const [fuelFilter, setFuelFilter] = useState<FuelFilter>('All');
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [sortBy, setSortBy] = useState<'price_asc' | 'rating_desc' | 'seats_desc'>('price_asc');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);
  const [nonAcByVehicleId, setNonAcByVehicleId] = useState<Record<string, boolean>>({});
  const [vanPackageByVehicleId, setVanPackageByVehicleId] = useState<
    Record<string, '5hr_50km' | '10hr_100km'>
  >({});

  // Sync local filter state when navigating into /fleet?category=...
  useEffect(() => {
    if (activeFleetCategory !== null) {
      setSelectedCategory(activeFleetCategory);
      setFuelFilter('All');
      setVehicleSearch('');
      setMobileFiltersOpen(false);
    }
  }, [activeFleetCategory]);

  const airportToAirportBlocked = isAirportToAirportTrip(search);

  const allowRoundTripVans =
    search.tripType === 'roundtrip' || search.tripType === 'hourly';

  const allEnriched = useMemo(
    () =>
      VEHICLE_FLEET.filter((v) => !v.roundTripAndLocalOnly || allowRoundTripVans).map(
        (vehicle) => {
          const nonAc = Boolean(nonAcByVehicleId[vehicle.id]);
          const vanPackage =
            vanPackageByVehicleId[vehicle.id] ??
            (search.hourlyPackage === '5hr_50km' || search.hourlyPackage === '4hr_40km'
              ? '5hr_50km'
              : '10hr_100km');
          return {
            vehicle,
            nonAc,
            vanPackage,
            fare: calculateFare(vehicle, search, liveDistanceKm, { nonAc, vanPackage }),
          };
        }
      ),
    [search, liveDistanceKm, allowRoundTripVans, nonAcByVehicleId, vanPackageByVehicleId]
  );

  const visibleCategoryCards = useMemo(
    () =>
      CATEGORY_CARDS.filter(
        (c) =>
          c.category !== 'Force Urbania / Tempo Traveller' || allowRoundTripVans
      ),
    [allowRoundTripVans]
  );

  const categoryCounts = useMemo(() => {
    const available = VEHICLE_FLEET.filter(
      (v) => !v.roundTripAndLocalOnly || allowRoundTripVans
    );
    const counts: Record<string, number> = { All: available.length };
    for (const card of visibleCategoryCards) {
      counts[card.category] = available.filter((v) => v.category === card.category).length;
    }
    return counts;
  }, [allowRoundTripVans, visibleCategoryCards]);

  const enrichedFleet = useMemo(() => {
    const q = vehicleSearch.trim().toLowerCase();
    return allEnriched
      .filter(({ vehicle }) => {
        if (selectedCategory !== 'All' && vehicle.category !== selectedCategory) return false;
        if (!matchesFuel(vehicle.fuel, fuelFilter)) return false;
        if (
          q &&
          !`${vehicle.name} ${vehicle.models} ${vehicle.category}`.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') {
          if (search.tripType === 'hourly') {
            return a.fare.perKmRate - b.fare.perKmRate || a.vehicle.seats - b.vehicle.seats;
          }
          const baseA = calculateFare(a.vehicle, search, liveDistanceKm).totalFare;
          const baseB = calculateFare(b.vehicle, search, liveDistanceKm).totalFare;
          return baseA - baseB;
        }
        if (sortBy === 'rating_desc') return b.vehicle.rating - a.vehicle.rating;
        return b.vehicle.seats - a.vehicle.seats;
      });
  }, [allEnriched, selectedCategory, fuelFilter, vehicleSearch, sortBy, search, liveDistanceKm]);

  const activeFilterChips: Array<{ key: string; label: string; onClear: () => void }> = [];
  if (selectedCategory !== 'All') {
    activeFilterChips.push({
      key: 'category',
      label: selectedCategory,
      onClear: () => setSelectedCategory('All'),
    });
  }
  if (fuelFilter !== 'All') {
    activeFilterChips.push({
      key: 'fuel',
      label: fuelFilter,
      onClear: () => setFuelFilter('All'),
    });
  }
  if (vehicleSearch.trim()) {
    activeFilterChips.push({
      key: 'search',
      label: `"${vehicleSearch.trim()}"`,
      onClear: () => setVehicleSearch(''),
    });
  }

  const resetAllFilters = () => {
    setSelectedCategory('All');
    setFuelFilter('All');
    setVehicleSearch('');
  };

  const hasRoute =
    search.tripType === 'hourly'
      ? Boolean(search.pickup.trim())
      : Boolean(search.pickup.trim() && search.drop.trim());

  const routeTitle = !hasRoute
    ? 'South India • TN · KL · KA · AP · PY'
    : search.tripType === 'hourly'
    ? `Local Hourly • ${search.pickup.split(',')[0]}`
    : `${search.pickup.split(',')[0]} → ${search.drop.split(',')[0]}`;

  const sidebarContent = (
    <div className="w-full bg-white border border-[#D8D1C4] rounded-[20px] sm:rounded-[24px] p-4 sm:p-6 shadow-sm lg:sticky lg:top-24 space-y-4 sm:space-y-5">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#D8D1C4]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#F4B942] text-[#020A38] flex items-center justify-center shrink-0">
            <Filter className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#0A0D1C] leading-tight">Refine Fleet</div>
            <div className="text-[11px] font-normal text-[#3E4663]">
              {enrichedFleet.length} vehicles available
            </div>
          </div>
        </div>
        {activeFilterChips.length > 0 && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="bg-[#EEF3FD] hover:bg-[#DCE6FB] text-[#04115C] text-[11px] font-bold px-3 py-1 rounded-full transition-colors cursor-pointer"
          >
            Reset ({activeFilterChips.length})
          </button>
        )}
      </div>

      {/* Dates & Trip Summary */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#3E4663] uppercase tracking-wider inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            Dates &amp; Route
          </span>
          <span className="bg-[#F4B942] text-[#020A38] text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize">
            {search.tripType === 'oneway'
              ? 'One-Way'
              : search.tripType === 'roundtrip'
              ? 'Round-Trip'
              : search.tripType === 'airport'
              ? 'Airport'
              : 'Hourly'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <div className="text-[10px] uppercase font-bold text-[#99989E] mb-1 pl-1">Pickup</div>
            <div className="h-9 sm:h-10 px-3 rounded-full border border-[#D8D1C4] bg-[#ECE7DC] text-xs font-bold text-[#0A0D1C] flex items-center justify-between">
              <span>{formatShortDate(search.pickupDate)}</span>
              <Calendar className="w-3.5 h-3.5 text-[#3E4663]" />
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-[#99989E] mb-1 pl-1">
              {search.tripType === 'roundtrip' ? 'Return' : 'Guests'}
            </div>
            <div className="h-9 sm:h-10 px-3 rounded-full border border-[#D8D1C4] bg-[#ECE7DC] text-xs font-bold text-[#0A0D1C] flex items-center justify-between">
              <span>
                {search.tripType === 'roundtrip'
                  ? formatShortDate(search.returnDate)
                  : `${search.passengers} Guests`}
              </span>
              <Users className="w-3.5 h-3.5 text-[#3E4663]" />
            </div>
          </div>
        </div>
      </div>

      {/* Pickup Hub */}
      <div className="space-y-1.5">
        <div className="text-xs font-bold text-[#3E4663] uppercase tracking-wider inline-flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#D99B1C]" />
          Pickup Hub
        </div>
        <div className="h-11 px-4 rounded-[20px] bg-[#ECE7DC] border border-[#D8D1C4] text-xs sm:text-sm font-medium text-[#0A0D1C] flex items-center shadow-2xs truncate">
          <span className={`truncate ${search.pickup.trim() ? '' : 'text-[#6B7280]'}`}>
            {search.pickup.trim() || 'Select pickup location'}
          </span>
        </div>
      </div>

      {/* Vehicle Class List */}
      <div className="space-y-1.5">
        <div className="text-xs font-bold text-[#3E4663] uppercase tracking-wider mb-2">
          Vehicle Class
        </div>
        <button
          type="button"
          onClick={() => setSelectedCategory('All')}
          className={`w-full flex items-center justify-between px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            selectedCategory === 'All'
              ? 'bg-[#0A0D1C] text-white shadow-2xs'
              : 'bg-transparent text-[#0A0D1C] hover:bg-[#ECE7DC]'
          }`}
        >
          <span>All Fleet Vehicles</span>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              selectedCategory === 'All'
                ? 'bg-[#F4B942] text-[#020A38]'
                : 'bg-[#ECE7DC] text-[#3E4663]'
            }`}
          >
            {categoryCounts.All}
          </span>
        </button>

        {CATEGORY_CARDS.map((card) => {
          const active = selectedCategory === card.category;
          return (
            <button
              key={card.category}
              type="button"
              onClick={() => setSelectedCategory(card.category)}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer text-left ${
                active
                  ? 'bg-[#0A0D1C] text-white shadow-2xs'
                  : 'bg-transparent text-[#0A0D1C] hover:bg-[#ECE7DC]'
              }`}
            >
              <span className="truncate">{card.title}</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  active ? 'bg-[#F4B942] text-[#020A38]' : 'bg-[#ECE7DC] text-[#3E4663]'
                }`}
              >
                {categoryCounts[card.category] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Fuel Type Toggle */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-[#3E4663] uppercase tracking-wider inline-flex items-center gap-1.5">
          <Fuel className="w-3.5 h-3.5" />
          Fuel Type
        </div>
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-[20px] bg-[#ECE7DC] border border-[#D8D1C4]">
          {(['All', 'Petrol', 'Diesel', 'CNG'] as FuelFilter[]).map((opt) => {
            const active = fuelFilter === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setFuelFilter(opt)}
                className={`h-[28px] px-2 rounded-[16px] text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0A0D1C] text-white shadow-2xs'
                    : 'bg-transparent text-[#3E4663] hover:text-[#0A0D1C]'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <section
      id="results"
      className="scroll-mt-20 font-urbanist bg-white text-[#0A0D1C] border-b border-[#D8D1C4]"
    >
      {activeFleetCategory === null ? (
        /* ── VIEW 1: Category Showcase Cards ── */
        <div className="py-7 sm:py-16 px-3 sm:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-5 sm:mb-12 space-y-1.5 sm:space-y-2">
            <h2 className="text-xl sm:text-4xl font-bold text-[#0A0D1C] tracking-tight leading-tight">
              Choose The Vehicle You Need
            </h2>
            <p className="text-[#3E4663] text-xs sm:text-base font-normal">
              Explore TN, KL, KA, AP &amp; PY with verified chauffeur-driven cabs.
            </p>
            <div className="pt-1.5 flex flex-wrap items-center justify-center gap-2 text-[11px] sm:text-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#D8D1C4] text-[#0A0D1C] font-semibold shadow-2xs">
                <MapPin className="w-3.5 h-3.5 text-[#D99B1C]" />
                {routeTitle}
                {hasRoute && search.tripType !== 'hourly' && liveDistanceKm > 0 && (
                  <span className="text-[#3E4663] font-normal">• {liveDistanceKm} km</span>
                )}
              </span>
              <a
                href="/fleet"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onOpenFleetCategory('All');
                  }
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#C7D6F5]/60 hover:bg-[#C7D6F5] text-[#04115C] border border-[#C7D6F5] font-bold transition-colors cursor-pointer"
              >
                View All {VEHICLE_FLEET.length} Vehicles →
              </a>
            </div>
          </div>

          {airportToAirportBlocked ? (
            <div className="bg-white rounded-2xl border border-[#C7D6F5] p-6 sm:p-8 text-center">
              <p className="text-sm sm:text-base font-bold text-[#020A38]">
                Airport-to-Airport transfers are not available
              </p>
              <p className="text-xs text-[#3E4663] mt-1">
                We do not provide direct airport-to-airport rides (e.g., Chennai Airport to Bengaluru Airport). Please select a city pickup or book under Outstation.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:gap-4">
              {visibleCategoryCards.map((card) => {
              const sampleVehicles = allEnriched.filter(
                (item) => item.vehicle.category === card.category
              );
              const startingFare =
                sampleVehicles.length > 0
                  ? Math.min(...sampleVehicles.map((item) => item.fare.totalFare))
                  : 0;
              const perKm = sampleVehicles[0]?.fare.perKmRate ?? 0;

              return (
                <div
                  key={card.category}
                  role="button"
                  tabIndex={0}
                  onClick={() => onOpenFleetCategory(card.category)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenFleetCategory(card.category);
                    }
                  }}
                  className="group rounded-2xl p-3.5 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6 shadow-[0_2px_12px_rgba(4,17,92,0.04)] hover:shadow-[0_10px_28px_rgba(244,185,66,0.22)] border border-[#D8D1C4] bg-white text-[#0A0D1C] hover:border-[#F4B942] transition-all cursor-pointer text-left"
                >
                  {/* Top (mobile) / Left (desktop): Crisp Vehicle Image + Clear Hierarchy */}
                  <div className="flex items-center gap-3.5 sm:gap-5 flex-1 min-w-0">
                    <div className="w-24 h-16 sm:w-44 sm:h-24 rounded-xl bg-[#F4F1EA] border border-[#E5DFD2] flex items-center justify-center p-1.5 sm:p-2 shrink-0">
                      <img
                        src={card.imageUrl}
                        alt={card.title}
                        width={176}
                        height={96}
                        decoding="async"
                        className={`max-h-full max-w-full w-auto h-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105 ${
                          card.category === 'Force Urbania / Tempo Traveller'
                            ? 'brightness-[1.06] contrast-[1.06]'
                            : ''
                        }`}
                      />
                    </div>

                    {/* Middle: Scannable Category Title, Rating, Badge & Key Specs */}
                    <div className="flex-1 min-w-0 space-y-1 sm:space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0A0D1C]">
                          <Star className="w-3.5 h-3.5 fill-[#F4B942] text-[#F4B942]" />
                          {card.rating}
                        </span>
                        {card.badge ? (
                          <span className="bg-[#F4B942] text-[#020A38] text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                            {card.badge}
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-[#6B7280]">
                            • {sampleVehicles.length} Models
                          </span>
                        )}
                      </div>

                      <h3 className="text-[16px] sm:text-[19px] font-extrabold leading-snug text-[#0A0D1C] truncate">
                        {card.title}
                      </h3>

                      <div className="flex items-center gap-3 text-xs sm:text-[13px] text-[#3E4663] font-medium flex-wrap">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#1E40B8] shrink-0" />
                          {card.seatsLabel}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Snowflake className="w-3.5 h-3.5 text-[#3E4663] shrink-0" />
                          A/C
                        </span>
                      </div>

                      {hasRoute && sampleVehicles.length > 0 && (() => {
                        const maxSeats = Math.max(...sampleVehicles.map((v) => v.vehicle.seats));
                        if (search.passengers <= maxSeats) return null;
                        const cabsNeeded = Math.ceil(search.passengers / maxSeats);
                        const timesLabel =
                          cabsNeeded === 2 ? 'twice' : cabsNeeded === 3 ? 'thrice' : `${cabsNeeded} times`;
                        return (
                          <div className="mt-1 inline-block text-[11px] font-bold text-[#04115C] bg-[#C7D6F5]/40 border border-[#C7D6F5] rounded-lg px-2.5 py-1">
                            Book {cabsNeeded} cabs ({timesLabel}) for {search.passengers} guests • Est. {formatINR(startingFare * cabsNeeded)}
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Bottom Tinted Bar (mobile) / Right Column (desktop): Prominent Price + Crisp CTA */}
                  <div className="pt-2.5 mt-0.5 border-t border-[#E5DFD2] sm:pt-0 sm:mt-0 sm:border-t-0 shrink-0 flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 sm:gap-2">
                    <div className="text-left sm:text-right">
                      <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#6B7280] leading-none mb-0.5">
                        {hasRoute ? 'Starting From' : 'Tariff Rate'}
                      </div>
                      <div className="flex items-baseline gap-1.5 sm:justify-end">
                        {hasRoute ? (
                          <>
                            <span className="text-[19px] sm:text-[22px] font-black text-[#0A0D1C] leading-tight">
                              {formatINR(startingFare)}
                            </span>
                            <span className="text-xs font-semibold text-[#3E4663]">
                              • ₹{perKm}/km
                            </span>
                          </>
                        ) : (
                          <span className="text-[17px] sm:text-[20px] font-black text-[#0A0D1C] leading-tight">
                            From ₹{perKm}/km
                          </span>
                        )}
                      </div>
                      {!hasRoute && (
                        <div className="text-[10px] text-[#8F6507] font-semibold mt-0.5">
                          {search.tripType === 'hourly' ? 'Enter pickup for fare' : 'Enter route for exact fare'}
                        </div>
                      )}
                    </div>

                    <a
                      href={`/fleet?category=${encodeURIComponent(card.category)}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                          e.preventDefault();
                          onOpenFleetCategory(card.category);
                        }
                      }}
                      className="w-[132px] sm:w-[196px] h-9 sm:h-10 px-3 rounded-full font-bold text-xs uppercase tracking-wider text-center inline-flex items-center justify-center bg-gradient-to-r from-[#F4B942] to-[#E5A72C] group-hover:from-[#E5A72C] group-hover:to-[#D99B1C] text-[#020A38] shadow-xs transition-colors whitespace-nowrap shrink-0"
                    >
                      <span className="sm:hidden">View Cabs →</span>
                      <span className="hidden sm:inline">{card.ctaLabel}</span>
                    </a>
                  </div>
                </div>
              );
              })}
            </div>
          )}
        </div>
      ) : (
        /* ── VIEW 2: Separate /fleet Page (Sidebar + Compact 2/3-Col Vehicle Cards) ── */
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-5 sm:pt-10 pb-28 md:pb-20 min-h-[calc(100vh-4rem)]">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3 mb-4 sm:mb-6">
            <div>
              <button
                type="button"
                onClick={onBackToCategories}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#D8D1C4] hover:border-[#1E40B8] hover:text-[#04115C] text-xs font-bold text-[#0A0D1C] shadow-2xs transition-colors cursor-pointer mb-2.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Categories
              </button>
              <h1 className="text-xl sm:text-4xl font-bold text-[#0A0D1C] tracking-tight leading-tight">
                {selectedCategory === 'All' ? 'All Fleet Vehicles' : selectedCategory}
              </h1>
              <p className="text-xs sm:text-sm text-[#3E4663] mt-0.5">
                {routeTitle}
                {hasRoute && search.tripType !== 'hourly' && liveDistanceKm > 0 && ` • ${liveDistanceKm} km`} •{' '}
                {enrichedFleet.length} vehicles available
              </p>
              {!hasRoute && (
                <div className="mt-3 inline-flex flex-wrap items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FEF7E6] border border-[#F4B942]/70 text-xs font-bold text-[#8F6507]">
                  <span>
                    {search.tripType === 'hourly'
                      ? 'Please enter your pickup location to see exact fares and enable booking.'
                      : 'Please enter both pickup and drop locations to see exact fares and enable booking.'}
                  </span>
                  <button
                    type="button"
                    onClick={onBackToCategories}
                    className="px-3 py-1 rounded-full bg-[#F4B942] hover:bg-[#E0A228] text-[#020A38] text-[11px] font-extrabold cursor-pointer transition-colors"
                  >
                    Enter Locations →
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 items-start">
            {/* Desktop Left Sidebar */}
            <aside className="hidden lg:block w-[300px] xl:w-[320px] shrink-0">
              {sidebarContent}
            </aside>

            {/* Right Main Grid */}
            <div className="flex-1 min-w-0 w-full">
              {/* Top Search, Mobile Filter Toggle & Sort Bar */}
              <div className="bg-white rounded-[18px] sm:rounded-[24px] p-2.5 sm:p-4 border border-[#D8D1C4] shadow-sm mb-3 sm:mb-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#99989E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="fleet-vehicle-search"
                    name="vehicleSearch"
                    type="text"
                    value={vehicleSearch}
                    onChange={(e) => setVehicleSearch(e.target.value)}
                    placeholder="Search car (Dzire, Ertiga, Crysta)..."
                    className="w-full h-10 sm:h-11 pl-10 pr-8 rounded-full bg-[#ECE7DC] border border-[#D8D1C4] text-xs text-[#0A0D1C] placeholder:text-[#99989E] focus:bg-white focus:border-[#0A0D1C] focus:outline-none transition-colors"
                  />
                  {vehicleSearch && (
                    <button
                      type="button"
                      onClick={() => setVehicleSearch('')}
                      aria-label="Clear vehicle search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3E4663] hover:text-[#0A0D1C] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen((v) => !v)}
                    className={`lg:hidden flex-1 h-10 px-3.5 rounded-full border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      mobileFiltersOpen
                        ? 'bg-[#1E40B8] text-white border-[#1E40B8]'
                        : 'bg-white text-[#0A0D1C] border-[#D8D1C4]'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Filters{activeFilterChips.length > 0 ? ` (${activeFilterChips.length})` : ''}</span>
                  </button>

                  <div ref={sortRef} className="relative shrink-0">
                    <button
                      id="fleet-sort-by"
                      type="button"
                      onClick={() => setSortMenuOpen((o) => !o)}
                      aria-haspopup="listbox"
                      aria-expanded={sortMenuOpen}
                      className="h-10 sm:h-11 px-3.5 sm:px-4 rounded-full bg-[#ECE7DC] border border-[#D8D1C4] hover:border-[#F4B942] text-xs sm:text-sm font-bold text-[#020A38] shadow-2xs transition-colors inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>
                        {sortBy === 'price_asc'
                          ? 'Lowest Fare'
                          : sortBy === 'rating_desc'
                          ? 'Top Rated'
                          : 'Most Seats'}
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-[#D99B1C] transition-transform ${
                          sortMenuOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {sortMenuOpen && (
                      <div
                        role="listbox"
                        className="absolute right-0 top-full mt-1.5 z-30 w-44 bg-white rounded-xl border border-[#D8D1C4] shadow-2xl overflow-hidden"
                      >
                        <div className="px-3 py-2 bg-[#020A38] text-white text-[10px] font-bold uppercase tracking-wider">
                          Sort Vehicles
                        </div>
                        <div className="p-1.5 space-y-1">
                          {(
                            [
                              { value: 'price_asc', label: 'Lowest Fare' },
                              { value: 'rating_desc', label: 'Top Rated' },
                              { value: 'seats_desc', label: 'Most Seats' },
                            ] as const
                          ).map((opt) => {
                            const active = sortBy === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                role="option"
                                aria-selected={active}
                                onClick={() => {
                                  setSortBy(opt.value);
                                  setSortMenuOpen(false);
                                }}
                                className={`w-full px-2.5 py-2 rounded-lg text-left text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#FEF7E6] text-[#8F6507]'
                                    : 'text-[#020A38] hover:bg-[#ECE7DC]'
                                }`}
                              >
                                <span>{opt.label}</span>
                                {active && <Check className="w-3.5 h-3.5 text-[#D99B1C]" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Collapsible Mobile Filter Drawer */}
              {mobileFiltersOpen && <div className="lg:hidden mb-4">{sidebarContent}</div>}

              {/* Active Filter Chips Bar */}
              {activeFilterChips.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap mb-3 sm:mb-4">
                  <span className="text-[10px] sm:text-[11px] uppercase font-bold text-[#3E4663] tracking-wider mr-0.5">
                    ACTIVE:
                  </span>
                  {activeFilterChips.map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={chip.onClear}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium bg-[#0A0D1C] text-white shadow-xs cursor-pointer hover:bg-[#1E40B8] active:scale-95 transition-all"
                    >
                      <span>{chip.label}</span>
                      <X className="w-3 h-3" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="text-[11px] sm:text-xs font-bold text-[#1E40B8] hover:underline ml-1 cursor-pointer"
                  >
                    Clear all
                  </button>
                </div>
              )}

              {/* Compact 2-Column (mobile) / 3-Column (desktop) Vehicle Cards Grid */}
              {airportToAirportBlocked ? (
                <div className="bg-white rounded-[20px] sm:rounded-[24px] border border-[#C7D6F5] shadow-sm p-6 sm:p-8 text-center">
                  <p className="text-sm sm:text-base font-bold text-[#020A38]">
                    Airport-to-Airport transfers are not available
                  </p>
                  <p className="text-xs text-[#3E4663] mt-1">
                    We do not provide direct airport-to-airport rides (e.g., Chennai Airport to Bengaluru Airport). Please select a city pickup or book under Outstation.
                  </p>
                </div>
              ) : enrichedFleet.length === 0 ? (
                <div className="bg-white rounded-[20px] sm:rounded-[24px] border border-[#D8D1C4] shadow-sm p-6 sm:p-8 text-center">
                  <p className="text-sm sm:text-base font-bold text-[#0A0D1C]">
                    No vehicles match your selected filters.
                  </p>
                  <p className="text-xs text-[#3E4663] mt-1">
                    Try clearing one of the filters to see available cars.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-4 h-[38px] px-5 rounded-full bg-[#F4B942] hover:bg-[#E0A228] text-[#020A38] text-xs font-bold uppercase tracking-wider cursor-pointer transition-all"
                  >
                    Show All Vehicles
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-5 items-start">
                  {enrichedFleet.map(({ vehicle, fare, nonAc, vanPackage }, index) => (
                    <VehicleTiltCard
                      key={vehicle.id}
                      vehicle={vehicle}
                      fare={fare}
                      search={search}
                      hasRoute={hasRoute}
                      index={index}
                      nonAc={nonAc}
                      onToggleNonAc={(val) =>
                        setNonAcByVehicleId((prev) => ({ ...prev, [vehicle.id]: val }))
                      }
                      vanPackage={vanPackage}
                      onSelectVanPackage={(pkg) =>
                        setVanPackageByVehicleId((prev) => ({ ...prev, [vehicle.id]: pkg }))
                      }
                      onSelect={() => {
                        const effectiveVehicle = vehicle.nonAcDiscountPerKm
                          ? {
                              ...vehicle,
                              ac: !nonAc,
                              name: nonAc
                                ? `${vehicle.name} (Non-A/C)`
                                : `${vehicle.name} (A/C)`,
                            }
                          : vehicle;
                        onSelectVehicle(effectiveVehicle, fare);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
