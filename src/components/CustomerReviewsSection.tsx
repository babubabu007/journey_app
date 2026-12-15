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
    <section id="reviews" className="py-7 sm:py-12 bg-[#F8FAFC] border-b border-[#E2E8F0]">
      <div className="max-w-5xl mx-auto px-3.5 sm:px-6">
        <div className="flex items-center justify-between gap-3 mb-4 sm:mb-6">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-base sm:text-xl text-[#0A0A0A]">
                Customer Reviews
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF2F2] text-[#DC2626] text-xs font-bold">
                <Star className="w-3 h-3 fill-[#DC2626]" />
                {avgRating} ({reviews.length})
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Verified reviews from customers who completed their trip.
            </p>
          </div>

          <button
            type="button"
            onClick={openReviewModal}
            className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-[#DC2626] hover:bg-[#991B1B] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>Write Review</span>
          </button>
        </div>

        {/* Reviews Grid (Horizontal swipe on mobile, 3-col on desktop) */}
        <div className="flex md:grid md:grid-cols-3 gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="min-w-[260px] md:min-w-0 snap-start bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col justify-between gap-3 shrink-0"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating
                            ? 'fill-[#DC2626] text-[#DC2626]'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#DC2626]">
                    <CheckCircle2 className="w-3 h-3" />
                    Verified Ride
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                  "{rev.comment}"
                </p>
              </div>

              <div className="pt-2.5 border-t border-[#F1F5F9] flex items-center justify-between text-[11px]">
                <div>
                  <div className="font-semibold text-[#0A0A0A]">{rev.customerName}</div>
                  <div className="text-[#64748B]">
                    {rev.route} • {rev.vehicleName}
                  </div>
                </div>
                <span className="text-[#94A3B8] shrink-0">{rev.createdAt}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Write Review Modal (Only for Completed Bookings) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden">
            <div className="px-4 py-3.5 bg-[#0A0A0A] text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#F87171]">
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
                  <p className="text-sm font-semibold text-[#0A0A0A]">
                    No completed rides eligible for review
                  </p>
                  <p className="text-xs text-[#64748B] leading-relaxed">
                    Only customers who have booked a cab and completed their trip can submit a review. Open <strong>My Trips</strong> to mark a booked ride as completed.
                  </p>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 py-2.5 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#0A0A0A] cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsModalOpen(false);
                        onOpenTrips();
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-[#DC2626] text-white text-xs font-semibold cursor-pointer"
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
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">
                      Select Completed Trip
                    </label>
                    <select
                      value={selectedBookingId}
                      onChange={(e) => setSelectedBookingId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#0A0A0A] focus:outline-none focus:border-[#DC2626]"
                    >
                      {completedUnreviewed.map((b) => (
                        <option key={b.bookingId} value={b.bookingId}>
                          {b.bookingId} • {b.search.pickup.split(',')[0]} → {b.search.drop.split(',')[0]} ({b.vehicle.name})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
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
                                ? 'fill-[#DC2626] text-[#DC2626]'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">
                      Ride Experience
                    </label>
                    <textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="How was the chauffeur, car cleanliness, and punctuality?"
                      className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm text-[#0A0A0A] focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#DC2626] hover:bg-[#991B1B] text-white font-semibold text-sm cursor-pointer transition-colors"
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
