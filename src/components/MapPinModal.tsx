import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CheckCircle2, Loader2, MapPin, Navigation, X } from 'lucide-react';
import { registerPlaceCoordinates, reverseGeocodeCoordinates } from '../utils/orsDistance';

interface MapPinModalProps {
  isOpen: boolean;
  title?: string;
  initialCoordinates?: [number, number] | null; // [lng, lat]
  onClose: () => void;
  onConfirm: (result: { label: string; coordinates: [number, number] }) => void;
}

const DEFAULT_COORDS: [number, number] = [80.2707, 13.0827]; // Chennai [lng, lat]

const CUSTOM_PIN_ICON = L.divIcon({
  className: 'journey-map-pin',
  html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:#F4B942;border:3px solid #020A38;transform:rotate(-45deg);box-shadow:0 4px 12px rgba(4,17,92,0.4);"></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

export const MapPinModal: React.FC<MapPinModalProps> = ({
  isOpen,
  title = 'Pin Exact Location on Map',
  initialCoordinates,
  onClose,
  onConfirm,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const [coords, setCoords] = useState<[number, number]>(initialCoordinates ?? DEFAULT_COORDS);
  const [addressLabel, setAddressLabel] = useState<string>('Tap anywhere on the map to drop pin');
  const [isResolving, setIsResolving] = useState(false);

  const resolveAndUpdate = async (lat: number, lng: number) => {
    setCoords([lng, lat]);
    setIsResolving(true);
    const place = await reverseGeocodeCoordinates(lat, lng);
    setAddressLabel(`${place.label} (${lat.toFixed(5)}, ${lng.toFixed(5)})`);
    setIsResolving(false);
  };

  useEffect(() => {
    if (!isOpen || !mapContainerRef.current) return;

    const start = initialCoordinates ?? DEFAULT_COORDS;
    const map = L.map(mapContainerRef.current, {
      center: [start[1], start[0]],
      zoom: 14,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([start[1], start[0]], {
      draggable: true,
      icon: CUSTOM_PIN_ICON,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      void resolveAndUpdate(pos.lat, pos.lng);
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      marker.setLatLng(e.latlng);
      void resolveAndUpdate(e.latlng.lat, e.latlng.lng);
    });

    mapInstanceRef.current = map;
    markerRef.current = marker;

    void resolveAndUpdate(start[1], start[0]);

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
  }, [isOpen, initialCoordinates]);

  if (!isOpen) return null;

  const handleJumpToGps = () => {
    if (!('geolocation' in navigator)) return;
    setIsResolving(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.setView([latitude, longitude], 16);
          markerRef.current.setLatLng([latitude, longitude]);
        }
        void resolveAndUpdate(latitude, longitude);
      },
      () => {
        setIsResolving(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleConfirm = () => {
    registerPlaceCoordinates(addressLabel, coords);
    onConfirm({ label: addressLabel, coordinates: coords });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs sm:p-4">
      <div className="bg-white text-[#020A38] w-full max-w-lg rounded-t-2xl sm:rounded-2xl border border-[#D8D1C4] shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-4 py-3 bg-[#020A38] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#F4B942]" />
            <span className="font-bold text-sm">{title}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close map picker"
            className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Map Canvas */}
        <div className="relative w-full h-72 sm:h-80 bg-[#ECE7DC]">
          <div ref={mapContainerRef} className="w-full h-full z-10" />
          <button
            type="button"
            onClick={handleJumpToGps}
            className="absolute bottom-3 right-3 z-20 px-3 py-1.5 rounded-full bg-white border border-[#F4B942]/60 shadow-md text-xs font-bold text-[#9A6E08] hover:bg-[#FEF7E6] flex items-center gap-1 cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>My GPS</span>
          </button>
        </div>

        {/* Selected Address & Confirm Footer */}
        <div className="p-4 space-y-3 bg-white border-t border-[#D8D1C4]">
          <div className="flex items-start gap-2 bg-[#ECE7DC] rounded-xl p-3 border border-[#D8D1C4]">
            {isResolving ? (
              <Loader2 className="w-4 h-4 text-[#D99B1C] animate-spin shrink-0 mt-0.5" />
            ) : (
              <MapPin className="w-4 h-4 text-[#D99B1C] shrink-0 mt-0.5" />
            )}
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#3E4663]">
                Pinned Location (Drag pin or tap map to adjust)
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#020A38] break-words mt-0.5">
                {isResolving ? 'Resolving address...' : addressLabel}
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-full border border-[#D8D1C4] text-xs sm:text-sm font-bold text-[#3E4663] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isResolving}
              onClick={handleConfirm}
              className="flex-1 py-2.5 rounded-full bg-[#F4B942] hover:bg-[#E0A228] text-[#020A38] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm Pin</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
