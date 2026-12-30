import React, { useState, useRef, useEffect } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  ChevronDown,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Plus,
  X,
} from 'lucide-react';
import { SOUTH_INDIA_AIRPORTS } from '../data/fleetData';
import type { HourlyPackage, RouteDistanceResult, SearchQuery, TripType } from '../types/booking';
import {
  detectInterstateStates,
  getGoogleMapsUrl,
  isAirportToAirportTrip,
  isSameCityTrip,
} from '../utils/fareEngine';
import {
  formatDuration,
  getCachedCoordinates,
  registerPlaceCoordinates,
  reverseGeocodeCoordinates,
  searchPlaces,
} from '../utils/orsDistance';
import type { PlaceSuggestion } from '../utils/orsDistance';
import { MapPinModal } from './MapPinModal';
import {
  ThemedDatePicker,
  ThemedGuestsPicker,
  ThemedPackagePicker,
  ThemedTimePicker,
} from './ThemedPickers';

interface HeroSearchWidgetProps {
  search: SearchQuery;
  routeDistance: RouteDistanceResult;
  isCalculatingDistance: boolean;
  isServiceAvailable?: boolean;
  onChangeSearch: (next: SearchQuery) => void;
  onSubmitSearch: () => void;
}

type ActivePopover =
  | 'pickup'
  | 'drop'
  | 'stop-0'
  | 'stop-1'
  | 'stop-2'
  | 'departure'
  | 'return'
  | 'guests'
  | 'package'
  | 'time'
  | null;

const TRIP_TABS: { id: TripType; label: string }[] = [
  { id: 'oneway', label: 'Outstation One-Way' },
  { id: 'roundtrip', label: 'Outstation Round-Trip' },
  { id: 'airport', label: 'Airport Transfers' },
  { id: 'hourly', label: 'Hourly Rentals' },
];

const PICKUP_TIMES = [
  '05:00 AM',
  '06:00 AM',
  '08:00 AM',
  '10:00 AM',
  '12:00 PM',
  '02:00 PM',
  '04:30 PM',
  '07:00 PM',
  '09:30 PM',
];

const HOURLY_OPTIONS: { value: HourlyPackage; label: string; sub: string }[] = [
  { value: '4hr_40km', label: '4 Hrs', sub: '40 Kms (Cars)' },
  { value: '8hr_80km', label: '8 Hrs', sub: '80 Kms (Cars)' },
  { value: '12hr_120km', label: '12 Hrs', sub: '120 Kms (Cars)' },
  { value: '5hr_50km', label: '5 Hrs', sub: '50 Kms (Tempo / Urbania)' },
  { value: '10hr_100km', label: '10 Hrs', sub: '100 Kms (Tempo / Urbania)' },
];

function formatMmtDate(isoDate: string): { dayNum: string; monthYear: string; weekday: string } {
  if (!isoDate) return { dayNum: '--', monthYear: '', weekday: '' };
  const d = new Date(`${isoDate}T00:00:00`);
  if (isNaN(d.getTime())) return { dayNum: '--', monthYear: '', weekday: '' };
  const dayNum = String(d.getDate());
  const month = d.toLocaleString('en-US', { month: 'short' });
  const year = String(d.getFullYear()).slice(-2);
  const weekday = d.toLocaleString('en-US', { weekday: 'long' });
  return { dayNum, monthYear: `${month}'${year}`, weekday };
}

export const HeroSearchWidget: React.FC<HeroSearchWidgetProps> = ({
  search,
  routeDistance,
  isCalculatingDistance,
  onChangeSearch,
  onSubmitSearch,
}) => {
  const [activePopover, setActivePopover] = useState<ActivePopover>(null);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [isSearchingPlaces, setIsSearchingPlaces] = useState(false);
  const [gpsModalOpen, setGpsModalOpen] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<'prompt' | 'detecting' | 'error'>('prompt');
  const [gpsErrorMsg, setGpsErrorMsg] = useState('');
  const [mapPinTarget, setMapPinTarget] = useState<'pickup' | 'drop' | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setActivePopover(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const isStop = activePopover?.startsWith('stop-');
    if (activePopover !== 'pickup' && activePopover !== 'drop' && !isStop) return;

    // For Airport Transfers TO field: only show TN, KL, KA, AP, PY airports
    if (activePopover === 'drop' && search.tripType === 'airport') {
      const q = search.drop.trim().toLowerCase();
      const airportMatches = SOUTH_INDIA_AIRPORTS.filter((a) =>
        `${a.name} ${a.city} ${a.state} ${a.code ?? ''}`.toLowerCase().includes(q)
      ).map((a) => ({
        id: a.id,
        label: a.name,
        subLabel: `${a.state} • Airport`,
        coordinates: [a.lng, a.lat] as [number, number],
        isMetro: a.isMetro,
      }));
      setSuggestions(airportMatches);
      setIsSearchingPlaces(false);
      return;
    }

    const stopIdx = isStop ? Number(activePopover?.split('-')[1]) : -1;
    const query =
      activePopover === 'pickup'
        ? search.pickup
        : activePopover === 'drop'
        ? search.drop
        : (search.stops?.[stopIdx] ?? '');
    const controller = new AbortController();

    const timer = window.setTimeout(() => {
      setIsSearchingPlaces(true);
      searchPlaces(query, controller.signal)
        .then((res) => {
          if (!controller.signal.aborted) {
            setSuggestions(res);
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setIsSearchingPlaces(false);
          }
        });
    }, 200);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [activePopover, search.pickup, search.drop, search.stops]);

  const mapsUrl = getGoogleMapsUrl(search.pickup, search.drop);
  const sameCityDetected = isSameCityTrip(search.pickup, search.drop, routeDistance.distanceKm);
  const airportToAirportBlocked = isAirportToAirportTrip(search);
  const interstateStates = detectInterstateStates(search);
  const pickupFmt = formatMmtDate(search.pickupDate);
  const returnFmt = formatMmtDate(search.returnDate);

  const pickupCity = search.pickup ? search.pickup.split(',')[0] : '';
  const pickupSub = !search.pickup
    ? 'Select pickup city'
    : search.pickup.includes(',')
    ? search.pickup.split(',').slice(1).join(',').trim()
    : 'India';

  const dropCity = search.drop ? search.drop.split(',')[0] : '';
  const dropSub = !search.drop
    ? search.tripType === 'airport'
      ? 'Airports in TN, KL, KA, AP, PY'
      : 'Select drop city'
    : search.drop.includes(',')
    ? search.drop.split(',').slice(1).join(',').trim()
    : 'India';

  const handleSwap = () => {
    onChangeSearch({
      ...search,
      pickup: search.drop,
      drop: search.pickup,
    });
  };

  const handleSelectSuggestion = (field: 'pickup' | 'drop', item: PlaceSuggestion) => {
    registerPlaceCoordinates(item.label, item.coordinates);
    onChangeSearch({ ...search, [field]: item.label });
    setActivePopover(null);
  };

  const openGpsPopup = () => {
    setActivePopover(null);
    setGpsErrorMsg('');
    setGpsStatus('prompt');
    setGpsModalOpen(true);
  };

  const detectCurrentLocation = () => {
    if (!('geolocation' in navigator)) {
      setGpsStatus('error');
      setGpsErrorMsg('Geolocation is not supported by your browser.');
      return;
    }

    setGpsStatus('detecting');
    setGpsErrorMsg('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const place = await reverseGeocodeCoordinates(latitude, longitude);
        registerPlaceCoordinates(place.label, place.coordinates);
        onChangeSearch({ ...search, pickup: place.label });
        setGpsModalOpen(false);
      },
      (err) => {
        setGpsStatus('error');
        if (err.code === err.PERMISSION_DENIED) {
          setGpsErrorMsg(
            'Location permission is turned off. Please enable Location / GPS in your browser or device settings and tap Retry.'
          );
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setGpsErrorMsg(
            'Unable to detect GPS signal. Please turn on device Location / GPS and try again.'
          );
        } else {
          setGpsErrorMsg('Location request timed out. Please check your GPS and retry.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const currentHourly =
    HOURLY_OPTIONS.find((o) => o.value === search.hourlyPackage) ?? HOURLY_OPTIONS[1];

  return (
    <section
      id="search-cabs"
      className="relative bg-cover bg-center pt-5 pb-11 sm:pt-8 sm:pb-14"
      style={{ backgroundImage: "url('/hero-ghat-v2.webp')" }}
    >
      {/* Soft Royal Cobalt editorial scrim letting ghat road shine through into Warm Bone */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#020A38]/70 via-[#04115C]/40 to-white"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-3.5 sm:px-6">
        {/* Top Tagline Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-[#ECE7DC]">
          <div>
            <h1 className="text-[17px] sm:text-[24px] font-bold font-display tracking-tight drop-shadow-[0_2px_8px_rgba(2,10,56,0.65)]">
              Online Car Booking — Tamil Nadu &amp; South India
            </h1>
            <p className="text-[11px] sm:text-xs text-[#ECE7DC]/90 drop-shadow-[0_1px_4px_rgba(2,10,56,0.6)]">
              One-way drop taxi from ₹14/km • Round-trip from ₹12/km • Airport cabs &amp; Tempo Traveller • 0% surge
            </p>
          </div>
          {search.tripType !== 'hourly' && search.pickup.trim() && search.drop.trim() && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[12px] font-bold text-[#9A6E08] bg-white/95 ring-1 ring-[#F4B942]/60 px-2.5 py-0.5 rounded-full hover:underline flex items-center gap-1 shadow-xs"
            >
              <span>
                {isCalculatingDistance
                  ? 'Calculating route...'
                  : `${routeDistance.distanceKm} km • ${formatDuration(routeDistance.durationMin)}${
                      routeDistance.source === 'ors' ? ' (Live)' : ''
                    }`}
              </span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* MakeMyTrip Cabs Floating White Search Card */}
        <div
          ref={containerRef}
          className="relative bg-white/98 backdrop-blur-xs rounded-[10px] shadow-xl pt-3 pb-7 sm:pt-5 sm:pb-10 px-3 sm:px-6"
        >
          {/* Trip Type Radio Row */}
          <div className="flex items-center gap-2 sm:gap-5 overflow-x-auto no-scrollbar mb-2.5 sm:mb-3.5">
            {TRIP_TABS.map((tab) => {
              const active = search.tripType === tab.id;
              const disabledForSameCity =
                sameCityDetected && (tab.id === 'oneway' || tab.id === 'roundtrip');
              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled={disabledForSameCity}
                  onClick={() => onChangeSearch({ ...search, tripType: tab.id })}
                  title={
                    disabledForSameCity
                      ? 'Outstation is not available for within-city rides. Use Hourly Rentals.'
                      : undefined
                  }
                  className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-[14px] whitespace-nowrap transition-colors ${
                    disabledForSameCity
                      ? 'text-neutral-300 cursor-not-allowed'
                      : active
                      ? 'bg-[#FEF7E6] text-[#8F6507] font-black cursor-pointer ring-1 ring-[#F4B942]/60'
                      : 'text-[#3E4663] font-bold hover:text-black cursor-pointer'
                  }`}
                >
                  <span
                    className={`w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                      disabledForSameCity
                        ? 'border-neutral-300'
                        : active
                        ? 'border-[#F4B942]'
                        : 'border-[#9B9B9B]'
                    }`}
                  >
                    {active && <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#F4B942]" />}
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {sameCityDetected && (
            <div className="mb-2.5 px-3 py-1.5 rounded-lg bg-[#C7D6F5]/40 border border-[#C7D6F5] text-[11px] sm:text-[12px] font-bold text-[#020A38]">
              Within-city route detected ({search.pickup.split(',')[0]}). Only Local Hourly Rentals apply for within-city rides.
            </div>
          )}

          {airportToAirportBlocked && (
            <div className="mb-2.5 px-3 py-1.5 rounded-lg bg-[#C7D6F5]/40 border border-[#C7D6F5] text-[11px] sm:text-[12px] font-bold text-[#020A38]">
              Airport-to-Airport transfers (e.g., Chennai Airport to Bengaluru Airport) are not provided. Please select a city/hub as Pickup or switch to Outstation.
            </div>
          )}

          {/* MakeMyTrip Unified Bordered Cell Grid */}
          <div className="border border-[#D8D1C4] rounded-[8px] grid grid-cols-2 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[#D8D1C4] relative">
            {/* FROM CELL */}
            <div className={`col-span-2 ${search.tripType === 'hourly' ? 'md:col-span-5' : 'md:col-span-3'} relative`}>
              <div className="px-3 py-2 sm:px-4 sm:py-3 hover:bg-[#EEF3FD]/40 transition-colors h-full">
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="text-[11px] sm:text-[12px] font-bold text-[#3E4663] uppercase tracking-wide">
                    From
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActivePopover(null);
                        setMapPinTarget('pickup');
                      }}
                      className="text-[11px] font-bold text-[#D99B1C] hover:text-[#8F6507] flex items-center gap-0.5 cursor-pointer"
                    >
                      <MapPin className="w-2.5 h-2.5 text-[#D99B1C]" />
                      <span>Pin Map</span>
                    </button>
                    <button
                      type="button"
                      onClick={openGpsPopup}
                      className="text-[11px] font-bold text-[#D99B1C] hover:text-[#8F6507] hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      <Navigation className="w-2.5 h-2.5" />
                      <span>Use GPS</span>
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={activePopover === 'pickup' ? search.pickup : pickupCity}
                  onFocus={() => setActivePopover('pickup')}
                  onChange={(e) => {
                    onChangeSearch({ ...search, pickup: e.target.value });
                    setActivePopover('pickup');
                  }}
                  placeholder="Enter city"
                  className="w-full bg-transparent text-[16px] sm:text-[22px] font-black text-black leading-tight focus:outline-none truncate"
                />
                <div className="text-[11px] sm:text-[12px] font-normal text-[#3E4663] truncate mt-0.5">
                  {pickupSub}
                </div>
              </div>

              {activePopover === 'pickup' && (
                <div className="absolute left-0 right-0 sm:w-80 top-full mt-1 z-30 bg-white rounded-lg border border-[#D8D1C4] shadow-2xl max-h-64 overflow-y-auto">
                  {isSearchingPlaces && suggestions.length === 0 ? (
                    <div className="px-3.5 py-3 text-[12px] text-[#3E4663]">Searching places...</div>
                  ) : suggestions.length > 0 ? (
                    suggestions.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectSuggestion('pickup', item)}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-[#EEF3FD] flex items-center justify-between gap-2 border-b border-[#ECE7DC] last:border-none cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-[#D99B1C] shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[13px] font-bold text-black truncate">
                              {item.label}
                            </div>
                            <div className="text-[11px] text-[#3E4663] truncate">
                              {item.subLabel}
                            </div>
                          </div>
                        </div>
                        {item.isMetro && (
                          <span className="text-[10px] font-bold text-[#D99B1C] shrink-0">
                            Metro
                          </span>
                        )}
                      </button>
                    ))
                  ) : (
                    <div className="px-3.5 py-3 text-[12px] text-[#3E4663]">
                      No matching places found
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* TO CELL */}
            {search.tripType !== 'hourly' && (
              <div className="col-span-2 md:col-span-3 relative">
                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label="Swap pickup and drop"
                  className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white border border-[#D8D1C4] shadow-md text-[#D99B1C] hover:border-[#F4B942] hover:bg-[#FEF7E6] items-center justify-center hover:scale-105 transition-transform cursor-pointer"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                </button>

                <div className="px-3 py-2 sm:px-5 sm:py-3 hover:bg-[#EEF3FD]/40 transition-colors h-full">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[11px] sm:text-[12px] font-bold text-[#3E4663] uppercase tracking-wide">
                      To
                    </span>
                    <div className="flex items-center gap-2">
                      {search.tripType !== 'airport' && (
                        <button
                          type="button"
                          onClick={() => {
                            setActivePopover(null);
                            setMapPinTarget('drop');
                          }}
                          className="text-[11px] font-bold text-[#D99B1C] hover:text-[#8F6507] flex items-center gap-0.5 cursor-pointer"
                        >
                          <MapPin className="w-2.5 h-2.5 text-[#D99B1C]" />
                          <span>Pin Map</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleSwap}
                        className="md:hidden text-[11px] font-bold text-[#D99B1C] hover:text-[#8F6507] flex items-center gap-0.5 cursor-pointer"
                      >
                        <ArrowLeftRight className="w-3 h-3" />
                        <span>Swap</span>
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={activePopover === 'drop' ? search.drop : dropCity}
                    onFocus={() => setActivePopover('drop')}
                    onChange={(e) => {
                      onChangeSearch({ ...search, drop: e.target.value });
                      setActivePopover('drop');
                    }}
                    placeholder="Enter destination"
                    className="w-full bg-transparent text-[16px] sm:text-[22px] font-black text-black leading-tight focus:outline-none truncate"
                  />
                  <div className="text-[11px] sm:text-[12px] font-normal text-[#3E4663] truncate mt-0.5">
                    {dropSub}
                  </div>
                </div>

                {activePopover === 'drop' && (
                  <div className="absolute left-0 right-0 sm:w-80 top-full mt-1 z-30 bg-white rounded-lg border border-[#D8D1C4] shadow-2xl max-h-64 overflow-y-auto">
                    {isSearchingPlaces && suggestions.length === 0 ? (
                      <div className="px-3.5 py-3 text-[12px] text-[#3E4663]">Searching places...</div>
                    ) : suggestions.length > 0 ? (
                      suggestions.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectSuggestion('drop', item)}
                          className="w-full px-3.5 py-2.5 text-left hover:bg-[#EEF3FD] flex items-center justify-between gap-2 border-b border-[#ECE7DC] last:border-none cursor-pointer"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <MapPin className="w-3.5 h-3.5 text-[#D99B1C] shrink-0" />
                            <div className="min-w-0">
                              <div className="text-[13px] font-bold text-black truncate">
                                {item.label}
                              </div>
                              <div className="text-[11px] text-[#3E4663] truncate">
                                {item.subLabel}
                              </div>
                            </div>
                          </div>
                          {item.isMetro && (
                            <span className="text-[10px] font-bold text-[#D99B1C] shrink-0">
                              Metro
                            </span>
                          )}
                        </button>
                      ))
                    ) : (
                      <div className="px-3.5 py-3 text-[12px] text-[#3E4663]">
                        No matching places found
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* DEPARTURE DATE CELL (Custom Themed Calendar) */}
            <div className={`col-span-1 ${search.tripType === 'hourly' ? 'md:col-span-3' : 'md:col-span-2'} relative border-r md:border-r-0 border-[#D8D1C4]`}>
              <button
                type="button"
                onClick={() =>
                  setActivePopover(activePopover === 'departure' ? null : 'departure')
                }
                className="w-full h-full text-left px-3 py-2 sm:px-4 sm:py-3 hover:bg-[#EEF3FD]/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1 text-[11px] sm:text-[12px] font-bold text-[#3E4663] uppercase tracking-wide mb-0.5">
                  <span>Departure</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#D99B1C]" />
                </div>
                <div className="flex items-baseline gap-1 leading-tight">
                  <span className="text-[17px] sm:text-[22px] font-black text-black">
                    {pickupFmt.dayNum}
                  </span>
                  <span className="text-[12px] sm:text-[15px] font-bold text-black">
                    {pickupFmt.monthYear}
                  </span>
                </div>
                <div className="text-[11px] text-[#3E4663] mt-0.5">{pickupFmt.weekday}</div>
              </button>

              {activePopover === 'departure' && (
                <div className="absolute left-0 top-full mt-1.5 z-30">
                  <ThemedDatePicker
                    title="Departure Date"
                    value={search.pickupDate}
                    onSelect={(iso) => {
                      const nextReturn =
                        search.returnDate < iso ? iso : search.returnDate;
                      onChangeSearch({
                        ...search,
                        pickupDate: iso,
                        returnDate: nextReturn,
                      });
                      setActivePopover(null);
                    }}
                  />
                </div>
              )}
            </div>

            {/* RETURN / PACKAGE / GUESTS CELL (Custom Themed Popover) */}
            {search.tripType === 'roundtrip' ? (
              <div className="col-span-1 md:col-span-2 relative">
                <button
                  type="button"
                  onClick={() =>
                    setActivePopover(activePopover === 'return' ? null : 'return')
                  }
                  className="w-full h-full text-left px-3 py-2 sm:px-4 sm:py-3 hover:bg-[#EEF3FD]/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-1 text-[11px] sm:text-[12px] font-bold text-[#3E4663] uppercase tracking-wide mb-0.5">
                    <span>Return</span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#D99B1C]" />
                  </div>
                  <div className="flex items-baseline gap-1 leading-tight">
                    <span className="text-[17px] sm:text-[22px] font-black text-black">
                      {returnFmt.dayNum}
                    </span>
                    <span className="text-[12px] sm:text-[15px] font-bold text-black">
                      {returnFmt.monthYear}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#3E4663] mt-0.5">{returnFmt.weekday}</div>
                </button>

                {activePopover === 'return' && (
                  <div className="absolute right-0 md:left-0 top-full mt-1.5 z-30">
                    <ThemedDatePicker
                      title="Return Date"
                      value={search.returnDate}
                      minDate={search.pickupDate}
                      onSelect={(iso) => {
                        onChangeSearch({ ...search, returnDate: iso });
                        setActivePopover(null);
                      }}
                    />
                  </div>
                )}
              </div>
            ) : search.tripType === 'hourly' ? (
              <div className="col-span-1 md:col-span-2 relative">
                <button
                  type="button"
                  onClick={() =>
                    setActivePopover(activePopover === 'package' ? null : 'package')
                  }
                  className="w-full h-full text-left px-3 py-2 sm:px-4 sm:py-3 hover:bg-[#EEF3FD]/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-1 text-[11px] sm:text-[12px] font-bold text-[#3E4663] uppercase tracking-wide mb-0.5">
                    <span>Package</span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#D99B1C]" />
                  </div>
                  <div className="text-[16px] sm:text-[21px] font-black text-black leading-tight truncate">
                    {currentHourly.label}
                  </div>
                  <div className="text-[11px] text-[#3E4663] mt-0.5 truncate">
                    {currentHourly.sub}
                  </div>
                </button>

                {activePopover === 'package' && (
                  <div className="absolute right-0 md:left-0 top-full mt-1.5 z-30">
                    <ThemedPackagePicker
                      value={search.hourlyPackage}
                      options={HOURLY_OPTIONS}
                      onSelect={(pkg) => {
                        onChangeSearch({ ...search, hourlyPackage: pkg });
                        setActivePopover(null);
                      }}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="col-span-1 md:col-span-2 relative">
                <button
                  type="button"
                  onClick={() =>
                    setActivePopover(activePopover === 'guests' ? null : 'guests')
                  }
                  className="w-full h-full text-left px-3 py-2 sm:px-4 sm:py-3 hover:bg-[#EEF3FD]/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-1 text-[11px] sm:text-[12px] font-bold text-[#3E4663] uppercase tracking-wide mb-0.5">
                    <span>Guests</span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#D99B1C]" />
                  </div>
                  <div className="text-[16px] sm:text-[21px] font-black text-black leading-tight truncate">
                    {search.passengers} {search.passengers === 1 ? 'Guest' : 'Guests'}
                  </div>
                  <div className="text-[11px] text-[#3E4663] mt-0.5 truncate">AC Chauffeur</div>
                </button>

                {activePopover === 'guests' && (
                  <div className="absolute right-0 md:left-0 top-full mt-1.5 z-30">
                    <ThemedGuestsPicker
                      value={search.passengers}
                      onSelect={(count) => {
                        onChangeSearch({ ...search, passengers: count });
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* PICKUP TIME CELL (Custom Themed Time Picker) */}
            <div className="col-span-2 md:col-span-2 relative">
              <button
                type="button"
                onClick={() => setActivePopover(activePopover === 'time' ? null : 'time')}
                className="w-full h-full text-left px-3 py-2 sm:px-4 sm:py-3 hover:bg-[#EEF3FD]/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1 text-[11px] sm:text-[12px] font-bold text-[#3E4663] uppercase tracking-wide mb-0.5">
                  <span>Pickup-Time</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#D99B1C]" />
                </div>
                <div className="text-[16px] sm:text-[21px] font-black text-black leading-tight">
                  {search.pickupTime}
                </div>
                <div className="text-[11px] text-[#3E4663] mt-0.5">IST (24/7 Dispatch)</div>
              </button>

              {activePopover === 'time' && (
                <div className="absolute left-0 md:right-0 md:left-auto top-full mt-1.5 z-30">
                  <ThemedTimePicker
                    value={search.pickupTime}
                    times={PICKUP_TIMES}
                    onSelect={(t) => {
                      onChangeSearch({ ...search, pickupTime: t });
                      setActivePopover(null);
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Round-Trip Stops (Up to 3 stops, only for Round-Trip) */}
          {search.tripType === 'roundtrip' && (
            <div className="mt-3 pt-2.5 border-t border-[#ECE7DC]">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#3E4663]">
                  Round-Trip Stops ({(search.stops ?? []).length}/3)
                </span>
                {(search.stops ?? []).length < 3 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeSearch({
                        ...search,
                        stops: [...(search.stops ?? []), ''],
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF3FD] hover:bg-[#04115C] text-[#04115C] hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Stop</span>
                  </button>
                )}
              </div>

              {(search.stops ?? []).length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(search.stops ?? []).map((stopVal, idx) => {
                    const popKey = `stop-${idx}` as ActivePopover;
                    return (
                      <div key={idx} className="relative">
                        <div className="flex items-center gap-1.5 rounded-lg border border-[#D8D1C4] focus-within:border-[#04115C] bg-[#F8F6F1] px-2.5 py-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#D99B1C] shrink-0" />
                          <input
                            type="text"
                            value={stopVal}
                            onFocus={() => setActivePopover(popKey)}
                            onChange={(e) => {
                              const nextStops = [...(search.stops ?? [])];
                              nextStops[idx] = e.target.value;
                              onChangeSearch({ ...search, stops: nextStops });
                              setActivePopover(popKey);
                            }}
                            placeholder={`Stop ${idx + 1} (e.g. Munnar, Tirupati)`}
                            className="w-full bg-transparent text-[12px] font-bold text-black focus:outline-none truncate"
                          />
                          <button
                            type="button"
                            aria-label={`Remove stop ${idx + 1}`}
                            onClick={() => {
                              const nextStops = (search.stops ?? []).filter((_, i) => i !== idx);
                              onChangeSearch({ ...search, stops: nextStops });
                              setActivePopover(null);
                            }}
                            className="text-[#737373] hover:text-[#1E40B8] cursor-pointer shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {activePopover === popKey && (
                          <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-white rounded-lg border border-[#D8D1C4] shadow-2xl max-h-56 overflow-y-auto">
                            {isSearchingPlaces && suggestions.length === 0 ? (
                              <div className="px-3 py-2.5 text-[12px] text-[#3E4663]">
                                Searching places...
                              </div>
                            ) : suggestions.length > 0 ? (
                              suggestions.map((item) => (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => {
                                    registerPlaceCoordinates(item.label, item.coordinates);
                                    const nextStops = [...(search.stops ?? [])];
                                    nextStops[idx] = item.label;
                                    onChangeSearch({ ...search, stops: nextStops });
                                    setActivePopover(null);
                                  }}
                                  className="w-full px-3 py-2 text-left hover:bg-[#EEF3FD] flex items-center gap-2 border-b border-[#ECE7DC] last:border-none cursor-pointer"
                                >
                                  <MapPin className="w-3.5 h-3.5 text-[#D99B1C] shrink-0" />
                                  <div className="min-w-0">
                                    <div className="text-[12px] font-bold text-black truncate">
                                      {item.label}
                                    </div>
                                    <div className="text-[10px] text-[#3E4663] truncate">
                                      {item.subLabel}
                                    </div>
                                  </div>
                                </button>
                              ))
                            ) : (
                              <div className="px-3 py-2.5 text-[12px] text-[#3E4663]">
                                No matching places found
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {interstateStates.length > 0 && (
            <div className="mt-2.5 px-3 py-1.5 rounded-lg bg-[#C7D6F5]/40 border border-[#C7D6F5] text-[11px] font-bold text-[#020A38]">
              Interstate Permit ({interstateStates.join(', ')}): +₹{interstateStates.length * 499} (₹499 per non-TN state)
            </div>
          )}

          {/* Quick Route Shortcuts */}
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[12px]">
            <span className="text-[#3E4663] font-bold shrink-0">Trending:</span>
            {[
              { label: 'Chennai → Chidambaram', from: 'Chennai Central / Guindy, TN', to: 'Chidambaram, Tamil Nadu' },
              { label: 'Coimbatore → Ooty', from: 'Coimbatore Junction, TN', to: 'Ooty (Udhagamandalam), TN' },
              { label: 'Bengaluru → Mysuru', from: 'Bengaluru (MG Road / Koramangala), KA', to: 'Mysuru Palace / City Centre, KA' },
            ].map((qr) => (
              <button
                key={qr.label}
                type="button"
                onClick={() =>
                  onChangeSearch({
                    ...search,
                    tripType: search.tripType === 'hourly' ? 'oneway' : search.tripType,
                    pickup: qr.from,
                    drop: qr.to,
                  })
                }
                className="px-2.5 py-1 rounded-full bg-[#ECE7DC] hover:bg-[#F4B942]/18 text-[#3E4663] hover:text-[#8F6507] border border-transparent hover:border-[#F4B942]/60 font-bold whitespace-nowrap cursor-pointer transition-colors"
              >
                {qr.label}
              </button>
            ))}
          </div>

          {/* Signature Overlapping Centered Pill CTA */}
          <button
            type="button"
            onClick={onSubmitSearch}
            className="absolute left-1/2 -translate-x-1/2 -bottom-4.5 sm:-bottom-6 px-10 sm:px-16 py-2 sm:py-3 rounded-full bg-gradient-to-r from-[#F4B942] via-[#F0AD2E] to-[#D99B1C] hover:from-[#E5A72C] hover:to-[#C78C14] text-[#020A38] text-[15px] sm:text-[22px] font-black uppercase tracking-wider shadow-lg shadow-[#F4B942]/35 cursor-pointer transition-all active:scale-95"
          >
            SEARCH
          </button>
        </div>
      </div>

      {/* Turn On Location / GPS Detection Popup */}
      {gpsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs sm:p-4">
          <div className="bg-white text-black w-full max-w-sm rounded-t-2xl sm:rounded-2xl border border-[#D8D1C4] shadow-2xl overflow-hidden">
            <div className="px-4 py-3 bg-[#020A38] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Navigation className="w-4 h-4 text-[#C7D6F5]" />
                <span className="font-bold text-[14px]">Current Location</span>
              </div>
              <button
                type="button"
                onClick={() => setGpsModalOpen(false)}
                aria-label="Close location popup"
                className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 text-center space-y-4">
              {gpsStatus === 'detecting' ? (
                <>
                  <div className="w-12 h-12 rounded-full bg-[#EEF3FD] text-[#04115C] flex items-center justify-center mx-auto">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                  <div>
                    <h3 className="font-black text-[16px] text-black">
                      Detecting your location...
                    </h3>
                    <p className="text-[12px] text-[#3E4663] mt-1">
                      Fetching GPS coordinates and finding your nearest pickup area.
                    </p>
                  </div>
                </>
              ) : gpsStatus === 'error' ? (
                <>
                  <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-black text-[16px] text-black">Turn On Location</h3>
                    <p className="text-[12px] text-[#3E4663] mt-1 leading-relaxed">
                      {gpsErrorMsg}
                    </p>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setGpsModalOpen(false)}
                      className="flex-1 py-2.5 rounded-full border border-[#D8D1C4] text-[13px] font-bold text-[#3E4663] cursor-pointer"
                    >
                      Enter Manually
                    </button>
                    <button
                      type="button"
                      onClick={detectCurrentLocation}
                      className="flex-1 py-2.5 rounded-full bg-[#04115C] hover:bg-[#020A38] text-white text-[13px] font-bold cursor-pointer"
                    >
                      Retry GPS
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-full bg-[#EEF3FD] text-[#04115C] flex items-center justify-center mx-auto">
                    <Navigation className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-black text-[16px] text-black">
                      Turn On Location Access
                    </h3>
                    <p className="text-[12px] text-[#3E4663] mt-1 leading-relaxed">
                      Allow GPS access so we can auto-fill your exact pickup point and calculate accurate road distance.
                    </p>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setGpsModalOpen(false)}
                      className="flex-1 py-2.5 rounded-full border border-[#D8D1C4] text-[13px] font-bold text-[#3E4663] cursor-pointer"
                    >
                      Not Now
                    </button>
                    <button
                      type="button"
                      onClick={detectCurrentLocation}
                      className="flex-1 py-2.5 rounded-full bg-[#04115C] hover:bg-[#020A38] text-white text-[13px] font-bold cursor-pointer"
                    >
                      Turn On Location
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      <MapPinModal
        isOpen={mapPinTarget !== null}
        title={mapPinTarget === 'pickup' ? 'Pin Pickup Location on Map' : 'Pin Drop Location on Map'}
        initialCoordinates={
          mapPinTarget === 'pickup'
            ? getCachedCoordinates(search.pickup)
            : mapPinTarget === 'drop'
            ? getCachedCoordinates(search.drop)
            : null
        }
        onClose={() => setMapPinTarget(null)}
        onConfirm={({ label, coordinates }) => {
          registerPlaceCoordinates(label, coordinates);
          if (mapPinTarget === 'pickup') {
            onChangeSearch({ ...search, pickup: label });
          } else if (mapPinTarget === 'drop') {
            onChangeSearch({ ...search, drop: label });
          }
        }}
      />
    </section>
  );
};
