import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  User,
  X,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Clock,
  Loader2,
  Navigation,
} from 'lucide-react';
import { BOOKING_ADDONS } from '../data/fleetData';
import type {
  BookingAddon,
  ConfirmedBooking,
  FareBreakdown,
  SearchQuery,
  VehicleOption,
} from '../types/booking';
import { formatINR } from '../utils/fareEngine';
import {
  getCachedCoordinates,
  getExactRouteMapsUrl,
  getGoogleMapsPinUrl,
  registerPlaceCoordinates,
  reverseGeocodeCoordinates,
} from '../utils/orsDistance';
import { MapPinModal } from './MapPinModal';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  search: SearchQuery;
  vehicle: VehicleOption | null;
  fare: FareBreakdown | null;
  durationMin?: number;
  onConfirmBooking: (booking: ConfirmedBooking) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  search,
  vehicle,
  fare,
  durationMin,
  onConfirmBooking,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [preferredLanguage, setPreferredLanguage] = useState<string>('Tamil');
  const [paymentMode, setPaymentMode] = useState<'reserve_zero' | 'advance_20' | 'whatsapp'>('reserve_zero');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [flightOrTrainNo, setFlightOrTrainNo] = useState('');
  const [notes, setNotes] = useState('');
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [mapPinOpen, setMapPinOpen] = useState(false);
  const [cabCountOverride, setCabCountOverride] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedTicket, setConfirmedTicket] = useState<ConfirmedBooking | null>(null);
  const [pendingWaUrl, setPendingWaUrl] = useState('');
  const [isBookingSaved, setIsBookingSaved] = useState(false);

  if (!isOpen || !vehicle || !fare) return null;

  const recommendedCabs = Math.max(1, Math.ceil(search.passengers / vehicle.seats));
  const cabCount = cabCountOverride ?? recommendedCabs;

  const getAddonAmount = (addon: BookingAddon) =>
    addon.perKm ? addon.price * fare.billableKm : addon.price;

  const selectedAddons: BookingAddon[] = BOOKING_ADDONS.filter((a) =>
    selectedAddonIds.includes(a.id)
  );
  const addonsTotal = selectedAddons.reduce((sum, a) => sum + getAddonAmount(a), 0) * cabCount;
  const grandTotal = fare.totalFare * cabCount + addonsTotal;
  const advanceAmount = Math.round(grandTotal * 0.2);

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleUseCurrentGps = () => {
    if (!('geolocation' in navigator)) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }
    setErrorMsg('');
    setIsDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const place = await reverseGeocodeCoordinates(latitude, longitude);
        setPickupAddress(`${place.label} (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`);
        setIsDetectingGps(false);
      },
      (err) => {
        setIsDetectingGps(false);
        if (err.code === err.PERMISSION_DENIED) {
          setErrorMsg('Location permission is turned off. Please enable GPS in your browser/device settings.');
        } else {
          setErrorMsg('Unable to fetch current GPS location. Please enter your pickup address manually.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleNextToPayment = () => {
    if (!fullName.trim() || phone.trim().length < 10 || !pickupAddress.trim()) {
      setErrorMsg('Please enter your full name, valid 10-digit mobile number, and exact pickup address.');
      return;
    }
    setErrorMsg('');
    setStep(3);
  };

  const handleFinalize = () => {
    const booking: ConfirmedBooking = {
      bookingId: `JCR-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      status: 'Confirmed',
      durationMin,
      search,
      vehicle,
      fare,
      addons: selectedAddons,
      totalPayable: grandTotal,
      paymentMode,
      passenger: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        pickupAddress: pickupAddress.trim(),
        flightOrTrainNo: flightOrTrainNo.trim() || undefined,
        notes: notes.trim() || undefined,
      },
    };
    setConfirmedTicket(booking);
    setIsBookingSaved(false);
    setStep(4);

    // Build WhatsApp message — DO NOT mark as booked in My Trips until user sends it & confirms
    const tripMode =
      search.tripType === 'oneway'
        ? 'Outstation One-Way'
        : search.tripType === 'roundtrip'
        ? 'Outstation Round-Trip'
        : search.tripType === 'airport'
        ? 'Airport Transfer'
        : 'Local Hourly Rental';

    const paymentLabel =
      paymentMode === 'reserve_zero'
        ? 'Reserve Now (Pay Driver / UPI)'
        : paymentMode === 'advance_20'
        ? `20% Advance (${formatINR(advanceAmount)})`
        : 'WhatsApp Desk Confirmation';

    const fromMapUrl = getGoogleMapsPinUrl(search.pickup);
    const toMapUrl = search.tripType !== 'hourly' ? getGoogleMapsPinUrl(search.drop) : '';
    const routeMapUrl =
      search.tripType !== 'hourly'
        ? getExactRouteMapsUrl(search.pickup, search.drop, search.stops)
        : '';

    const lines = [
      `*NEW CAB BOOKING — JOURNEY CAR RENTALS*`,
      `Booking ID: *${booking.bookingId}*`,
      `Trip Type: ${tripMode}`,
      `From: ${search.pickup}`,
      `From Map: ${fromMapUrl}`,
      search.tripType !== 'hourly' ? `To: ${search.drop}` : `Package: ${search.hourlyPackage.replace('_', ' / ')}`,
      toMapUrl ? `To Map: ${toMapUrl}` : '',
      routeMapUrl ? `Route Map: ${routeMapUrl}` : '',
      search.tripType === 'roundtrip' && (search.stops ?? []).filter(Boolean).length > 0
        ? `Stops: ${(search.stops ?? []).filter(Boolean).join(' -> ')}`
        : '',
      (fare.interstatePermitFee ?? 0) > 0
        ? `State Permit (${fare.interstateStates?.join(', ')}): ${formatINR(fare.interstatePermitFee ?? 0)}`
        : '',
      `Distance: ${fare.billableKm} km (${fare.minKmRuleLabel})`,
      `Pickup Date & Time: ${search.pickupDate} at ${search.pickupTime}`,
      search.tripType === 'roundtrip' ? `Return Date: ${search.returnDate}` : '',
      `Vehicle: ${cabCount > 1 ? `${cabCount} × ` : ''}${vehicle.name} (${vehicle.models})`,
      `Guests: ${search.passengers}`,
      selectedAddons.length > 0
        ? `Add-ons: ${selectedAddons
            .map((a) =>
              a.id === 'addon-language'
                ? `${a.label} [${preferredLanguage}] (${formatINR(getAddonAmount(a))})`
                : `${a.label} (${formatINR(getAddonAmount(a))})`
            )
            .join(', ')}`
        : '',
      `---`,
      `*Passenger Details*`,
      `Name: ${booking.passenger.fullName}`,
      `Mobile: ${booking.passenger.phone}`,
      booking.passenger.email ? `Email: ${booking.passenger.email}` : '',
      `Pickup Address: ${booking.passenger.pickupAddress}`,
      `Pickup GPS/Map: ${getGoogleMapsPinUrl(booking.passenger.pickupAddress)}`,
      booking.passenger.flightOrTrainNo ? `Flight/Train: ${booking.passenger.flightOrTrainNo}` : '',
      booking.passenger.notes ? `Notes: ${booking.passenger.notes}` : '',
      `---`,
      `Total Guaranteed Fare: *${formatINR(grandTotal)}*`,
      `Payment Mode: ${paymentLabel}`,
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = `https://wa.me/919566667165?text=${encodeURIComponent(lines)}`;
    setPendingWaUrl(waUrl);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleConfirmWhatsAppSent = () => {
    if (!confirmedTicket || isBookingSaved) return;
    onConfirmBooking(confirmedTicket);
    setIsBookingSaved(true);
  };

  const handleResetAndClose = () => {
    setStep(1);
    setCabCountOverride(null);
    setErrorMsg('');
    setConfirmedTicket(null);
    setPendingWaUrl('');
    setIsBookingSaved(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 pt-safe sm:pt-0 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-t-2xl sm:rounded-2xl border border-[#D8D1C4] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#020A38] text-white flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C7D6F5]">
              {step === 4
                ? isBookingSaved
                  ? 'Confirmed'
                  : 'Action Required'
                : `Step ${step} of 3 • ${vehicle.name}`}
            </span>
            <h3 className="font-display font-bold text-base text-white">
              {step === 1 && 'Review Trip & Add-ons'}
              {step === 2 && 'Passenger Details'}
              {step === 3 && 'Confirm Reservation'}
              {step === 4 && (isBookingSaved ? 'Booking Submitted' : 'Send on WhatsApp to Book')}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close booking modal"
            className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto space-y-5">
          {/* STEP 1: TRIP SUMMARY & ADD-ONS */}
          {step === 1 && (
            <>
              <div className="bg-[#F4F1EA] rounded-xl p-4 border border-[#D8D1C4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-sm font-bold text-[#0A0D1C]">
                    {search.pickup} {search.tripType !== 'hourly' && `→ ${search.drop}`}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#3E4663]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#1E40B8]" />
                      {search.pickupDate}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#1E40B8]" />
                      {search.pickupTime}
                    </span>
                    <span>• {vehicle.models}</span>
                  </div>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <div className="text-xs text-[#3E4663]">
                    Base Trip Fare {cabCount > 1 ? `(${cabCount} Cabs)` : ''}
                  </div>
                  <div className="font-display font-bold text-xl text-[#1E40B8]">
                    {formatINR(fare.totalFare * cabCount)}
                  </div>
                </div>
              </div>

              {recommendedCabs > 1 && (
                <div className="rounded-xl bg-[#E8EFFC] border border-[#C7D6F5] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="text-xs text-[#020A38]">
                    <strong>Multi-Cab Suggestion:</strong> {search.passengers} guests exceed 1 {vehicle.name} ({vehicle.seats} seats). We recommend booking{' '}
                    <strong>
                      {recommendedCabs} cabs ({recommendedCabs === 2 ? 'twice' : recommendedCabs === 3 ? 'thrice' : `${recommendedCabs} times`})
                    </strong>.
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setCabCountOverride(1)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                        cabCount === 1
                          ? 'bg-[#020A38] text-white border-[#020A38]'
                          : 'bg-white text-[#020A38] border-[#D8D1C4]'
                      }`}
                    >
                      1 Cab
                    </button>
                    <button
                      type="button"
                      onClick={() => setCabCountOverride(recommendedCabs)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                        cabCount === recommendedCabs
                          ? 'bg-[#1E40B8] text-white border-[#1E40B8]'
                          : 'bg-white text-[#1E40B8] border-[#C7D6F5]'
                      }`}
                    >
                      {recommendedCabs} Cabs
                    </button>
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-display font-bold text-base text-[#020A38]">
                  Personalize Your Journey
                </h4>
                <p className="text-xs text-[#3E4663] mb-3">Optional add-ons</p>
                <div className="space-y-2.5">
                  {BOOKING_ADDONS.map((addon) => {
                    const checked = selectedAddonIds.includes(addon.id);
                    return (
                      <div
                        key={addon.id}
                        className={`rounded-xl border transition-all ${
                          checked
                            ? 'bg-[#E8EFFC] border-[#1E40B8]'
                            : 'bg-white border-[#D8D1C4] hover:border-[#1E40B8]/50'
                        }`}
                      >
                        <label className="flex items-start justify-between gap-3 p-3.5 cursor-pointer">
                          <div className="flex items-start gap-3">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleAddon(addon.id)}
                              className="mt-1 w-4 h-4 accent-[#1E40B8] rounded cursor-pointer"
                            />
                            <div>
                              <div className="text-sm font-semibold text-[#020A38]">{addon.label}</div>
                              <div className="text-xs text-[#3E4663] mt-0.5">{addon.description}</div>
                              {addon.badge && (
                                <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                                  {addon.badge}
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="text-sm font-bold text-[#020A38] shrink-0">
                            {addon.perKm ? `+₹${addon.price}/km` : `+${formatINR(addon.price)}`}
                          </span>
                        </label>

                        {addon.id === 'addon-language' && checked && (
                          <div className="px-3.5 pb-3.5 pt-2 border-t border-[#C7D6F5]">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[#020A38] mb-2">
                              Select Preferred Language
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {['Tamil', 'English', 'Hindi', 'Malayalam', 'Kannada', 'Telugu'].map(
                                (lang) => {
                                  const activeLang = preferredLanguage === lang;
                                  return (
                                    <button
                                      key={lang}
                                      type="button"
                                      onClick={() => setPreferredLanguage(lang)}
                                      className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                                        activeLang
                                          ? 'bg-[#1E40B8] text-white border-[#1E40B8]'
                                          : 'bg-white text-[#020A38] border-[#D8D1C4] hover:border-[#1E40B8]'
                                      }`}
                                    >
                                      {lang}
                                    </button>
                                  );
                                }
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* STEP 2: PASSENGER DETAILS */}
          {step === 2 && (
            <div className="space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-lg bg-[#ffdad6] text-[#93000a] text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#3E4663] uppercase mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#3E4663] absolute left-3 top-3" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Arjun Kumar"
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#F4F1EA] border border-[#D8D1C4] focus:bg-white focus:border-[#1E40B8] focus:outline-none text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#3E4663] uppercase mb-1.5">
                    Mobile Number (WhatsApp) *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#3E4663] absolute left-3 top-3" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#F4F1EA] border border-[#D8D1C4] focus:bg-white focus:border-[#1E40B8] focus:outline-none text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#3E4663] uppercase mb-1.5">
                    Email (For Invoice)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="arjun@example.com"
                    className="w-full px-3 py-2.5 rounded-lg bg-[#F4F1EA] border border-[#D8D1C4] focus:bg-white focus:border-[#1E40B8] focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#3E4663] uppercase mb-1.5">
                    Flight / Train No. (Optional)
                  </label>
                  <input
                    type="text"
                    value={flightOrTrainNo}
                    onChange={(e) => setFlightOrTrainNo(e.target.value)}
                    placeholder="e.g., 6E-512 / 12674 Cheran Exp"
                    className="w-full px-3 py-2.5 rounded-lg bg-[#F4F1EA] border border-[#D8D1C4] focus:bg-white focus:border-[#1E40B8] focus:outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-bold text-[#3E4663] uppercase">
                    Exact Pickup Address / Landmark *
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setMapPinOpen(true)}
                      className="text-xs font-bold text-[#9A6E08] hover:text-[#D99B1C] flex items-center gap-1 cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#D99B1C]" />
                      <span>Pin on Map</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleUseCurrentGps}
                      disabled={isDetectingGps}
                      className="text-xs font-bold text-[#9A6E08] hover:text-[#D99B1C] hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-60"
                    >
                      {isDetectingGps ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Detecting GPS...</span>
                        </>
                      ) : (
                        <>
                          <Navigation className="w-3.5 h-3.5 text-[#D99B1C]" />
                          <span>Use Current GPS</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#D99B1C] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    placeholder="Door No, Street, Apartment or tap Use Current GPS"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#F4F1EA] border border-[#D8D1C4] focus:bg-white focus:border-[#1E40B8] focus:outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3E4663] uppercase mb-1.5">
                  Special Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Prefer Tamil/English speaking driver, extra luggage stop..."
                  className="w-full px-3 py-2 rounded-lg bg-[#F4F1EA] border border-[#D8D1C4] focus:bg-white focus:border-[#1E40B8] focus:outline-none text-sm"
                />
              </div>
            </div>
          )}

          {/* STEP 3: PAYMENT MODE */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-[#F4F1EA] rounded-xl p-4 border border-[#D8D1C4] space-y-2 text-sm">
                <div className="flex justify-between text-[#3E4663]">
                  <span>
                    Trip Fare ({cabCount > 1 ? `${cabCount} × ` : ''}{vehicle.name})
                  </span>
                  <span className="font-semibold text-[#0A0D1C]">
                    {formatINR(fare.totalFare * cabCount)}
                  </span>
                </div>
                {selectedAddons.map((a) => (
                  <div key={a.id} className="flex justify-between text-[#3E4663]">
                    <span>{a.label}</span>
                    <span className="font-semibold text-[#0A0D1C]">
                      {formatINR(getAddonAmount(a))}
                    </span>
                  </div>
                ))}
                <div className="pt-2 border-t border-[#D8D1C4] flex justify-between font-display font-bold text-base text-[#0A0D1C]">
                  <span>Total Guaranteed Fare</span>
                  <span className="text-[#1E40B8]">{formatINR(grandTotal)}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <label
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${
                    paymentMode === 'reserve_zero'
                      ? 'bg-[#E8EFFC] border-[#1E40B8]'
                      : 'bg-white border-[#D8D1C4]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMode"
                    checked={paymentMode === 'reserve_zero'}
                    onChange={() => setPaymentMode('reserve_zero')}
                    className="mt-1 accent-[#1E40B8]"
                  />
                  <div className="flex-1">
                    <div className="text-sm font-bold text-[#0A0D1C] flex items-center gap-2">
                      <span>Reserve Now, Pay ₹0 Upfront</span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#F4B942] text-[#020A38]">
                        Recommended
                      </span>
                    </div>
                    <p className="text-xs text-[#3E4663] mt-0.5">
                      Pay directly to chauffeur via UPI or cash after trip completion. Instant dispatch confirmation.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${
                    paymentMode === 'advance_20'
                      ? 'bg-[#E8EFFC] border-[#1E40B8]'
                      : 'bg-white border-[#D8D1C4]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMode"
                    checked={paymentMode === 'advance_20'}
                    onChange={() => setPaymentMode('advance_20')}
                    className="mt-1 accent-[#1E40B8]"
                  />
                  <div className="flex-1">
                    <div className="text-sm font-bold text-[#0A0D1C] flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#1E40B8]" />
                      <span>Lock Fleet with 20% Advance ({formatINR(advanceAmount)})</span>
                    </div>
                    <p className="text-xs text-[#3E4663] mt-0.5">
                      Priority chauffeur allocation for peak festival & weekend hill-station dispatches.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${
                    paymentMode === 'whatsapp'
                      ? 'bg-[#E8EFFC] border-[#1E40B8]'
                      : 'bg-white border-[#D8D1C4]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMode"
                    checked={paymentMode === 'whatsapp'}
                    onChange={() => setPaymentMode('whatsapp')}
                    className="mt-1 accent-[#1E40B8]"
                  />
                  <div className="flex-1">
                    <div className="text-sm font-bold text-[#0A0D1C] flex items-center gap-2">
                      <MessageCircle className="w-4 h-4 text-[#1E40B8]" />
                      <span>Confirm via WhatsApp Dispatch Desk</span>
                    </div>
                    <p className="text-xs text-[#3E4663] mt-0.5">
                      Receive vehicle photos, driver license & live GPS link on WhatsApp.
                    </p>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* STEP 4: SEND ON WHATSAPP GATE (ONLY MARKS BOOKED AFTER USER CONFIRMS SEND) */}
          {step === 4 && confirmedTicket && (
            <div className="text-center space-y-4 py-2">
              {isBookingSaved ? (
                <>
                  <div className="w-14 h-14 rounded-full bg-[#EBF7EE] border border-[#C3E6CB] text-[#1E7E34] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-[#1E7E34]">
                      Booking ID: {confirmedTicket.bookingId}
                    </div>
                    <h4 className="font-display font-bold text-xl text-[#0A0D1C] mt-1">
                      Thank you, {confirmedTicket.passenger.fullName}!
                    </h4>
                    <p className="text-xs sm:text-sm text-[#3E4663] mt-1">
                      Your WhatsApp booking request for{' '}
                      <strong>{confirmedTicket.vehicle.name}</strong> on{' '}
                      <strong>{confirmedTicket.search.pickupDate}</strong> at{' '}
                      <strong>{confirmedTicket.search.pickupTime}</strong> is now saved in{' '}
                      <strong>My Trips</strong>.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-full bg-[#FEF7E6] border border-[#F4B942] text-[#9A6E08] flex items-center justify-center mx-auto">
                    <MessageCircle className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-[#9A6E08]">
                      Not Booked Yet • Ref: {confirmedTicket.bookingId}
                    </div>
                    <h4 className="font-display font-bold text-xl text-[#0A0D1C] mt-1">
                      Send the message on WhatsApp to complete booking
                    </h4>
                    <p className="text-xs sm:text-sm text-[#3E4663] mt-1">
                      If you returned without sending the WhatsApp message, this trip is{' '}
                      <strong>not saved</strong> and no cab is booked. Once you press Send in
                      WhatsApp, tap <strong>&ldquo;I&apos;ve Sent the Message&rdquo;</strong> below.
                    </p>
                  </div>
                </>
              )}

              <div className="bg-[#F4F1EA] rounded-xl p-4 border border-[#D8D1C4] text-left text-xs space-y-2">
                <div className="flex justify-between gap-2">
                  <span className="text-[#3E4663] shrink-0">Route</span>
                  <span className="font-semibold text-[#0A0D1C] text-right">
                    {confirmedTicket.search.pickup}
                    {confirmedTicket.search.tripType !== 'hourly' &&
                      ` → ${confirmedTicket.search.drop}`}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#3E4663] shrink-0">Pickup Address</span>
                  <span className="font-semibold text-[#0A0D1C] text-right">
                    {confirmedTicket.passenger.pickupAddress}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#3E4663] shrink-0">Total Guaranteed Fare</span>
                  <span className="font-bold text-[#1E40B8] text-sm">
                    {formatINR(confirmedTicket.totalPayable)}
                  </span>
                </div>
              </div>

              {isBookingSaved ? (
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <a
                    href={pendingWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3 px-4 rounded-xl border border-[#1E40B8] text-[#1E40B8] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#E8EFFC]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Re-open WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    className="flex-1 py-3 px-4 rounded-xl bg-[#F4B942] hover:bg-[#E0A228] text-[#020A38] font-semibold text-sm cursor-pointer transition-colors"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 pt-2">
                  <a
                    href={pendingWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-[#128C4A] hover:bg-[#0F7A40] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Open WhatsApp &amp; Send Message</span>
                  </a>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={handleConfirmWhatsAppSent}
                      className="flex-1 py-3 px-4 rounded-xl bg-[#F4B942] hover:bg-[#E0A228] text-[#020A38] font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>I&apos;ve Sent the Message</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetAndClose}
                      className="sm:w-auto px-5 py-3 rounded-xl border border-[#D8D1C4] bg-white hover:bg-[#F4F1EA] text-[#3E4663] font-semibold text-sm cursor-pointer transition-colors"
                    >
                      Cancel / Not Sent
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {step < 4 && (
          <div className="px-5 sm:px-6 py-4 bg-[#F4F1EA] border-t border-[#D8D1C4] flex items-center justify-between gap-3">
            <div>
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                  className="px-4 py-2.5 rounded-lg border border-[#D8D1C4] bg-white text-sm font-semibold text-[#0A0D1C] hover:bg-[#E8EFFC] flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-[#3E4663]">
                  <ShieldCheck className="w-4 h-4 text-[#1E40B8]" />
                  <span>0% Surge • Verified Chauffeur</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <div className="text-[11px] text-[#3E4663]">Total Payable</div>
                <div className="font-display font-bold text-lg text-[#1E40B8]">
                  {formatINR(grandTotal)}
                </div>
              </div>

              {step === 1 && (
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-xl bg-[#F4B942] hover:bg-[#E0A228] text-[#020A38] font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {step === 2 && (
                <button
                  type="button"
                  onClick={handleNextToPayment}
                  className="px-5 py-2.5 rounded-xl bg-[#F4B942] hover:bg-[#E0A228] text-[#020A38] font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>Review & Pay</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {step === 3 && (
                <button
                  type="button"
                  onClick={handleFinalize}
                  className="px-5 py-2.5 rounded-xl bg-[#F4B942] hover:bg-[#E0A228] text-[#020A38] font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <MapPinModal
        isOpen={mapPinOpen}
        title="Pin Exact Pickup Address"
        initialCoordinates={getCachedCoordinates(pickupAddress || search.pickup)}
        onClose={() => setMapPinOpen(false)}
        onConfirm={({ label, coordinates }) => {
          registerPlaceCoordinates(label, coordinates);
          setPickupAddress(label);
        }}
      />
    </div>
  );
};
