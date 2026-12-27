import { SOUTH_INDIA_HUBS } from '../data/fleetData';
import type { RouteDistanceResult } from '../types/booking';
import { estimateDistanceKm, findHub } from './fareEngine';

const ORS_API_KEY = import.meta.env.VITE_ORS_API_KEY as string | undefined;

const distanceCache = new Map<string, RouteDistanceResult>();
const geocodeCache = new Map<string, [number, number]>();

async function fetchGeocodeJson<T>(
  proxyQuery: string,
  nominatimUrl: string,
  signal?: AbortSignal
): Promise<T | null> {
  try {
    const proxyRes = await fetch(`/api/geocode?${proxyQuery}`, {
      signal,
      headers: { Accept: 'application/json' },
    });
    const contentType = proxyRes.headers.get('content-type') ?? '';
    if (proxyRes.ok && contentType.includes('application/json')) {
      return (await proxyRes.json()) as T;
    }
  } catch {
    // Fall through to direct Nominatim (e.g. on localhost Vite dev server)
  }

  try {
    const res = await fetch(nominatimUrl, {
      signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export interface PlaceSuggestion {
  id: string;
  label: string;
  subLabel: string;
  coordinates: [number, number]; // [lng, lat]
  isMetro?: boolean;
}

export async function searchPlaces(
  query: string,
  signal?: AbortSignal
): Promise<PlaceSuggestion[]> {
  const trimmed = query.trim();
  const lower = trimmed.toLowerCase();

  // 1. Instant local hub matches
  const localMatches: PlaceSuggestion[] = SOUTH_INDIA_HUBS.filter((h) =>
    `${h.name} ${h.city} ${h.state} ${h.code ?? ''}`.toLowerCase().includes(lower)
  )
    .slice(0, 4)
    .map((h) => ({
      id: h.id,
      label: h.name,
      subLabel: h.state,
      coordinates: [h.lng, h.lat],
      isMetro: h.isMetro,
    }));

  if (trimmed.length < 2) {
    return localMatches;
  }

  // 2. Live OpenStreetMap Nominatim autocomplete (same-origin /api/geocode on Vercel, direct fallback locally)
  try {
    const data = await fetchGeocodeJson<
      Array<{
        place_id: number;
        lat: string;
        lon: string;
        name?: string;
        display_name: string;
        address?: {
          city?: string;
          town?: string;
          village?: string;
          state?: string;
          country?: string;
        };
      }>
    >(
      `q=${encodeURIComponent(trimmed)}`,
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        trimmed
      )}&countrycodes=in&format=json&addressdetails=1&limit=6`,
      signal
    );
    if (!data) return localMatches;

    const remoteMatches: PlaceSuggestion[] = [];
    const seenLabels = new Set(localMatches.map((m) => m.label.toLowerCase()));

    for (const item of data) {
      const lat = Number(item.lat);
      const lon = Number(item.lon);
      if (isNaN(lat) || isNaN(lon)) continue;

      const primaryName =
        item.name ||
        item.address?.city ||
        item.address?.town ||
        item.address?.village ||
        item.display_name.split(',')[0];
      const state = item.address?.state;
      const label = [primaryName, state].filter(Boolean).join(', ');
      if (!label || seenLabels.has(label.toLowerCase())) continue;

      seenLabels.add(label.toLowerCase());
      const coords: [number, number] = [lon, lat];
      geocodeCache.set(label.toLowerCase(), coords);
      geocodeCache.set(primaryName.toLowerCase(), coords);

      remoteMatches.push({
        id: `osm-${item.place_id}`,
        label,
        subLabel: item.address?.country ?? 'India',
        coordinates: coords,
      });
    }

    return [...localMatches, ...remoteMatches].slice(0, 7);
  } catch {
    return localMatches;
  }
}

export function registerPlaceCoordinates(label: string, coords: [number, number]) {
  geocodeCache.set(label.trim().toLowerCase(), coords);
}

export function getCachedCoordinates(place: string): [number, number] | null {
  const trimmed = place.trim();
  if (!trimmed) return null;

  // 1. Explicit GPS coordinates embedded in string (e.g. from Use Current GPS)
  const coordMatch = trimmed.match(/\((-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\)/);
  if (coordMatch) {
    const lat = Number(coordMatch[1]);
    const lng = Number(coordMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return [lng, lat];
  }

  // 2. Exact cached Nominatim / GPS reverse-geocoded coordinates
  const cached = geocodeCache.get(trimmed.toLowerCase());
  if (cached) return cached;

  // 3. Exact hub name match only (avoid loose city substring overriding street addresses)
  const exactHub = SOUTH_INDIA_HUBS.find(
    (h) => h.name.toLowerCase() === trimmed.toLowerCase()
  );
  if (exactHub) return [exactHub.lng, exactHub.lat];

  return null;
}

export function getGoogleMapsPinUrl(place: string): string {
  const coords = getCachedCoordinates(place);
  if (coords) {
    return `https://maps.google.com/?q=${coords[1]},${coords[0]}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
}

export function getExactRouteMapsUrl(
  pickup: string,
  drop: string,
  stops: string[] = []
): string {
  const formatPoint = (label: string) => {
    const c = getCachedCoordinates(label);
    return c ? `${c[1]},${c[0]}` : label;
  };
  const origin = formatPoint(pickup);
  const destination = formatPoint(drop);
  const activeStops = stops.map((s) => s.trim()).filter(Boolean).slice(0, 3);
  const waypointsParam =
    activeStops.length > 0
      ? `&waypoints=${encodeURIComponent(activeStops.map(formatPoint).join('|'))}`
      : '';
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    origin
  )}&destination=${encodeURIComponent(destination)}${waypointsParam}&travelmode=driving`;
}

export function isPlaceInServiceArea(place: string): boolean {
  const trimmed = place.trim();
  if (!trimmed) return true;
  if (findHub(trimmed)) return true;

  const coords = geocodeCache.get(trimmed.toLowerCase());
  if (!coords) return true; // Don't block before coordinates are resolved

  const [lng, lat] = coords;
  // TN, KL, KA, AP, PY + surrounding border buffer (~30-50 km)
  return lat >= 7.9 && lat <= 19.3 && lng >= 73.9 && lng <= 85.0;
}

export async function reverseGeocodeCoordinates(
  lat: number,
  lng: number
): Promise<PlaceSuggestion> {
  const fallbackLabel = `Current Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
  const coords: [number, number] = [lng, lat];
  registerPlaceCoordinates(fallbackLabel, coords);

  try {
    const data = await fetchGeocodeJson<{
      name?: string;
      display_name?: string;
      address?: {
        building?: string;
        amenity?: string;
        house_name?: string;
        residential?: string;
        road?: string;
        neighbourhood?: string;
        quarter?: string;
        suburb?: string;
        city_district?: string;
        city?: string;
        town?: string;
        village?: string;
        state?: string;
      };
    }>(
      `lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`,
      `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lng)}&zoom=18&format=json&addressdetails=1`
    );
    if (!data) {
      return {
        id: 'gps-current',
        label: fallbackLabel,
        subLabel: 'GPS Coordinates',
        coordinates: coords,
      };
    }

    const addr = data.address;
    const isWard = (s?: string) => Boolean(s && /^ward\s*\d+/i.test(s.trim()));

    const spot =
      (data.name && !isWard(data.name) ? data.name : undefined) ||
      addr?.building ||
      addr?.house_name ||
      addr?.amenity ||
      addr?.residential ||
      addr?.road;

    const localityCandidates = [
      addr?.neighbourhood,
      addr?.quarter,
      addr?.suburb,
      addr?.city_district,
    ].filter((v): v is string => Boolean(v) && !isWard(v));

    const area = localityCandidates[0];
    const city = addr?.city || addr?.town || addr?.village;
    const state = addr?.state;

    const rawParts = [
      spot,
      area && area !== spot ? area : undefined,
      city && city !== spot && city !== area ? city : undefined,
      state,
    ].filter(Boolean) as string[];

    // Fallback to non-ward display_name segments if rawParts is still empty
    const parts =
      rawParts.length > 0
        ? rawParts
        : (data.display_name ?? '')
            .split(',')
            .map((p) => p.trim())
            .filter((p) => p && !isWard(p))
            .slice(0, 3);

    const label = parts.length > 0 ? parts.join(', ') : fallbackLabel;
    registerPlaceCoordinates(label, coords);

    return {
      id: 'gps-current',
      label,
      subLabel: 'Detected via GPS',
      coordinates: coords,
    };
  } catch {
    return {
      id: 'gps-current',
      label: fallbackLabel,
      subLabel: 'GPS Coordinates',
      coordinates: coords,
    };
  }
}

async function resolveCoordinates(
  place: string,
  signal?: AbortSignal
): Promise<[number, number] | null> {
  const hub = findHub(place);
  if (hub) {
    return [hub.lng, hub.lat];
  }

  const key = place.trim().toLowerCase();
  if (!key) return null;
  if (geocodeCache.has(key)) {
    return geocodeCache.get(key)!;
  }

  try {
    const data = await fetchGeocodeJson<Array<{ lat: string; lon: string }>>(
      `q=${encodeURIComponent(place)}`,
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        place
      )}&countrycodes=in&format=json&limit=1`,
      signal
    );
    if (!data) return null;
    if (data[0]) {
      const coords: [number, number] = [Number(data[0].lon), Number(data[0].lat)];
      if (!isNaN(coords[0]) && !isNaN(coords[1])) {
        geocodeCache.set(key, coords);
        return coords;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchOrsDrivingDistance(
  pickup: string,
  drop: string,
  tripType: 'oneway' | 'roundtrip' | 'airport' | 'hourly',
  signal?: AbortSignal,
  stops: string[] = []
): Promise<RouteDistanceResult> {
  if (tripType === 'hourly') {
    return { distanceKm: 80, durationMin: 480, source: 'fallback' };
  }

  const activeStops =
    tripType === 'roundtrip' ? stops.map((s) => s.trim()).filter(Boolean).slice(0, 3) : [];
  const waypoints = [pickup, ...activeStops, drop];
  const cacheKey = waypoints.map((w) => w.trim().toLowerCase()).join('|');
  const cached = distanceCache.get(cacheKey);
  if (cached) return cached;

  const fallbackKm = estimateDistanceKm(pickup, drop, tripType);
  const fallbackResult: RouteDistanceResult = {
    distanceKm: fallbackKm,
    durationMin: Math.round((fallbackKm / 48) * 60),
    source: 'fallback',
  };

  try {
    const resolved = await Promise.all(
      waypoints.map((w) => resolveCoordinates(w, signal))
    );

    if (resolved.some((c) => !c)) {
      return fallbackResult;
    }

    const coordinates = resolved as [number, number][];

    const coordFallbackKm = (() => {
      const R = 6371;
      let totalKm = 0;
      for (let i = 0; i < coordinates.length - 1; i++) {
        const c1 = coordinates[i];
        const c2 = coordinates[i + 1];
        const dLat = ((c2[1] - c1[1]) * Math.PI) / 180;
        const dLng = ((c2[0] - c1[0]) * Math.PI) / 180;
        const a =
          Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos((c1[1] * Math.PI) / 180) *
            Math.cos((c2[1] * Math.PI) / 180) *
            Math.sin(dLng / 2) *
            Math.sin(dLng / 2);
        const straight = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        totalKm += straight * 1.28;
      }
      return Math.max(10, Math.round(totalKm));
    })();

    const coordFallbackResult: RouteDistanceResult = {
      distanceKm: coordFallbackKm,
      durationMin: Math.max(15, Math.round((coordFallbackKm / 48) * 60)),
      source: 'fallback',
    };

    if (!ORS_API_KEY) {
      return coordFallbackResult;
    }

    const res = await fetch(
      'https://api.heigit.org/openrouteservice/v2/directions/driving-car',
      {
        method: 'POST',
        headers: {
          Authorization: ORS_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          coordinates,
          preference: 'fastest',
        }),
        signal,
      }
    );

    if (!res.ok) {
      return coordFallbackResult;
    }

    const data = (await res.json()) as {
      routes?: Array<{ summary?: { distance?: number; duration?: number } }>;
    };
    const summary = data.routes?.[0]?.summary;
    if (
      summary &&
      typeof summary.distance === 'number' &&
      typeof summary.duration === 'number'
    ) {
      const result: RouteDistanceResult = {
        distanceKm: Math.max(10, Math.round(summary.distance / 1000)),
        durationMin: Math.max(15, Math.round(summary.duration / 60)),
        source: 'ors',
      };
      distanceCache.set(cacheKey, result);
      return result;
    }

    return fallbackResult;
  } catch {
    return fallbackResult;
  }
}

export function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}
