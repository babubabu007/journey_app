import React from 'react';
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

export const MyBookingsDrawer: React.FC<MyBookingsDrawerProps> = ({
  isOpen,
  onClose,
  bookings,
  onCancelBooking,
  onMarkCompleted,
  onOpenReviewSection,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-[#E2E8F0] flex flex-col">
        <div className="bg-[#0A0A0A] text-white pt-safe shrink-0">
          <div className="px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ticket className="w-4 h-4 text-[#F87171]" />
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
          {bookings.length === 0 ? (
            <div className="text-center py-14">
              <div className="w-12 h-12 rounded-full bg-[#F1F5F9] text-[#64748B] flex items-center justify-center mx-auto mb-3">
                <Ticket className="w-6 h-6" />
              </div>
              <p className="font-display font-semibold text-base text-[#0A0A0A]">
                No trips booked yet
              </p>
              <p className="text-xs text-[#64748B] mt-1">
                Book a cab to manage your itinerary and submit a verified ride review after completion.
              </p>
            </div>
          ) : (
            bookings.map((b) => (
              <div
                key={b.bookingId}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#DC2626] bg-[#FEF2F2] px-2.5 py-0.5 rounded-full">
                    {b.bookingId}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      b.status === 'Completed'
                        ? 'bg-[#DC2626] text-white'
                        : 'bg-slate-200 text-[#0A0A0A]'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>

                <div>
                  <div className="font-display font-bold text-sm text-[#0A0A0A]">
                    {b.search.pickup} {b.search.tripType !== 'hourly' && `→ ${b.search.drop}`}
                  </div>
                  <div className="text-xs text-[#64748B] mt-0.5">
                    {b.vehicle.name} ({b.vehicle.models})
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#DC2626]" />
                    {b.search.pickupDate}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#DC2626]" />
                    {b.search.pickupTime}
                  </span>
                </div>

                <div className="text-xs text-[#64748B] flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5" />
                  <span>{b.passenger.pickupAddress}</span>
                </div>

                <div className="pt-2.5 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                  <div className="font-display font-bold text-base text-[#0A0A0A]">
                    {formatINR(b.totalPayable)}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {b.status !== 'Completed' ? (
                      <button
                        type="button"
                        onClick={() => onMarkCompleted(b.bookingId)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#DC2626] hover:bg-[#991B1B] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Complete Ride</span>
                      </button>
                    ) : !b.reviewed ? (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenReviewSection();
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0A0A0A] text-white text-xs font-semibold cursor-pointer"
                      >
                        Write Review
                      </button>
                    ) : (
                      <span className="text-[11px] font-semibold text-[#DC2626]">Reviewed</span>
                    )}

                    <a
                      href={`https://wa.me/919566667165?text=${encodeURIComponent(
                        `Dispatch status for Booking ${b.bookingId} (${b.search.pickup} to ${b.search.drop})`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg border border-[#E2E8F0] bg-white text-[#DC2626]"
                      title="WhatsApp Support"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </a>

                    {b.status !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => onCancelBooking(b.bookingId)}
                        title="Cancel booking"
                        className="p-1.5 rounded-lg border border-[#E2E8F0] bg-white text-red-600 hover:bg-red-50 cursor-pointer"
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
