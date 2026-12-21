import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bus,
  Calendar,
  Car,
  Cog,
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
import { calculateFare, formatINR } from '../utils/fareEngine';

interface CabResultsSectionProps {
  search: SearchQuery;
  liveDistanceKm: number;
  activeFleetCategory: VehicleCategory | null;
  onOpenFleetCategory: (category: VehicleCategory) => void;
  onBackToCategories: () => void;
  onSelectVehicle: (vehicle: VehicleOption, fare: FareBreakdown) => void;
}

type TransmissionFilter = 'All' | 'Manual' | 'Automatic';
type FuelFilter = 'All' | 'Petrol' | 'Diesel' | 'Hybrid' | 'CNG';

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
  index: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onSelect: () => void;
}

const VehicleTiltCard: React.FC<VehicleTiltCardProps> = ({
  vehicle,
  fare,
  search,
  index,
  isExpanded,
  onToggleExpand,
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
  const whatsappText = encodeURIComponent(
    `Hello Journey Car Rentals, I want to book ${vehicle.name} (${vehicle.models}) for ${
      search.tripType === 'hourly'
        ? `Local Hourly Rental in ${search.pickup}`
        : `${search.pickup} → ${search.drop}`
    } on ${search.pickupDate}. Estimated fare: ${formatINR(fare.totalFare)}.`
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

        <div className="group bg-white border border-[#DFDCE8] hover:border-[#212121] rounded-[18px] sm:rounded-[24px] overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full">
          {/* Top Vehicle Image Area */}
          <div className="relative aspect-[16/10] overflow-hidden bg-[#F6F5FA] select-none border-b border-[#DFDCE8]/50">
            {vehicle.imageUrl ? (
              <img
                src={vehicle.imageUrl}
                alt={vehicle.name}
                loading="lazy"
                className="w-full h-full object-contain bg-white transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-[#F6F5FA] text-[#99989E]">
                <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-white border border-[#DFDCE8] flex items-center justify-center shadow-2xs">
                  {isVanCategory ? (
                    <Bus className="w-5 h-5 sm:w-7 sm:h-7 text-[#6F6E73]" />
                  ) : (
                    <Car className="w-5 h-5 sm:w-7 sm:h-7 text-[#6F6E73]" />
                  )}
                </div>
                <span className="text-[10px] sm:text-[11px] font-semibold tracking-wide text-[#6F6E73]">
                  Image coming soon
                </span>
              </div>
            )}

            {/* Category Badge */}
            <span className="absolute top-2 left-2 sm:top-3.5 sm:left-3.5 bg-white/95 backdrop-blur-xs text-[#212121] border border-[#DFDCE8] rounded-full px-2 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.45px] shadow-xs">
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
            <div className="flex items-center justify-between gap-1.5">
              <h3 className="text-[13px] sm:text-[18px] font-bold leading-[1.3] text-[#212121] truncate">
                {vehicle.name}
              </h3>
              <button
                type="button"
                onClick={onToggleExpand}
                title={isExpanded ? 'Hide fare breakdown' : 'View fare breakdown'}
                aria-label={isExpanded ? 'Hide fare breakdown' : 'View fare breakdown'}
                className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                  isExpanded
                    ? 'bg-[#DC2626] text-white border-[#DC2626]'
                    : 'bg-[#F6F5FA] border-[#DFDCE8] text-[#6F6E73] group-hover:bg-[#212121] group-hover:text-white group-hover:border-[#212121]'
                }`}
              >
                <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
            </div>

            <p className="text-[10px] sm:text-xs text-[#6F6E73] truncate">{vehicle.models}</p>

            {/* Spec Pills */}
            <div className="flex items-center flex-wrap gap-1 sm:gap-1.5 text-[10px] sm:text-[11px] text-[#6F6E73] font-medium pt-0.5">
              <span className="inline-flex items-center gap-0.5 sm:gap-1 bg-[#F6F5FA] border border-[#DFDCE8]/70 rounded-[14px] sm:rounded-[20px] px-1.5 py-0.5 sm:px-2 sm:py-1 whitespace-nowrap">
                <Fuel className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#DC2626] shrink-0" />
                {vehicle.fuel}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 bg-[#F6F5FA] border border-[#DFDCE8]/70 rounded-[20px] px-2 py-1 whitespace-nowrap">
                <Cog className="w-3 h-3 text-[#212121] shrink-0" />
                {vehicle.transmission}
              </span>
              <span className="inline-flex items-center gap-0.5 sm:gap-1 bg-[#F6F5FA] border border-[#DFDCE8]/70 rounded-[14px] sm:rounded-[20px] px-1.5 py-0.5 sm:px-2 sm:py-1 whitespace-nowrap">
                <Users className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#212121] shrink-0" />
                {seatsDisplay}
              </span>
            </div>

            {underCapacity && (
              <div className="text-[10px] sm:text-[11px] font-semibold text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-full px-2 py-0.5 inline-flex items-center gap-1">
                Max {vehicle.seats} guests
              </div>
            )}

            {/* Expandable Fare Breakdown */}
            {isExpanded && (
              <div className="mt-1.5 p-2.5 sm:p-3 rounded-[14px] sm:rounded-[16px] bg-[#F6F5FA] border border-[#DFDCE8] grid grid-cols-2 gap-1.5 sm:gap-2 text-[10px] sm:text-[11px]">
                <div>
                  <span className="text-[#6F6E73]">Base ({fare.billableKm} km)</span>
                  <div className="font-bold text-[#212121]">{formatINR(fare.baseFare)}</div>
                </div>
                <div>
                  <span className="text-[#6F6E73]">Driver Bata</span>
                  <div className="font-bold text-[#212121]">
                    {fare.driverBata > 0 ? formatINR(fare.driverBata) : 'Included'}
                  </div>
                </div>
                <div>
                  <span className="text-[#6F6E73]">Est. Tolls</span>
                  <div className="font-bold text-[#212121]">
                    {fare.estimatedTollAndPermit > 0
                      ? formatINR(fare.estimatedTollAndPermit)
                      : 'At actuals'}
                  </div>
                </div>
                <div>
                  <span className="text-[#6F6E73]">GST (5%)</span>
                  <div className="font-bold text-[#212121]">{formatINR(fare.gstAmount)}</div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Rate & Action Footer */}
          <div className="p-2.5 sm:p-5 border-t border-[#DFDCE8] bg-[#F6F5FA] space-y-2 sm:space-y-3">
            <div className="flex items-center justify-between gap-1.5">
              <div className="min-w-0">
                <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.5px] text-[#6F6E73] leading-none mb-0.5 sm:mb-1">
                  {getRateLabel(search.tripType)}
                </div>
                <div className="flex items-baseline gap-1 flex-wrap">
                  <span className="text-[14px] sm:text-[20px] font-extrabold text-[#212121] leading-tight">
                    {formatINR(fare.totalFare)}
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-normal text-[#6F6E73]">
                    ₹{fare.perKmRate}/km
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onSelect}
                className="h-[32px] sm:h-[40px] px-2.5 sm:px-5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] active:bg-[#991B1B] active:scale-95 text-white text-[10px] sm:text-xs font-bold uppercase tracking-[0.5px] shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="sm:hidden">Book</span>
                <span className="hidden sm:inline">Book Now →</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:gap-2 pt-1.5 sm:pt-2.5 border-t border-[#DFDCE8]/60">
              <a
                href={`https://wa.me/919566667165?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-[28px] sm:h-[34px] px-2 sm:px-3 rounded-full bg-[#EBF7EE] hover:bg-[#25D366] text-[#1E7E34] hover:text-white border border-[#C3E6CB] hover:border-[#25D366] text-[10px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 shadow-2xs transition-all active:scale-95"
              >
                <MessageCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>WhatsApp</span>
              </a>
              <a
                href="tel:+919566667165"
                className="h-[28px] sm:h-[34px] px-2 sm:px-3 rounded-full bg-white hover:bg-[#212121] text-[#212121] hover:text-white border border-[#DFDCE8] text-[10px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 shadow-2xs transition-all active:scale-95"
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
  const [transmissionFilter, setTransmissionFilter] = useState<TransmissionFilter>('All');
  const [fuelFilter, setFuelFilter] = useState<FuelFilter>('All');
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [sortBy, setSortBy] = useState<'price_asc' | 'rating_desc' | 'seats_desc'>('price_asc');
  const [expandedFareId, setExpandedFareId] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync local filter state when navigating into /fleet?category=...
  useEffect(() => {
    if (activeFleetCategory !== null) {
      setSelectedCategory(activeFleetCategory);
      setTransmissionFilter('All');
      setFuelFilter('All');
      setVehicleSearch('');
      setExpandedFareId(null);
      setMobileFiltersOpen(false);
    }
  }, [activeFleetCategory]);

  const allEnriched = useMemo(
    () =>
      VEHICLE_FLEET.map((vehicle) => ({
        vehicle,
        fare: calculateFare(vehicle, search, liveDistanceKm),
      })),
    [search, liveDistanceKm]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: VEHICLE_FLEET.length };
    for (const card of CATEGORY_CARDS) {
      counts[card.category] = VEHICLE_FLEET.filter((v) => v.category === card.category).length;
    }
    return counts;
  }, []);

  const enrichedFleet = useMemo(() => {
    const q = vehicleSearch.trim().toLowerCase();
    return allEnriched
      .filter(({ vehicle }) => {
        if (selectedCategory !== 'All' && vehicle.category !== selectedCategory) return false;
        if (transmissionFilter !== 'All' && vehicle.transmission !== transmissionFilter) return false;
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
        if (sortBy === 'price_asc') return a.fare.totalFare - b.fare.totalFare;
        if (sortBy === 'rating_desc') return b.vehicle.rating - a.vehicle.rating;
        return b.vehicle.seats - a.vehicle.seats;
      });
  }, [allEnriched, selectedCategory, transmissionFilter, fuelFilter, vehicleSearch, sortBy]);

  const activeFilterChips: Array<{ key: string; label: string; onClear: () => void }> = [];
  if (selectedCategory !== 'All') {
    activeFilterChips.push({
      key: 'category',
      label: selectedCategory,
      onClear: () => setSelectedCategory('All'),
    });
  }
  if (transmissionFilter !== 'All') {
    activeFilterChips.push({
      key: 'transmission',
      label: transmissionFilter,
      onClear: () => setTransmissionFilter('All'),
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
    setTransmissionFilter('All');
    setFuelFilter('All');
    setVehicleSearch('');
  };

  const routeTitle =
    search.tripType === 'hourly'
      ? `Local Hourly • ${search.pickup.split(',')[0]}`
      : `${search.pickup.split(',')[0]} → ${search.drop.split(',')[0]}`;

  const sidebarContent = (
    <div className="w-full bg-white border border-[#DFDCE8] rounded-[20px] sm:rounded-[24px] p-4 sm:p-6 shadow-sm lg:sticky lg:top-24 space-y-4 sm:space-y-5">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#DFDCE8]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#DC2626] text-white flex items-center justify-center shrink-0">
            <Filter className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#212121] leading-tight">Refine Fleet</div>
            <div className="text-[11px] font-normal text-[#6F6E73]">
              {enrichedFleet.length} vehicles available
            </div>
          </div>
        </div>
        {activeFilterChips.length > 0 && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#DC2626] text-[11px] font-bold px-3 py-1 rounded-full transition-colors cursor-pointer"
          >
            Reset ({activeFilterChips.length})
          </button>
        )}
      </div>

      {/* Dates & Trip Summary */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#6F6E73] uppercase tracking-wider inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            Dates &amp; Route
          </span>
          <span className="bg-[#DC2626] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize">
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
            <div className="h-9 sm:h-10 px-3 rounded-full border border-[#DFDCE8] bg-[#F6F5FA] text-xs font-bold text-[#212121] flex items-center justify-between">
              <span>{formatShortDate(search.pickupDate)}</span>
              <Calendar className="w-3.5 h-3.5 text-[#6F6E73]" />
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-[#99989E] mb-1 pl-1">
              {search.tripType === 'roundtrip' ? 'Return' : 'Guests'}
            </div>
            <div className="h-9 sm:h-10 px-3 rounded-full border border-[#DFDCE8] bg-[#F6F5FA] text-xs font-bold text-[#212121] flex items-center justify-between">
              <span>
                {search.tripType === 'roundtrip'
                  ? formatShortDate(search.returnDate)
                  : `${search.passengers} Guests`}
              </span>
              <Users className="w-3.5 h-3.5 text-[#6F6E73]" />
            </div>
          </div>
        </div>
      </div>

      {/* Pickup Hub */}
      <div className="space-y-1.5">
        <div className="text-xs font-bold text-[#6F6E73] uppercase tracking-wider inline-flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#DC2626]" />
          Pickup Hub
        </div>
        <div className="h-11 px-4 rounded-[20px] bg-[#F6F5FA] border border-[#DFDCE8] text-xs sm:text-sm font-medium text-[#212121] flex items-center shadow-2xs truncate">
          <span className="truncate">{search.pickup}</span>
        </div>
      </div>

      {/* Vehicle Class List */}
      <div className="space-y-1.5">
        <div className="text-xs font-bold text-[#6F6E73] uppercase tracking-wider mb-2">
          Vehicle Class
        </div>
        <button
          type="button"
          onClick={() => setSelectedCategory('All')}
          className={`w-full flex items-center justify-between px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            selectedCategory === 'All'
              ? 'bg-[#212121] text-white shadow-2xs'
              : 'bg-transparent text-[#212121] hover:bg-[#F6F5FA]'
          }`}
        >
          <span>All Fleet Vehicles</span>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              selectedCategory === 'All'
                ? 'bg-[#DC2626] text-white'
                : 'bg-[#F6F5FA] text-[#6F6E73]'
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
                  ? 'bg-[#212121] text-white shadow-2xs'
                  : 'bg-transparent text-[#212121] hover:bg-[#F6F5FA]'
              }`}
            >
              <span className="truncate">{card.title}</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  active ? 'bg-[#DC2626] text-white' : 'bg-[#F6F5FA] text-[#6F6E73]'
                }`}
              >
                {categoryCounts[card.category] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Transmission Toggle */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-[#6F6E73] uppercase tracking-wider inline-flex items-center gap-1.5">
          <Cog className="w-3.5 h-3.5" />
          Transmission
        </div>
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-full bg-[#F6F5FA] border border-[#DFDCE8]">
          {(['All', 'Manual', 'Automatic'] as TransmissionFilter[]).map((opt) => {
            const active = transmissionFilter === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setTransmissionFilter(opt)}
                className={`h-[28px] px-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#212121] text-white shadow-2xs'
                    : 'bg-transparent text-[#6F6E73] hover:text-[#212121]'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fuel Type Toggle */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-[#6F6E73] uppercase tracking-wider inline-flex items-center gap-1.5">
          <Fuel className="w-3.5 h-3.5" />
          Fuel Type
        </div>
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[20px] bg-[#F6F5FA] border border-[#DFDCE8]">
          {(['All', 'Petrol', 'Diesel', 'Hybrid', 'CNG'] as FuelFilter[]).map((opt) => {
            const active = fuelFilter === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setFuelFilter(opt)}
                className={`h-[28px] px-2 rounded-[16px] text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#212121] text-white shadow-2xs'
                    : 'bg-transparent text-[#6F6E73] hover:text-[#212121]'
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
      className="scroll-mt-20 font-urbanist bg-[#F6F5FA] text-[#212121] border-b border-[#DFDCE8]"
    >
      {activeFleetCategory === null ? (
        /* ── VIEW 1: Category Showcase Cards ── */
        <div className="py-7 sm:py-16 px-3 sm:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-5 sm:mb-12 space-y-1.5 sm:space-y-2">
            <h2 className="text-xl sm:text-4xl font-bold text-[#212121] tracking-tight leading-tight">
              Choose The Vehicle You Need
            </h2>
            <p className="text-[#6F6E73] text-xs sm:text-base font-normal">
              Explore TN, KL, KA, AP &amp; PY with verified chauffeur-driven cabs.
            </p>
            <div className="pt-1.5 flex flex-wrap items-center justify-center gap-2 text-[11px] sm:text-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#DFDCE8] text-[#212121] font-semibold shadow-2xs">
                <MapPin className="w-3.5 h-3.5 text-[#DC2626]" />
                {routeTitle}
                {search.tripType !== 'hourly' && (
                  <span className="text-[#6F6E73] font-normal">• {liveDistanceKm} km</span>
                )}
              </span>
              <button
                type="button"
                onClick={() => onOpenFleetCategory('All')}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA] font-bold transition-colors cursor-pointer"
              >
                View All {VEHICLE_FLEET.length} Vehicles →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6 items-stretch">
            {CATEGORY_CARDS.map((card) => {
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
                  className="group rounded-[18px] sm:rounded-[24px] p-3 sm:p-6 flex flex-col justify-between shadow-sm border border-[#DFDCE8] bg-white text-[#212121] h-full hover:border-[#212121] transition-colors cursor-pointer text-left"
                >
                  <div>
                    {/* Top Row: Star Rating + Red Badge */}
                    <div className="flex items-center justify-between min-h-[22px] sm:min-h-[26px] mb-1">
                      <div className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[#DC2626]">
                        <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-[#DC2626] text-[#DC2626]" />
                        <span className="text-[#212121] font-medium">{card.rating}</span>
                      </div>
                      {card.badge ? (
                        <span className="bg-[#DC2626] text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                          {card.badge}
                        </span>
                      ) : (
                        <span className="text-[10px] sm:text-[11px] font-medium text-[#6F6E73]">
                          {sampleVehicles.length} Models
                        </span>
                      )}
                    </div>

                    {/* Side-Profile Vehicle Image */}
                    <div className="relative h-24 sm:h-52 lg:h-56 w-full flex items-center justify-center my-1.5 sm:my-3 px-0.5 sm:px-1">
                      <img
                        src={card.imageUrl}
                        alt={card.title}
                        width={300}
                        height={224}
                        loading="lazy"
                        decoding="async"
                        className={`max-h-full max-w-full w-auto h-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105 ${
                          card.category === 'Force Urbania / Tempo Traveller'
                            ? 'brightness-[1.06] contrast-[1.06]'
                            : ''
                        }`}
                      />
                    </div>

                    {/* Bottom Info Row */}
                    <div className="mt-2 sm:mt-4 flex flex-col sm:grid sm:grid-cols-12 gap-1 sm:gap-2 items-start text-left">
                      <div className="sm:col-span-7 sm:pr-1 w-full">
                        <h3 className="text-[13px] sm:text-base font-bold leading-tight text-[#212121] sm:min-h-[2.5rem] flex items-start">
                          {card.title}
                        </h3>
                        <div className="text-xs sm:text-sm font-bold mt-0.5 sm:mt-1 text-[#212121]">
                          From {formatINR(startingFare)}{' '}
                          <span className="text-[10px] sm:text-[11px] font-normal text-[#6F6E73]">
                            (₹{perKm}/km)
                          </span>
                        </div>
                      </div>
                      <div className="sm:col-span-5 flex sm:block items-center gap-2 sm:space-y-1 sm:text-right w-full">
                        <div className="text-[10px] sm:text-xs font-normal flex items-center sm:justify-end gap-1 text-[#6F6E73]">
                          <Users className="w-3 h-3 text-[#212121] shrink-0" />
                          <span>{card.seatsLabel}</span>
                        </div>
                        <div className="text-[10px] sm:text-xs font-normal hidden sm:flex items-center justify-end gap-1.5 text-[#6F6E73]">
                          <Snowflake className="w-3 h-3 text-[#212121] shrink-0" />
                          <span>Air Conditioner</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CTA Pill */}
                  <div className="pt-2.5 sm:pt-4 mt-1.5 sm:mt-2">
                    <span className="w-full h-[34px] sm:h-[40px] rounded-full font-semibold text-[10px] sm:text-xs uppercase tracking-wider text-center flex items-center justify-center bg-[#212121] group-hover:bg-[#DC2626] text-white shadow-sm transition-colors">
                      {card.ctaLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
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
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#DFDCE8] hover:border-[#DC2626] hover:text-[#DC2626] text-xs font-bold text-[#212121] shadow-2xs transition-colors cursor-pointer mb-2.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Categories
              </button>
              <h1 className="text-xl sm:text-4xl font-bold text-[#212121] tracking-tight leading-tight">
                {selectedCategory === 'All' ? 'All Fleet Vehicles' : selectedCategory}
              </h1>
              <p className="text-xs sm:text-sm text-[#6F6E73] mt-0.5">
                {routeTitle}
                {search.tripType !== 'hourly' && ` • ${liveDistanceKm} km`} •{' '}
                {enrichedFleet.length} vehicles available
              </p>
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
              <div className="bg-white rounded-[18px] sm:rounded-[24px] p-2.5 sm:p-4 border border-[#DFDCE8] shadow-sm mb-3 sm:mb-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#99989E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="fleet-vehicle-search"
                    name="vehicleSearch"
                    type="text"
                    value={vehicleSearch}
                    onChange={(e) => setVehicleSearch(e.target.value)}
                    placeholder="Search car (Dzire, Ertiga, Crysta)..."
                    className="w-full h-10 sm:h-11 pl-10 pr-8 rounded-full bg-[#F6F5FA] border border-[#DFDCE8] text-xs text-[#212121] placeholder:text-[#99989E] focus:bg-white focus:border-[#212121] focus:outline-none transition-colors"
                  />
                  {vehicleSearch && (
                    <button
                      type="button"
                      onClick={() => setVehicleSearch('')}
                      aria-label="Clear vehicle search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6F6E73] hover:text-[#212121] cursor-pointer"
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
                        ? 'bg-[#DC2626] text-white border-[#DC2626]'
                        : 'bg-[#F6F5FA] text-[#212121] border-[#DFDCE8]'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Filters{activeFilterChips.length > 0 ? ` (${activeFilterChips.length})` : ''}</span>
                  </button>

                  <select
                    id="fleet-sort-by"
                    name="sortBy"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    aria-label="Sort vehicles"
                    className="h-10 sm:h-11 px-3 sm:px-4 rounded-full sm:rounded-[20px] bg-[#F6F5FA] border border-[#DFDCE8] hover:border-[#212121] text-xs sm:text-sm font-medium text-[#212121] shadow-2xs focus:outline-none cursor-pointer shrink-0"
                  >
                    <option value="price_asc">Lowest Fare</option>
                    <option value="rating_desc">Top Rated</option>
                    <option value="seats_desc">Most Seats</option>
                  </select>
                </div>
              </div>

              {/* Collapsible Mobile Filter Drawer */}
              {mobileFiltersOpen && <div className="lg:hidden mb-4">{sidebarContent}</div>}

              {/* Active Filter Chips Bar */}
              {activeFilterChips.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap mb-3 sm:mb-4">
                  <span className="text-[10px] sm:text-[11px] uppercase font-bold text-[#6F6E73] tracking-wider mr-0.5">
                    ACTIVE:
                  </span>
                  {activeFilterChips.map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={chip.onClear}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium bg-[#212121] text-white shadow-xs cursor-pointer hover:bg-[#DC2626] active:scale-95 transition-all"
                    >
                      <span>{chip.label}</span>
                      <X className="w-3 h-3" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="text-[11px] sm:text-xs font-bold text-[#DC2626] hover:underline ml-1 cursor-pointer"
                  >
                    Clear all
                  </button>
                </div>
              )}

              {/* Compact 2-Column (mobile) / 3-Column (desktop) Vehicle Cards Grid */}
              {enrichedFleet.length === 0 ? (
                <div className="bg-white rounded-[20px] sm:rounded-[24px] border border-[#DFDCE8] shadow-sm p-6 sm:p-8 text-center">
                  <p className="text-sm sm:text-base font-bold text-[#212121]">
                    No vehicles match your selected filters.
                  </p>
                  <p className="text-xs text-[#6F6E73] mt-1">
                    Try clearing one of the filters to see available cars.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-4 h-[38px] px-5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-all"
                  >
                    Show All Vehicles
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-5 items-start">
                  {enrichedFleet.map(({ vehicle, fare }, index) => (
                    <VehicleTiltCard
                      key={vehicle.id}
                      vehicle={vehicle}
                      fare={fare}
                      search={search}
                      index={index}
                      isExpanded={expandedFareId === vehicle.id}
                      onToggleExpand={() =>
                        setExpandedFareId(expandedFareId === vehicle.id ? null : vehicle.id)
                      }
                      onSelect={() => onSelectVehicle(vehicle, fare)}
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
