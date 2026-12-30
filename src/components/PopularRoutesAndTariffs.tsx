import React, { useState } from 'react';
import { ArrowRight, ChevronDown, MapPin, Phone } from 'lucide-react';
import { CATEGORY_CARDS, FAQ_ITEMS, POPULAR_ROUTES, VEHICLE_FLEET } from '../data/fleetData';
import type { PopularRoute } from '../data/fleetData';
import { formatINR } from '../utils/fareEngine';

const SEO_GUIDE_LINKS = [
  { href: '/car-booking-tamil-nadu', label: 'Car Booking Online Tamil Nadu' },
  { href: '/drop-taxi-tamil-nadu', label: 'One-Way Drop Taxi Tamil Nadu' },
  { href: '/chennai-outstation-cabs', label: 'Chennai Outstation & Airport Cabs' },
  { href: '/coimbatore-outstation-cabs', label: 'Coimbatore & Ooty Outstation Cabs' },
  { href: '/madurai-outstation-cabs', label: 'Madurai, Kodaikanal & Rameshwaram Cabs' },
  { href: '/bangalore-to-tamil-nadu-cabs', label: 'Bengaluru to Tamil Nadu Cabs' },
  { href: '/innova-crysta-rental-tamil-nadu', label: 'Innova Crysta & Hycross Rental' },
  { href: '/tempo-traveller-urbania-tamil-nadu', label: 'Force Urbania & Tempo Traveller' },
];

const SERVICE_CITIES = [
  { name: 'Chennai', value: 'Chennai, Tamil Nadu' },
  { name: 'Coimbatore', value: 'Coimbatore, Tamil Nadu' },
  { name: 'Madurai', value: 'Madurai, Tamil Nadu' },
  { name: 'Trichy', value: 'Tiruchirappalli, Tamil Nadu' },
  { name: 'Salem', value: 'Salem, Tamil Nadu' },
  { name: 'Tirunelveli', value: 'Tirunelveli, Tamil Nadu' },
  { name: 'Erode', value: 'Erode, Tamil Nadu' },
  { name: 'Tiruppur', value: 'Tiruppur, Tamil Nadu' },
  { name: 'Vellore', value: 'Vellore, Tamil Nadu' },
  { name: 'Thanjavur', value: 'Thanjavur, Tamil Nadu' },
  { name: 'Ooty', value: 'Ooty (Udhagamandalam), TN' },
  { name: 'Kodaikanal', value: 'Kodaikanal, Tamil Nadu' },
  { name: 'Rameswaram', value: 'Rameswaram, Tamil Nadu' },
  { name: 'Kanyakumari', value: 'Kanyakumari, Tamil Nadu' },
  { name: 'Hosur', value: 'Hosur, Tamil Nadu' },
  { name: 'Puducherry', value: 'Puducherry, PY' },
  { name: 'Bengaluru', value: 'Bengaluru, Karnataka' },
  { name: 'Mysuru', value: 'Mysuru, Karnataka' },
  { name: 'Kochi', value: 'Kochi, Kerala' },
  { name: 'Munnar', value: 'Munnar, Kerala' },
  { name: 'Tirupati', value: 'Tirupati, Andhra Pradesh' },
];

interface PopularRoutesAndTariffsProps {
  onSelectRoute: (route: PopularRoute) => void;
  onSelectCity?: (cityLabel: string) => void;
}

export const PopularRoutesAndTariffs: React.FC<PopularRoutesAndTariffsProps> = ({
  onSelectRoute,
  onSelectCity,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  return (
    <>
      {/* POPULAR ROUTES (Horizontal swipe on mobile, grid on desktop) */}
      <section id="routes" className="py-7 sm:py-12 bg-white border-b border-[#D8D1C4]">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6">
          <div className="mb-4 sm:mb-6">
            <h2 className="font-display font-bold text-base sm:text-xl text-[#020A38]">
              Popular Routes
            </h2>
            <p className="text-xs text-[#3E4663] mt-0.5">
              Tap any route to auto-fill Google Maps distance & fares.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3">
            {POPULAR_ROUTES.map((route) => (
              <button
                key={route.id}
                type="button"
                onClick={() => onSelectRoute(route)}
                className="group text-left bg-[#F7F4EE] hover:bg-[#FEF7E6] rounded-xl border border-[#D8D1C4] hover:border-[#F4B942] p-3 sm:p-3.5 transition-all flex flex-col justify-between gap-2.5 sm:gap-3 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-[#3E4663] mb-1">
                    <span className="font-bold text-[#04115C] bg-[#C7D6F5]/65 px-2 py-0.5 rounded-full truncate">{route.stateTag}</span>
                    <span className="shrink-0">
                      {route.distanceKm} km
                    </span>
                  </div>
                  <div className="font-display font-bold text-xs sm:text-sm text-[#020A38] flex items-center gap-1 flex-wrap leading-snug">
                    <span>{route.from.split(',')[0]}</span>
                    <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#D99B1C] shrink-0" />
                    <span>{route.to.split(',')[0]}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#D8D1C4] flex items-center justify-between gap-1">
                  <span className="font-display font-bold text-xs sm:text-sm text-[#020A38]">
                    {formatINR(route.startingFare)}
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-bold text-[#1E40B8] group-hover:text-[#8F6507] transition-colors">
                    Select →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* COMPACT TARIFFS */}
      <section id="tariffs" className="py-7 sm:py-12 bg-[#F8F9FC] border-b border-[#D8D1C4]">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6">
          <h2 className="font-display font-bold text-base sm:text-xl text-[#020A38] mb-4">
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
                  className="bg-white rounded-xl border border-[#D8D1C4] p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-xs text-[#020A38] truncate">{card.title}</div>
                    <div className="text-[11px] text-[#3E4663]">
                      {card.seatsLabel} • Bata ₹{v.driverBataPerDay}/d
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-xs text-[#9A6E08]">₹{v.ratePerKmRoundTrip}/km RT</div>
                    <div className="text-[11px] text-[#3E4663]">₹{v.ratePerKmOneWay}/km OW</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop table (grouped by 5 categories) */}
          <div className="hidden sm:block bg-white rounded-2xl border border-[#D8D1C4] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#C7D6F5] text-[11px] font-bold uppercase tracking-wider text-[#04115C] bg-[#DCE6FB]">
                  <th className="py-3 px-4">Vehicle Class</th>
                  <th className="py-3 px-4">Capacity</th>
                  <th className="py-3 px-4">One-Way</th>
                  <th className="py-3 px-4">Round-Trip</th>
                  <th className="py-3 px-4">Bata</th>
                  <th className="py-3 px-4">Coverage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E1D6] text-xs sm:text-sm">
                {CATEGORY_CARDS.map((card) => {
                  const v = VEHICLE_FLEET.find((item) => item.category === card.category);
                  if (!v) return null;
                  return (
                    <tr key={card.category} className="hover:bg-[#F4F1EA]">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#020A38]">{card.title}</div>
                        <div className="text-xs text-[#3E4663]">{card.description}</div>
                      </td>
                      <td className="py-3 px-4 text-[#3E4663]">{card.seatsLabel}</td>
                      <td className="py-3 px-4 font-semibold text-[#020A38]">
                        ₹{v.ratePerKmOneWay}/km
                      </td>
                      <td className="py-3 px-4 font-extrabold text-[#9A6E08]">
                        ₹{v.ratePerKmRoundTrip}/km
                      </td>
                      <td className="py-3 px-4 text-[#3E4663]">₹{v.driverBataPerDay}/day</td>
                      <td className="py-3 px-4 text-xs text-[#3E4663]">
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
      <section id="faq" className="py-7 sm:py-12 bg-white border-b border-[#D8D1C4]">
        <div className="max-w-3xl mx-auto px-3.5 sm:px-6">
          <h2 className="font-display font-bold text-base sm:text-xl text-[#020A38] mb-3">
            FAQ
          </h2>
          <div className="divide-y divide-[#D8D1C4] border-y border-[#D8D1C4]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full py-3 text-left flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <span className="font-medium text-xs sm:text-sm text-[#020A38]">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#3E4663] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-3 text-xs text-[#3E4663] leading-relaxed">{item.a}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TAMIL NADU & SOUTH INDIA COVERAGE + DEDICATED SERVICE GUIDES */}
      <section id="coverage" className="py-7 sm:py-12 bg-[#F8F9FC] border-b border-[#D8D1C4]">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6 space-y-6">
          <div>
            <h2 className="font-display font-bold text-base sm:text-xl text-[#020A38]">
              Online Car Booking Across Tamil Nadu &amp; South India
            </h2>
            <p className="text-xs sm:text-sm text-[#3E4663] mt-1 leading-relaxed max-w-3xl">
              Journey Car Rentals provides 24/7 chauffeur-driven one-way drop taxis, round-trip outstation cabs, airport pickups, Innova Crysta rentals, Force Urbania vans, and Tempo Travellers across Tamil Nadu, Kerala, Karnataka, Andhra Pradesh, and Puducherry with fixed per-km tariffs and 0% surge pricing.
            </p>
          </div>

          {/* Clickable City Pills */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#04115C] mb-2.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#D99B1C]" />
              Major Pickup Cities
            </h3>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {SERVICE_CITIES.map((city) => (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => onSelectCity?.(city.value)}
                  className="px-2.5 py-1 rounded-full bg-white hover:bg-[#FEF7E6] border border-[#D8D1C4] hover:border-[#F4B942] text-[11px] sm:text-xs font-semibold text-[#020A38] transition-colors cursor-pointer"
                >
                  {city.name}
                </button>
              ))}
            </div>
          </div>

          {/* Crawlable Links to Regional & Vehicle Landing Pages */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#04115C] mb-2.5">
              Explore Tamil Nadu &amp; South India Cab Services
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {SEO_GUIDE_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="px-3 py-2 rounded-xl bg-white hover:bg-[#FEF7E6] border border-[#D8D1C4] hover:border-[#F4B942] text-xs font-semibold text-[#04115C] hover:text-[#8F6507] flex items-center justify-between gap-2 transition-colors"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D99B1C] shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* COMPACT FOOTER (v2 Midnight Abyss + Crown-J Emblem) */}
      <footer className="bg-[#020A38] text-[#C7D6F5] py-7 pb-28 md:pb-8 border-t border-[#C7D6F5]/15">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/app-icon-v2.svg"
              alt="Journey Car Rentals"
              className="h-9 w-9 rounded-lg object-contain shrink-0 ring-1 ring-[#C7D6F5]/25"
            />
            <div>
              <div className="font-display font-bold text-xs text-[#ECE7DC] tracking-wide">JOURNEY CAR RENTALS</div>
              <div className="text-[11px] text-[#C7D6F5]/75">
                TN • KL • KA • AP • PY
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <a href="/fleet" className="hover:text-[#F4B942] transition-colors font-semibold">
              All Cabs
            </a>
            <a href="/car-booking-tamil-nadu" className="hover:text-[#F4B942] transition-colors">
              Tamil Nadu Cabs
            </a>
            <a href="/drop-taxi-tamil-nadu" className="hover:text-[#F4B942] transition-colors">
              Drop Taxi
            </a>
            <a href="tel:+919566667165" className="flex items-center gap-1 hover:text-white transition-colors">
              <Phone className="w-3.5 h-3.5 text-[#C7D6F5]" />
              +91 95666 67165
            </a>
            <a href="tel:+918870653525" className="flex items-center gap-1 hover:text-white transition-colors">
              <Phone className="w-3.5 h-3.5 text-[#C7D6F5]" />
              +91 88706 53525
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
