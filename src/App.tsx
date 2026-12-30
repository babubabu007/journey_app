import { useEffect, useState } from 'react';
import { Car, Map, MessageCircle, Search, Ticket } from 'lucide-react';
import { Header } from './components/Header';
import { SplashScreen } from './components/SplashScreen';
import { HeroSearchWidget } from './components/HeroSearchWidget';
import { CabResultsSection } from './components/CabResultsSection';
import { BookingModal } from './components/BookingModal';
import { PopularRoutesAndTariffs } from './components/PopularRoutesAndTariffs';
import { CustomerReviewsSection } from './components/CustomerReviewsSection';
import { MyBookingsDrawer } from './components/MyBookingsDrawer';
import type { PopularRoute } from './data/fleetData';
import type {
  ConfirmedBooking,
  FareBreakdown,
  RideReview,
  RouteDistanceResult,
  SearchQuery,
  VehicleCategory,
  VehicleOption,
} from './types/booking';
import { isSameCityTrip } from './utils/fareEngine';
import { fetchOrsDrivingDistance, isPlaceInServiceArea } from './utils/orsDistance';

const STORAGE_KEY = 'journey_car_rentals_bookings_v1';
const REVIEWS_STORAGE_KEY = 'journey_car_rentals_reviews_v1';

const INITIAL_REVIEWS: RideReview[] = [
  {
    id: 'REV-101',
    bookingId: 'JCR-812045',
    customerName: 'Karthik Subramanian',
    route: 'Coimbatore → Ooty',
    vehicleName: 'Premium Innova Crysta',
    rating: 5,
    comment:
      'Smooth climb through the 36 hairpin bends. Driver arrived 15 minutes early at Coimbatore Junction and kept the cabin spotless.',
    createdAt: '08 Dec 2026',
  },
  {
    id: 'REV-102',
    bookingId: 'JCR-790312',
    customerName: 'Divya Nair',
    route: 'Cochin Airport → Munnar',
    vehicleName: 'Executive Sedan',
    rating: 5,
    comment:
      'Zero surge pricing even for an early morning airport pickup. Transparent toll and driver bata billing with no surprises.',
    createdAt: '02 Dec 2026',
  },
  {
    id: 'REV-103',
    bookingId: 'JCR-764198',
    customerName: 'Praveen Reddy',
    route: 'Bengaluru → Mysuru',
    vehicleName: 'Family MUV (6+1)',
    rating: 5,
    comment:
      'Booked for a family weekend trip. Comfortable Ertiga, courteous chauffeur, and exact fare matched the quote.',
    createdAt: '24 Nov 2026',
  },
];

function getTodayISO(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export function App() {
  const [search, setSearch] = useState<SearchQuery>(() => {
    const params =
      typeof window !== 'undefined' && window.location.pathname === '/'
        ? new URLSearchParams(window.location.search)
        : null;
    const rawTrip = params?.get('trip');
    const tripType =
      rawTrip === 'roundtrip' || rawTrip === 'airport' || rawTrip === 'hourly' || rawTrip === 'oneway'
        ? rawTrip
        : 'oneway';
    return {
      tripType,
      pickup: params?.get('pickup') ?? '',
      drop: params?.get('drop') ?? '',
      pickupDate: getTodayISO(1),
      returnDate: getTodayISO(3),
      pickupTime: '06:00 AM',
      passengers: 2,
      hourlyPackage: '8hr_80km',
    };
  });

  const [routeDistance, setRouteDistance] = useState<RouteDistanceResult>({
    distanceKm: 0,
    durationMin: 0,
    source: 'fallback',
  });
  const [isCalculatingDistance, setIsCalculatingDistance] = useState(false);

  const [selectedVehicle, setSelectedVehicle] = useState<VehicleOption | null>(null);
  const [selectedFare, setSelectedFare] = useState<FareBreakdown | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isBookingsDrawerOpen, setIsBookingsDrawerOpen] = useState(false);

  const readFleetCategoryFromUrl = (): VehicleCategory | null => {
    if (window.location.pathname !== '/fleet') return null;
    const cat = new URLSearchParams(window.location.search).get('category');
    return (cat as VehicleCategory) || 'All';
  };

  const [activeFleetCategory, setActiveFleetCategory] = useState<VehicleCategory | null>(
    readFleetCategoryFromUrl
  );

  useEffect(() => {
    const handlePopState = () => {
      setActiveFleetCategory(readFleetCategoryFromUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (activeFleetCategory !== null) {
      const catLabel = activeFleetCategory === 'All' ? 'All Cabs' : activeFleetCategory;
      document.title = `${catLabel} & Outstation Rates Tamil Nadu | Journey Car Rentals`;
      canonical?.setAttribute('href', 'https://www.journeycarrentals.in/fleet');
    } else {
      document.title = 'Car Booking Online Tamil Nadu | Journey Car Rentals';
      canonical?.setAttribute('href', 'https://www.journeycarrentals.in/');
    }
  }, [activeFleetCategory]);

  const openFleetPage = (category: VehicleCategory) => {
    const url =
      category === 'All'
        ? '/fleet'
        : `/fleet?category=${encodeURIComponent(category)}`;
    window.history.pushState({ page: 'fleet', category }, '', url);
    setActiveFleetCategory(category);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeFleetPage = (targetSection = 'results') => {
    if (window.location.pathname === '/fleet') {
      window.history.pushState({ page: 'home' }, '', '/');
    }
    setActiveFleetCategory(null);
    window.setTimeout(() => scrollToSection(targetSection), 60);
  };

  const handleBackToCategories = () => {
    if (window.history.state?.page === 'fleet') {
      window.history.back();
      window.setTimeout(() => scrollToSection('results'), 80);
    } else {
      closeFleetPage('results');
    }
  };

  const [bookings, setBookings] = useState<ConfirmedBooking[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ConfirmedBooking[]) : [];
    } catch {
      return [];
    }
  });

  const [reviews, setReviews] = useState<RideReview[]>(() => {
    try {
      const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as RideReview[]) : INITIAL_REVIEWS;
    } catch {
      return INITIAL_REVIEWS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // Ignore storage quota errors
    }
  }, [reviews]);

  // Live OpenRouteService road distance calculation
  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(() => {
      setIsCalculatingDistance(true);
      fetchOrsDrivingDistance(
        search.pickup,
        search.drop,
        search.tripType,
        controller.signal,
        search.stops ?? []
      )
        .then((res) => {
          if (!controller.signal.aborted) {
            setRouteDistance(res);
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setIsCalculatingDistance(false);
          }
        });
    }, 400);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [search.pickup, search.drop, search.tripType, search.stops]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const hasRequiredLocations =
    search.tripType === 'hourly'
      ? Boolean(search.pickup.trim())
      : Boolean(search.pickup.trim() && search.drop.trim());

  const handleSelectVehicle = (vehicle: VehicleOption, fare: FareBreakdown) => {
    if (!hasRequiredLocations) {
      if (activeFleetCategory !== null) {
        closeFleetPage('search-cabs');
      } else {
        scrollToSection('search-cabs');
      }
      return;
    }
    setSelectedVehicle(vehicle);
    setSelectedFare(fare);
    setIsBookingModalOpen(true);
  };

  const handleConfirmBooking = (booking: ConfirmedBooking) => {
    setBookings((prev) => [booking, ...prev]);
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.filter((b) => b.bookingId !== bookingId || b.status === 'Completed')
    );
  };

  const handleMarkCompleted = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.bookingId === bookingId ? { ...b, status: 'Completed' } : b))
    );
  };

  const handleAddReview = (review: RideReview) => {
    setReviews((prev) => [review, ...prev]);
    setBookings((prev) =>
      prev.map((b) => (b.bookingId === review.bookingId ? { ...b, reviewed: true } : b))
    );
  };

  const handleSelectPopularRoute = (route: PopularRoute) => {
    setSearch((prev) => ({
      ...prev,
      tripType: 'oneway',
      pickup: route.from,
      drop: route.to,
    }));
    scrollToSection('results');
  };

  const handleSelectCity = (cityLabel: string) => {
    setSearch((prev) => ({
      ...prev,
      pickup: cityLabel,
    }));
    scrollToSection('search-cabs');
  };

  const isServiceAvailable =
    isPlaceInServiceArea(search.pickup) &&
    (search.tripType === 'hourly' || isPlaceInServiceArea(search.drop));

  const handleSubmitSearch = () => {
    if (
      (search.tripType === 'oneway' || search.tripType === 'roundtrip') &&
      isSameCityTrip(search.pickup, search.drop, routeDistance.distanceKm)
    ) {
      setSearch((prev) =>
        prev.tripType === 'oneway' || prev.tripType === 'roundtrip'
          ? { ...prev, tripType: 'hourly' }
          : prev
      );
    }
    scrollToSection('results');
  };

  const navigateToHomeSection = (sectionId: string) => {
    if (activeFleetCategory !== null) {
      closeFleetPage(sectionId);
    } else {
      scrollToSection(sectionId);
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#ECE7DC] text-[#020A38] overflow-x-clip">
      <SplashScreen />
      <Header
        bookingsCount={bookings.length}
        onOpenBookings={() => setIsBookingsDrawerOpen(true)}
        onNavigateSection={navigateToHomeSection}
      />

      <main className="flex-1">
        {activeFleetCategory !== null ? (
          isServiceAvailable ? (
            <CabResultsSection
              search={search}
              liveDistanceKm={routeDistance.distanceKm}
              activeFleetCategory={activeFleetCategory}
              onOpenFleetCategory={openFleetPage}
              onBackToCategories={handleBackToCategories}
              onSelectVehicle={handleSelectVehicle}
            />
          ) : (
            <section id="results" className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
              <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                <h3 className="text-lg font-extrabold text-red-700">
                  Service Not Available in This Region
                </h3>
                <p className="text-sm text-red-600 mt-1">
                  Our cab services are currently available only within{' '}
                  <span className="font-bold">TN • KL • KA • AP • PY</span> and surrounding border areas.
                  Please choose a pickup and drop location within South India.
                </p>
              </div>
            </section>
          )
        ) : (
          <>
            <HeroSearchWidget
              search={search}
              routeDistance={routeDistance}
              isCalculatingDistance={isCalculatingDistance}
              isServiceAvailable={isServiceAvailable}
              onChangeSearch={setSearch}
              onSubmitSearch={handleSubmitSearch}
            />

            {isServiceAvailable ? (
              <CabResultsSection
                search={search}
                liveDistanceKm={routeDistance.distanceKm}
                activeFleetCategory={null}
                onOpenFleetCategory={openFleetPage}
                onBackToCategories={handleBackToCategories}
                onSelectVehicle={handleSelectVehicle}
              />
            ) : (
              <section id="results" className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
                <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                  <h3 className="text-lg font-extrabold text-red-700">
                    Service Not Available in This Region
                  </h3>
                  <p className="text-sm text-red-600 mt-1">
                    Our cab services are currently available only within{' '}
                    <span className="font-bold">TN • KL • KA • AP • PY</span> and surrounding border areas.
                    Please choose a pickup and drop location within South India.
                  </p>
                </div>
              </section>
            )}

            <CustomerReviewsSection
              reviews={reviews}
              bookings={bookings}
              onAddReview={handleAddReview}
              onOpenTrips={() => setIsBookingsDrawerOpen(true)}
            />

            <PopularRoutesAndTariffs
              onSelectRoute={handleSelectPopularRoute}
              onSelectCity={handleSelectCity}
            />
          </>
        )}
      </main>

      {/* Floating Direct WhatsApp Chat Button */}
      <a
        href="https://wa.me/919566667165?text=Hello%20Journey%20Car%20Rentals%2C%20I%20would%20like%20to%20inquire%20about%20a%20cab%20booking."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-24 md:bottom-6 right-3.5 md:right-5 z-40 p-3 md:px-3.5 md:py-2.5 rounded-full bg-[#128C4A] hover:bg-[#0F7A40] text-white font-bold text-xs shadow-lg flex items-center gap-1.5 transition-transform hover:scale-105"
      >
        <MessageCircle className="w-5 h-5 md:w-4 md:h-4" />
        <span className="hidden md:inline">WhatsApp</span>
      </a>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#D8D1C4] pb-safe"
      >
        <div className="grid grid-cols-4 h-14">
          <button
            type="button"
            onClick={() => navigateToHomeSection('search-cabs')}
            className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[#1E40B8]"
          >
            <Search className="w-4 h-4" />
            <span>Book</span>
          </button>
          <button
            type="button"
            onClick={() => navigateToHomeSection('results')}
            className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[#3E4663]"
          >
            <Car className="w-4 h-4" />
            <span>Cabs</span>
          </button>
          <button
            type="button"
            onClick={() => navigateToHomeSection('routes')}
            className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[#3E4663]"
          >
            <Map className="w-4 h-4" />
            <span>Routes</span>
          </button>
          <button
            type="button"
            onClick={() => setIsBookingsDrawerOpen(true)}
            className="relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[#3E4663]"
          >
            <Ticket className="w-4 h-4" />
            <span>Trips</span>
            {bookings.length > 0 && (
              <span className="absolute top-1.5 right-5 w-4 h-4 rounded-full bg-[#1E40B8] text-white text-[9px] font-bold flex items-center justify-center">
                {bookings.length}
              </span>
            )}
          </button>
        </div>
      </nav>

      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        search={search}
        vehicle={selectedVehicle}
        fare={selectedFare}
        durationMin={routeDistance.durationMin}
        onConfirmBooking={handleConfirmBooking}
      />

      <MyBookingsDrawer
        isOpen={isBookingsDrawerOpen}
        onClose={() => setIsBookingsDrawerOpen(false)}
        bookings={bookings}
        onCancelBooking={handleCancelBooking}
        onMarkCompleted={handleMarkCompleted}
        onOpenReviewSection={() => scrollToSection('reviews')}
      />
    </div>
  );
}

export default App;
