import React, { useState } from 'react';
import { ArrowRight, ChevronDown, Phone } from 'lucide-react';
import { CATEGORY_CARDS, FAQ_ITEMS, POPULAR_ROUTES, VEHICLE_FLEET } from '../data/fleetData';
import type { PopularRoute } from '../data/fleetData';
import { formatINR } from '../utils/fareEngine';

interface PopularRoutesAndTariffsProps {
  onSelectRoute: (route: PopularRoute) => void;
}

export const PopularRoutesAndTariffs: React.FC<PopularRoutesAndTariffsProps> = ({
  onSelectRoute,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  return (
    <>
      {/* POPULAR ROUTES (Horizontal swipe on mobile, grid on desktop) */}
      <section id="routes" className="py-7 sm:py-12 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6">
          <div className="mb-4 sm:mb-6">
            <h2 className="font-display font-bold text-base sm:text-xl text-[#0A0A0A]">
              Popular Routes
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Tap any route to auto-fill Google Maps distance & fares.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3">
            {POPULAR_ROUTES.map((route) => (
              <button
                key={route.id}
                type="button"
                onClick={() => onSelectRoute(route)}
                className="group text-left bg-[#F8FAFC] hover:bg-[#FEF2F2] rounded-xl border border-[#E2E8F0] hover:border-[#DC2626] p-3 sm:p-3.5 transition-all flex flex-col justify-between gap-2.5 sm:gap-3 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-[#64748B] mb-1">
                    <span className="font-semibold text-[#DC2626] truncate">{route.stateTag}</span>
                    <span className="shrink-0">
                      {route.distanceKm} km
                    </span>
                  </div>
                  <div className="font-display font-bold text-xs sm:text-sm text-[#0A0A0A] flex items-center gap-1 flex-wrap leading-snug">
                    <span>{route.from.split(',')[0]}</span>
                    <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#DC2626] shrink-0" />
                    <span>{route.to.split(',')[0]}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between gap-1">
                  <span className="font-display font-bold text-xs sm:text-sm text-[#0A0A0A]">
                    {formatINR(route.startingFare)}
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-semibold text-[#DC2626]">
                    Select →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* COMPACT TARIFFS */}
      <section id="tariffs" className="py-7 sm:py-12 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6">
          <h2 className="font-display font-bold text-base sm:text-xl text-[#0A0A0A] mb-4">
            Tariff Schedule
          </h2>

          {/* Mobile compact list (grouped by 5 categories) */}
          <div className="grid grid-cols-1 sm:hidden gap-2">
            {CATEGORY_CARDS.map((card) => {
              const v = VEHICLE_FLEET.find((item) => item.category === card.category);
              if (!v) return null;
              return (
                <div
                  key={card.category}
                  className="bg-white rounded-xl border border-[#E2E8F0] p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-xs text-[#0A0A0A] truncate">{card.title}</div>
                    <div className="text-[11px] text-[#64748B]">
                      {card.seatsLabel} • Bata ₹{v.driverBataPerDay}/d
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-xs text-[#DC2626]">₹{v.ratePerKmRoundTrip}/km RT</div>
                    <div className="text-[11px] text-[#475569]">₹{v.ratePerKmOneWay}/km OW</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop table (grouped by 5 categories) */}
          <div className="hidden sm:block bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#64748B] bg-[#F8FAFC]">
                  <th className="py-3 px-4">Vehicle Class</th>
                  <th className="py-3 px-4">Capacity</th>
                  <th className="py-3 px-4">One-Way</th>
                  <th className="py-3 px-4">Round-Trip</th>
                  <th className="py-3 px-4">Bata</th>
                  <th className="py-3 px-4">Coverage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-xs sm:text-sm">
                {CATEGORY_CARDS.map((card) => {
                  const v = VEHICLE_FLEET.find((item) => item.category === card.category);
                  if (!v) return null;
                  return (
                    <tr key={card.category} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#0A0A0A]">{card.title}</div>
                        <div className="text-xs text-[#64748B]">{card.description}</div>
                      </td>
                      <td className="py-3 px-4 text-[#475569]">{card.seatsLabel}</td>
                      <td className="py-3 px-4 font-semibold text-[#0A0A0A]">
                        ₹{v.ratePerKmOneWay}/km
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#DC2626]">
                        ₹{v.ratePerKmRoundTrip}/km
                      </td>
                      <td className="py-3 px-4 text-[#475569]">₹{v.driverBataPerDay}/day</td>
                      <td className="py-3 px-4 text-xs text-[#64748B]">
                        TN • KL • KA • AP • PY
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* COMPACT FAQ */}
      <section id="faq" className="py-7 sm:py-12 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-3xl mx-auto px-3.5 sm:px-6">
          <h2 className="font-display font-bold text-base sm:text-xl text-[#0A0A0A] mb-3">
            FAQ
          </h2>
          <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full py-3 text-left flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <span className="font-medium text-xs sm:text-sm text-[#0A0A0A]">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-3 text-xs text-[#64748B] leading-relaxed">{item.a}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* COMPACT FOOTER */}
      <footer className="bg-[#0A0A0A] text-slate-300 py-7 pb-28 md:pb-8">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img
              src="/app-icon.webp"
              alt="Journey Car Rentals"
              className="h-9 w-9 rounded-lg object-contain shrink-0"
            />
            <div>
              <div className="font-display font-bold text-xs text-white">JOURNEY CAR RENTALS</div>
              <div className="text-[11px] text-slate-400">
                TN • KL • KA • AP • PY
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <a href="tel:+919566667165" className="flex items-center gap-1 hover:text-white">
              <Phone className="w-3.5 h-3.5 text-[#F87171]" />
              +91 95666 67165
            </a>
            <a href="tel:+918870653525" className="flex items-center gap-1 hover:text-white">
              <Phone className="w-3.5 h-3.5 text-[#F87171]" />
              +91 88706 53525
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
