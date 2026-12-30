import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import type { ConfirmedBooking } from '../types/booking';
import { formatINR } from '../utils/fareEngine';

interface MyBookingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: ConfirmedBooking[];
  onCancelBooking: (bookingId: string) => void;
  onMarkCompleted: (bookingId: string) => void;
  onOpenReviewSection: () => void;
}

function parsePickupTimestamp(pickupDate: string, pickupTime: string): number | null {
  if (!pickupDate) return null;
  const dateParts = pickupDate.split('-').map(Number);
  if (dateParts.length !== 3 || dateParts.some(isNaN)) return null;
  const [year, month, day] = dateParts;

  let hours = 6;
  let minutes = 0;
  const timeMatch = pickupTime.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (timeMatch) {
    hours = Number(timeMatch[1]);
    minutes = Number(timeMatch[2]);
    const meridiem = timeMatch[3]?.toUpperCase();
    if (meridiem === 'PM' && hours < 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
  }

  return new Date(year, month - 1, day, hours, minutes, 0, 0).getTime();
}

function getTripDurationMinutes(b: ConfirmedBooking): number {
  if (b.search.tripType === 'hourly') {
    if (b.search.hourlyPackage === '4hr_40km') return 240;
    if (b.search.hourlyPackage === '12hr_120km') return 720;
    return 480;
  }
  const oneWayMin = b.durationMin ?? Math.max(45, Math.round((b.fare.distanceKm / 48) * 60));
  if (b.search.tripType === 'roundtrip') {
    if (b.fare.days > 1) {
      return (b.fare.days - 1) * 24 * 60 + oneWayMin;
    }
    return oneWayMin * 2;
  }
  return oneWayMin;
}

function getCompleteUnlockInfo(b: ConfirmedBooking, nowMs: number) {
  const pickupMs = parsePickupTimestamp(b.search.pickupDate, b.search.pickupTime);
  if (pickupMs === null) {
    return { canComplete: true, label: '' };
  }
  const durationMin = getTripDurationMinutes(b);
  // Unlock Complete Ride button once ~85% of the trip duration has elapsed (e.g. ~2h33m for a 3h trip)
  const unlockAfterMin = Math.max(15, Math.round(durationMin * 0.85));
  const unlockMs = pickupMs + unlockAfterMin * 60 * 1000;
  if (nowMs >= unlockMs) {
    return { canComplete: true, label: '' };
  }
  const unlockDate = new Date(unlockMs);
  const sameDay =
    unlockDate.toDateString() === new Date(nowMs).toDateString();
  const timeStr = unlockDate.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const label = sameDay
    ? `Complete unlocks ${timeStr}`
    : `Unlocks ${unlockDate.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      })} ${timeStr}`;
  return { canComplete: false, label };
}

export const MyBookingsDrawer: React.FC<MyBookingsDrawerProps> = ({
  isOpen,
  onClose,
  bookings,
  onCancelBooking,
  onMarkCompleted,
  onOpenReviewSection,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [cancelledBooking, setCancelledBooking] = useState<ConfirmedBooking | null>(null);
  const [cancelCopied, setCancelCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCancelledBooking(null);
      setCancelCopied(false);
      return;
    }
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCancelClick = (b: ConfirmedBooking) => {
    setCancelledBooking(b);
    setCancelCopied(false);
    onCancelBooking(b.bookingId);
  };

  const buildCancelMessage = (b: ConfirmedBooking) => {
    const route =
      b.search.tripType === 'hourly'
        ? `Local Hourly - ${b.search.pickup}`
        : `${b.search.pickup} to ${b.search.drop}`;
    return [
      `*CANCELLED - ${b.bookingId}*`,
      `Hello Journey Car Rentals, please cancel my booking.`,
      `Route: ${route}`,
      `Date & Time: ${b.search.pickupDate} at ${b.search.pickupTime}`,
      `Vehicle: ${b.vehicle.name} (${b.vehicle.models})`,
      `Passenger: ${b.passenger.fullName} (${b.passenger.phone})`,
      `Estimated Fare: Rs. ${b.totalPayable.toLocaleString('en-IN')}`,
    ].join('\n');
  };

  const buildCancelWhatsAppUrl = (b: ConfirmedBooking) =>
    `https://api.whatsapp.com/send?phone=919566667165&text=${encodeURIComponent(buildCancelMessage(b))}`;

  const handleCopyCancelMessage = (b: ConfirmedBooking) => {
    navigator.clipboard?.writeText(buildCancelMessage(b)).then(
      () => {
        setCancelCopied(true);
        window.setTimeout(() => setCancelCopied(false), 2500);
      },
      () => {}
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-[#D8D1C4] flex flex-col">
        <div className="bg-[#020A38] text-white pt-safe shrink-0">
          <div className="px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ticket className="w-4 h-4 text-[#C7D6F5]" />
              <h3 className="font-display font-bold text-base text-white">
                My Trips ({bookings.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close bookings drawer"
              className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 pb-safe space-y-3">
          {cancelledBooking && (
            <div className="rounded-xl border border-[#F4B942] bg-[#FEF7E6] p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#8F6507]">
                    Trip Cancelled • {cancelledBooking.bookingId}
                  </div>
                  <p className="text-[11px] text-[#3E4663] mt-0.5 leading-relaxed">
                    Removed from <strong>My Trips</strong>. Tap below to notify our dispatch desk on WhatsApp so we cancel your cab immediately.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCancelledBooking(null)}
                  aria-label="Dismiss cancellation notice"
                  className="p-1 rounded-full text-[#8F6507] hover:bg-[#F4B942]/25 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex flex-col gap-2">
                <a
                  href={buildCancelWhatsAppUrl(cancelledBooking)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-3 rounded-lg bg-[#128C4A] hover:bg-[#0F7A40] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Send Cancellation to WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyCancelMessage(cancelledBooking)}
                  className="w-full py-2 px-3 rounded-lg bg-white border border-[#D8D1C4] hover:border-[#020A38] text-[#020A38] text-[11px] font-bold cursor-pointer transition-colors"
                >
                  {cancelCopied ? 'Cancellation Message Copied!' : 'Copy Cancel Message'}
                </button>
                <p className="text-[10px] text-[#8F6507] text-center leading-snug">
                  If WhatsApp keeps an older unsent draft in the box, clear it or paste the copied cancel message.
                </p>
              </div>
            </div>
          )}

          {bookings.length === 0 ? (
            <div className="text-center py-14">
              <div className="w-12 h-12 rounded-full bg-[#E6E1D6] text-[#3E4663] flex items-center justify-center mx-auto mb-3">
                <Ticket className="w-6 h-6" />
              </div>
              <p className="font-display font-semibold text-base text-[#020A38]">
                No trips booked yet
              </p>
              <p className="text-xs text-[#3E4663] mt-1">
                Book a cab to manage your itinerary and submit a verified ride review after completion.
              </p>
            </div>
          ) : (
            bookings.map((b) => (
              <div
                key={b.bookingId}
                className="rounded-xl border border-[#D8D1C4] bg-[#F4F1EA] p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#1E40B8] bg-[#C7D6F5]/65 px-2.5 py-0.5 rounded-full">
                    {b.bookingId}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      b.status === 'Completed'
                        ? 'bg-[#04115C] text-white'
                        : 'bg-slate-200 text-[#020A38]'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>

                <div>
                  <div className="font-display font-bold text-sm text-[#020A38]">
                    {b.search.pickup} {b.search.tripType !== 'hourly' && `→ ${b.search.drop}`}
                  </div>
                  <div className="text-xs text-[#3E4663] mt-0.5">
                    {b.vehicle.name} ({b.vehicle.models})
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-[#3E4663]">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#1E40B8]" />
                    {b.search.pickupDate}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#1E40B8]" />
                    {b.search.pickupTime}
                  </span>
                </div>

                <div className="text-xs text-[#3E4663] flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#D99B1C] shrink-0 mt-0.5" />
                  <span>{b.passenger.pickupAddress}</span>
                </div>

                <div className="pt-2.5 border-t border-[#D8D1C4] flex items-center justify-between gap-2">
                  <div className="font-display font-bold text-base text-[#020A38]">
                    {formatINR(b.totalPayable)}
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {b.status !== 'Completed' ? (
                      (() => {
                        const { canComplete, label } = getCompleteUnlockInfo(b, nowMs);
                        return canComplete ? (
                          <button
                            type="button"
                            onClick={() => onMarkCompleted(b.bookingId)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#F4B942] hover:bg-[#E0A228] text-[#020A38] text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Complete Ride</span>
                          </button>
                        ) : (
                          <span
                            title="Available near the end of your trip to prevent false reviews"
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 border border-[#D8D1C4] text-[#3E4663] text-[11px] font-semibold inline-flex items-center gap-1"
                          >
                            <Clock className="w-3 h-3 text-[#1E40B8]" />
                            <span>{label}</span>
                          </span>
                        );
                      })()
                    ) : !b.reviewed ? (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenReviewSection();
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#020A38] text-white text-xs font-semibold cursor-pointer"
                      >
                        Write Review
                      </button>
                    ) : (
                      <span className="text-[11px] font-semibold text-[#1E40B8]">Reviewed</span>
                    )}

                    <a
                      href={`https://wa.me/919566667165?text=${encodeURIComponent(
                        `Dispatch status for Booking ${b.bookingId} (${b.search.pickup} to ${b.search.drop})`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg border border-[#D8D1C4] bg-white text-[#1E40B8]"
                      title="WhatsApp Support"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </a>

                    {b.status !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => handleCancelClick(b)}
                        title="Cancel booking"
                        className="p-1.5 rounded-lg border border-[#D8D1C4] bg-white text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
