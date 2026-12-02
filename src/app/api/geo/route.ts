/**
 * Where is this visitor, roughly? Vercel adds the city and coordinates it derives from the request IP
 * as headers; this route hands them back to the page so the hero can say "CMB to <your city>".
 * Nothing is stored or logged, and no third-party service is called. Locally the headers are absent
 * and the page falls back to the visitor's time zone.
 */
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const h = request.headers;
  const dec = (v: string | null) => {
    if (!v) return null;
    try {
      return decodeURIComponent(v);
    } catch {
      return v;
    }
  };
  const lat = Number(h.get("x-vercel-ip-latitude"));
  const lon = Number(h.get("x-vercel-ip-longitude"));
  const body =
    h.has("x-vercel-ip-latitude") && Number.isFinite(lat) && Number.isFinite(lon)
      ? {
          city: dec(h.get("x-vercel-ip-city")),
          country: h.get("x-vercel-ip-country"),
          // ~10 km precision: enough for a city, never a street.
          lat: Math.round(lat * 10) / 10,
          lon: Math.round(lon * 10) / 10,
        }
      : null;
  return Response.json(body, { headers: { "Cache-Control": "private, no-store" } });
}
