import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Info, Star } from 'lucide-react';
import { VEHICLE_FLEET } from '../data/fleetData';
import type { FareBreakdown, SearchQuery, VehicleCategory, VehicleOption } from '../types/booking';
import { calculateFare, formatINR, isLuxuryAvailable } from '../utils/fareEngine';

interface CabResultsSectionProps {
  search: SearchQuery;
  liveDistanceKm: number;
  onSelectVehicle: (vehicle: VehicleOption, fare: FareBreakdown) => void;
}

const ALL_CATEGORIES: VehicleCategory[] = [
  'All',
  'Hatchback',
  'Sedan',
  'SUV / MUV',
  'Luxury',
  'Tempo Traveller',
];

export const CabResultsSection: React.FC<CabResultsSectionProps> = ({
  search,
  liveDistanceKm,
  onSelectVehicle,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<VehicleCategory>('All');
  const [sortBy, setSortBy] = useState<'price_asc' | 'rating_desc' | 'seats_desc'>('price_asc');
  const [expandedFareId, setExpandedFareId] = useState<string | null>(null);

  const luxuryAllowed = isLuxuryAvailable(search);
  const categories = luxuryAllowed
    ? ALL_CATEGORIES
    : ALL_CATEGORIES.filter((c) => c !== 'Luxury');

  const activeCategory =
    !luxuryAllowed && selectedCategory === 'Luxury' ? 'All' : selectedCategory;

  const enrichedFleet = VEHICLE_FLEET.filter((v) => !v.metroOnly || luxuryAllowed)
    .map((vehicle) => ({
      vehicle,
      fare: calculateFare(vehicle, search, liveDistanceKm),
    }))
    .filter(({ vehicle }) => {
      if (activeCategory !== 'All' && vehicle.category !== activeCategory) return false;
      return vehicle.seats >= search.passengers;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.fare.totalFare - b.fare.totalFare;
      if (sortBy === 'rating_desc') return b.vehicle.rating - a.vehicle.rating;
      return b.vehicle.seats - a.vehicle.seats;
    });

  return (
    <section id="results" className="pt-9 pb-6 sm:pt-12 sm:pb-10 bg-[#F2F2F2] border-b border-[#E7E7E7]">
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6">
        {/* Compact Header + Sort */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="min-w-0">
            <h2 className="font-black text-[16px] sm:text-[22px] text-black truncate">
              {search.tripType === 'hourly'
                ? `Local Cabs • ${search.pickup.split(',')[0]}`
                : `${search.pickup.split(',')[0]} → ${search.drop.split(',')[0]}`}
            </h2>
            <p className="text-[12px] text-[#4A4A4A]">
              {enrichedFleet.length} cabs available • {search.pickupDate}
            </p>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort vehicles"
            className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[11px] sm:text-xs font-semibold text-[#0A0A0A] focus:outline-none cursor-pointer shrink-0"
          >
            <option value="price_asc">Lowest Fare</option>
            <option value="rating_desc">Top Rated</option>
            <option value="seats_desc">Most Seats</option>
          </select>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-3">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                    : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#0A0A0A]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Compact Cab List (horizontal on mobile & desktop!) */}
        {enrichedFleet.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 text-center">
            <p className="font-semibold text-sm text-[#0A0A0A]">
              No vehicles match {search.passengers} guests in {activeCategory}.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="mt-2.5 px-4 py-1.5 rounded-lg bg-[#DC2626] text-white text-xs font-semibold cursor-pointer"
            >
              Show All
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {enrichedFleet.map(({ vehicle, fare }) => {
              const isExpanded = expandedFareId === vehicle.id;
              return (
                <div
                  key={vehicle.id}
                  className="bg-white rounded-xl border border-[#E2E8F0] hover:border-[#DC2626]/60 transition-colors overflow-hidden"
                >
                  <div className="p-2.5 sm:p-4 flex items-center gap-3 sm:gap-5">
                    {/* Compact Thumbnail */}
                    <div className="w-20 h-16 sm:w-36 sm:h-24 rounded-lg overflow-hidden bg-[#F1F5F9] shrink-0">
                      <img
                        src={vehicle.imageUrl}
                        alt={vehicle.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#DC2626]">
                          {vehicle.category}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#475569]">
                          <Star className="w-3 h-3 fill-[#DC2626] text-[#DC2626]" />
                          {vehicle.rating}
                        </span>
                      </div>

                      <h3 className="font-black text-[15px] sm:text-[18px] text-black truncate">
                        {vehicle.name}
                      </h3>
                      <p className="text-[12px] text-[#4A4A4A] truncate">
                        {vehicle.models}
                      </p>
                      <p className="text-[12px] text-[#4A4A4A] mt-0.5 truncate">
                        {vehicle.seats} Seats • {vehicle.bags} Bags • AC
                      </p>
                    </div>

                    {/* Price + Book */}
                    <div className="text-right shrink-0 flex flex-col items-end gap-1">
                      <div>
                        <div className="font-black text-[18px] sm:text-[24px] text-black leading-tight">
                          {formatINR(fare.totalFare)}
                        </div>
                        <div className="text-[11px] text-[#4A4A4A]">
                          ₹{fare.perKmRate}/km
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectVehicle(vehicle, fare)}
                        className="px-4 py-1.5 sm:px-5 sm:py-2 rounded-full bg-[#DC2626] hover:bg-[#991B1B] text-white font-bold text-[12px] sm:text-[13px] transition-colors cursor-pointer"
                      >
                        BOOK NOW
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpandedFareId(isExpanded ? null : vehicle.id)}
                        className="text-[10px] sm:text-[11px] font-medium text-[#64748B] hover:text-[#0A0A0A] flex items-center gap-0.5 cursor-pointer"
                      >
                        <span>{isExpanded ? 'Hide' : 'Details'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Fare Breakdown */}
                  {isExpanded && (
                    <div className="bg-[#F8FAFC] border-t border-[#E2E8F0] px-3 sm:px-4 py-2.5 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                      <div>
                        <span className="text-[#64748B]">Base ({fare.billableKm} km)</span>
                        <div className="font-semibold text-[#0A0A0A]">
                          {formatINR(fare.baseFare)}
                        </div>
                      </div>
                      <div>
                        <span className="text-[#64748B]">Driver Bata</span>
                        <div className="font-semibold text-[#0A0A0A]">
                          {fare.driverBata > 0 ? formatINR(fare.driverBata) : 'Included'}
                        </div>
                      </div>
                      <div>
                        <span className="text-[#64748B]">Est. Tolls</span>
                        <div className="font-semibold text-[#0A0A0A]">
                          {fare.estimatedTollAndPermit > 0
                            ? formatINR(fare.estimatedTollAndPermit)
                            : 'At actuals'}
                        </div>
                      </div>
                      <div>
                        <span className="text-[#64748B]">GST (5%)</span>
                        <div className="font-semibold text-[#0A0A0A]">
                          {formatINR(fare.gstAmount)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Metro / Local Luxury Availability Notice */}
        {!luxuryAllowed && (
          <div className="mt-3 flex items-start gap-2 text-[11px] text-[#64748B]">
            <Info className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5" />
            <span>
              Luxury fleet (Mercedes / BMW) is available only for Local & Metro City routes (Chennai, Bengaluru, Kochi, Hyderabad, Coimbatore).
            </span>
          </div>
        )}
      </div>
    </section>
  );
};
