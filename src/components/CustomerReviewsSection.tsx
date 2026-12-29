import React, { useState } from 'react';
import { CheckCircle2, MessageSquarePlus, Star, X } from 'lucide-react';
import type { ConfirmedBooking, RideReview } from '../types/booking';

interface CustomerReviewsSectionProps {
  reviews: RideReview[];
  bookings: ConfirmedBooking[];
  onAddReview: (review: RideReview) => void;
  onOpenTrips: () => void;
}

export const CustomerReviewsSection: React.FC<CustomerReviewsSectionProps> = ({
  reviews,
  bookings,
  onAddReview,
  onOpenTrips,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const completedUnreviewed = bookings.filter(
    (b) => b.status === 'Completed' && !b.reviewed
  );

  const [selectedBookingId, setSelectedBookingId] = useState<string>('');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '4.9';

  const openReviewModal = () => {
    setSelectedBookingId(completedUnreviewed[0]?.bookingId ?? '');
    setRating(5);
    setComment('');
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetBooking = completedUnreviewed.find(
      (b) => b.bookingId === selectedBookingId
    );
    if (!targetBooking) {
      setError('Please select a completed ride to review.');
      return;
    }
    if (comment.trim().length < 10) {
      setError('Please write at least 10 characters about your ride.');
      return;
    }

    const newReview: RideReview = {
      id: `REV-${Date.now()}`,
      bookingId: targetBooking.bookingId,
      customerName: targetBooking.passenger.fullName,
      route:
        targetBooking.search.tripType === 'hourly'
          ? `Local • ${targetBooking.search.pickup.split(',')[0]}`
          : `${targetBooking.search.pickup.split(',')[0]} → ${targetBooking.search.drop.split(',')[0]}`,
      vehicleName: targetBooking.vehicle.name,
      rating,
      comment: comment.trim(),
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };

    onAddReview(newReview);
    setIsModalOpen(false);
  };

  return (
    <section id="reviews" className="py-8 sm:py-12 bg-[#F4F6FB] border-b border-[#E2E8F0]">
      <div className="max-w-5xl mx-auto px-3.5 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 sm:mb-6">
          <div className="min-w-0">
            <span className="inline-block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#1E40B8] mb-1">
              Trusted by Travellers
            </span>
            <div className="flex items-center flex-wrap gap-2.5">
              <h2 className="font-display font-extrabold text-[18px] sm:text-[24px] text-[#0A0D1C] tracking-tight leading-tight">
                Customer Reviews
              </h2>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF3FD] border border-[#C7D6F5] text-[#1E40B8] text-xs font-extrabold">
                <Star className="w-3.5 h-3.5 fill-[#F4B942] text-[#F4B942]" />
                {avgRating} • {reviews.length} Verified
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#3E4663] mt-1">
              Genuine feedback from passengers who completed their trip with us.
            </p>
          </div>

          <button
            type="button"
            onClick={openReviewModal}
            className="self-start sm:self-auto px-4 py-2 sm:px-5 sm:py-2.5 rounded-full bg-[#F4B942] hover:bg-[#E0A228] text-[#020A38] text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors shadow-xs"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>Write Review</span>
          </button>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {reviews.map((rev) => {
            const initials = rev.customerName
              .split(' ')
              .map((part) => part[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();

            return (
              <div
                key={rev.id}
                className="bg-white rounded-2xl border border-[#D8D1C4] hover:border-[#04115C]/50 p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.04)] transition-all flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-3">
                  {/* Top Row: Stars + Verified Badge */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < rev.rating
                              ? 'fill-[#F4B942] text-[#F4B942]'
                              : 'text-slate-200'
                          }`}
                        />
                      ))}
                      <span className="ml-1.5 text-xs font-extrabold text-[#0A0D1C]">
                        {rev.rating}.0
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF7E6] text-[#8F6507] border border-[#F4B942]/60 text-[10px] font-bold uppercase tracking-wider">
                      <CheckCircle2 className="w-3 h-3" />
                      Verified Ride
                    </span>
                  </div>

                  {/* Primary Focal Point: Review Quote */}
                  <p className="text-[13px] sm:text-[14px] text-[#1F2937] font-medium leading-relaxed">
                    "{rev.comment}"
                  </p>
                </div>

                {/* Bottom Row: Customer Identity + Route/Vehicle + Date */}
                <div className="pt-3 border-t border-[#E5DFD2] flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-[#0A0D1C] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-[13px] text-[#0A0D1C] truncate">
                        {rev.customerName}
                      </div>
                      <div className="text-[11px] font-medium text-[#3E4663] truncate">
                        {rev.route} • {rev.vehicleName}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-[#6B7280] shrink-0">
                    {rev.createdAt}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Write Review Modal (Only for Completed Bookings) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl border border-[#D8D1C4] shadow-2xl overflow-hidden">
            <div className="px-4 py-3.5 bg-[#020A38] text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C7D6F5]">
                  Verified Passengers Only
                </span>
                <h3 className="font-display font-bold text-base">Rate Your Completed Ride</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5">
              {completedUnreviewed.length === 0 ? (
                <div className="text-center py-4 space-y-3">
                  <p className="text-sm font-semibold text-[#020A38]">
                    No completed rides eligible for review
                  </p>
                  <p className="text-xs text-[#3E4663] leading-relaxed">
                    Only customers who have booked a cab and completed their trip can submit a review. Open <strong>My Trips</strong> to mark a booked ride as completed.
                  </p>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 py-2.5 rounded-xl border border-[#D8D1C4] text-xs font-semibold text-[#020A38] cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsModalOpen(false);
                        onOpenTrips();
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-[#F4B942] hover:bg-[#E0A228] text-[#020A38] text-xs font-semibold cursor-pointer"
                    >
                      Open My Trips
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs font-medium">
                      {error}
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#3E4663] mb-1">
                      Select Completed Trip
                    </label>
                    <select
                      value={selectedBookingId}
                      onChange={(e) => setSelectedBookingId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F1EA] border border-[#D8D1C4] text-xs font-semibold text-[#020A38] focus:outline-none focus:border-[#04115C]"
                    >
                      {completedUnreviewed.map((b) => (
                        <option key={b.bookingId} value={b.bookingId}>
                          {b.bookingId} • {b.search.pickup.split(',')[0]} → {b.search.drop.split(',')[0]} ({b.vehicle.name})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#3E4663] mb-1.5">
                      Your Rating
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="p-1 cursor-pointer"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              star <= rating
                                ? 'fill-[#F4B942] text-[#F4B942]'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#3E4663] mb-1">
                      Ride Experience
                    </label>
                    <textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="How was the chauffeur, car cleanliness, and punctuality?"
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F1EA] border border-[#D8D1C4] text-xs sm:text-sm text-[#020A38] focus:outline-none focus:border-[#04115C]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#F4B942] hover:bg-[#E0A228] text-[#020A38] font-semibold text-sm cursor-pointer transition-colors"
                  >
                    Submit Verified Review
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
