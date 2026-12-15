import { SOUTH_INDIA_HUBS } from '../data/fleetData';
import type { RouteDistanceResult } from '../types/booking';
import { estimateDistanceKm, findHub } from './fareEngine';

const ORS_API_KEY = import.meta.env.VITE_ORS_API_KEY as string | undefined;

const distanceCache = new Map<string, RouteDistanceResult>();
const geocodeCache = new Map<string, [number, number]>();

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

  // 2. Live Photon OpenStreetMap autocomplete (biased to South India)
  try {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
      trimmed
    )}&lat=11.5&lon=78.0&limit=6`;
    const res = await fetch(url, { signal });
    if (!res.ok) return localMatches;

    const data = (await res.json()) as {
      features?: Array<{
        geometry?: { coordinates?: [number, number] };
        properties?: {
          osm_id?: number;
          name?: string;
          city?: string;
          state?: string;
          country?: string;
          countrycode?: string;
        };
      }>;
    };

    const remoteMatches: PlaceSuggestion[] = [];
    const seenLabels = new Set(localMatches.map((m) => m.label.toLowerCase()));

    for (const feat of data.features ?? []) {
      const props = feat.properties;
      const coords = feat.geometry?.coordinates;
      if (!props?.name || !coords || coords.length !== 2) continue;
      if (props.countrycode && props.countrycode !== 'IN') continue;

      const labelParts = [props.name, props.state].filter(Boolean);
      const label = labelParts.join(', ');
      if (seenLabels.has(label.toLowerCase())) continue;

      seenLabels.add(label.toLowerCase());
      geocodeCache.set(label.toLowerCase(), coords);
      geocodeCache.set(props.name.toLowerCase(), coords);

      remoteMatches.push({
        id: `osm-${props.osm_id ?? label}`,
        label,
        subLabel: props.country ?? 'India',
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

export async function reverseGeocodeCoordinates(
  lat: number,
  lng: number
): Promise<PlaceSuggestion> {
  const fallbackLabel = `Current Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
  const coords: [number, number] = [lng, lat];
  registerPlaceCoordinates(fallbackLabel, coords);

  try {
    const res = await fetch(
      `https://photon.komoot.io/reverse?lon=${encodeURIComponent(lng)}&lat=${encodeURIComponent(lat)}`
    );
    if (!res.ok) {
      return {
        id: 'gps-current',
        label: fallbackLabel,
        subLabel: 'GPS Coordinates',
        coordinates: coords,
      };
    }

    const data = (await res.json()) as {
      features?: Array<{
        properties?: {
          name?: string;
          locality?: string;
          district?: string;
          city?: string;
          state?: string;
        };
      }>;
    };

    const props = data.features?.[0]?.properties;
    const area = props?.name || props?.locality || props?.district;
    const city = props?.city || props?.district;
    const state = props?.state;

    const parts = [area, city !== area ? city : undefined, state].filter(Boolean);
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
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
      place
    )}&lat=11.5&lon=78.0&limit=3`;
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      features?: Array<{
        geometry?: { coordinates?: [number, number] };
        properties?: { countrycode?: string };
      }>;
    };
    const match = (data.features ?? []).find(
      (f) => !f.properties?.countrycode || f.properties.countrycode === 'IN'
    );
    const coords = match?.geometry?.coordinates;
    if (coords && coords.length === 2) {
      geocodeCache.set(key, coords);
      return coords;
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
  signal?: AbortSignal
): Promise<RouteDistanceResult> {
  if (tripType === 'hourly') {
    return { distanceKm: 80, durationMin: 480, source: 'fallback' };
  }

  const cacheKey = `${pickup.trim().toLowerCase()}|${drop.trim().toLowerCase()}`;
  const cached = distanceCache.get(cacheKey);
  if (cached) return cached;

  const fallbackKm = estimateDistanceKm(pickup, drop, tripType);
  const fallbackResult: RouteDistanceResult = {
    distanceKm: fallbackKm,
    durationMin: Math.round((fallbackKm / 48) * 60),
    source: 'fallback',
  };

  if (!ORS_API_KEY) {
    return fallbackResult;
  }

  try {
    const [fromCoords, toCoords] = await Promise.all([
      resolveCoordinates(pickup, signal),
      resolveCoordinates(drop, signal),
    ]);

    if (!fromCoords || !toCoords) {
      return fallbackResult;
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
          coordinates: [fromCoords, toCoords],
          preference: 'fastest',
        }),
        signal,
      }
    );

    if (!res.ok) {
      return fallbackResult;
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
