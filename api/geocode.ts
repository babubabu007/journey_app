export const config = {
  runtime: 'edge',
};

interface NominatimItem {
  place_id: number | string;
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
}

interface PhotonFeature {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    osm_id?: number;
    name?: string;
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    countrycode?: string;
  };
}

export default async function handler(req: Request): Promise<Response> {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q');
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');

  const headers = {
    'User-Agent': 'JourneyCarRentals/1.0 (https://journeyapp-hazel.vercel.app)',
    Accept: 'application/json',
  };

  try {
    if (lat && lon) {
      const url = `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lon)}&zoom=18&format=json&addressdetails=1`;
      const res = await fetch(url, { headers });
      const data = await res.text();
      return new Response(data, {
        status: res.status,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    if (q && q.trim().length >= 2) {
      const trimmed = q.trim();
      const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        trimmed
      )}&countrycodes=in&format=json&addressdetails=1&limit=6`;
      const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(
        trimmed
      )}&lat=11.5&lon=78.0&limit=6`;

      const [nomRes, photonRes] = await Promise.allSettled([
        fetch(nomUrl, { headers }).then((r) => (r.ok ? r.json() : [])),
        fetch(photonUrl, { headers }).then((r) => (r.ok ? r.json() : { features: [] })),
      ]);

      const merged: NominatimItem[] = [];
      const seen = new Set<string>();

      if (nomRes.status === 'fulfilled' && Array.isArray(nomRes.value)) {
        for (const item of nomRes.value as NominatimItem[]) {
          const key = `${item.name ?? item.display_name.split(',')[0]}|${item.address?.state ?? ''}`.toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            merged.push(item);
          }
        }
      }

      if (photonRes.status === 'fulfilled' && photonRes.value?.features) {
        for (const feat of photonRes.value.features as PhotonFeature[]) {
          const p = feat.properties;
          const coords = feat.geometry?.coordinates;
          if (!p?.name || !coords || coords.length !== 2) continue;
          if (p.countrycode && p.countrycode !== 'IN') continue;

          const cityPart = p.city && p.city !== p.name ? p.city : undefined;
          const labelName = [p.name, p.street && p.street !== p.name ? p.street : undefined, cityPart]
            .filter(Boolean)
            .join(', ');
          const key = `${labelName}|${p.state ?? ''}`.toLowerCase();
          if (seen.has(key)) continue;

          seen.add(key);
          merged.push({
            place_id: `ph-${p.osm_id ?? merged.length}`,
            lat: String(coords[1]),
            lon: String(coords[0]),
            name: labelName,
            display_name: [labelName, p.state, p.country].filter(Boolean).join(', '),
            address: {
              city: p.city,
              state: p.state,
              country: p.country ?? 'India',
            },
          });
        }
      }

      return new Response(JSON.stringify(merged.slice(0, 8)), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    return new Response(JSON.stringify([]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Geocode failed' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
