export const config = {
  runtime: 'edge',
};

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
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        q.trim()
      )}&countrycodes=in&format=json&addressdetails=1&limit=6`;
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
