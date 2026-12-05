"use client";

import { useEffect, useState } from "react";

export type Visitor = {
  city: string;
  /** three-letter code shown on the flight line, e.g. LON */
  code: string;
  lat: number;
  lon: number;
  /** "ip": city from Vercel's headers. "tz": the main city of the visitor's time zone. */
  source: "ip" | "tz";
};

export const HQ = { city: "Colombo", code: "CMB", lat: 6.93, lon: 79.86 };

/* Airport or metro codes for cities people are likely to visit from; anything else uses its first three letters. */
const CODES: Record<string, string> = {
  London: "LON", Paris: "PAR", Berlin: "BER", Amsterdam: "AMS", Madrid: "MAD", Barcelona: "BCN", Rome: "ROM",
  Milan: "MIL", Zurich: "ZRH", Vienna: "VIE", Dublin: "DUB", Lisbon: "LIS", Stockholm: "STO", Oslo: "OSL",
  Copenhagen: "CPH", Helsinki: "HEL", Brussels: "BRU", Warsaw: "WAW", Prague: "PRG", Istanbul: "IST",
  Moscow: "MOW", Athens: "ATH", Manchester: "MAN", Frankfurt: "FRA", Munich: "MUC", Hamburg: "HAM",
  "New York": "NYC", "Los Angeles": "LAX", "San Francisco": "SFO", Chicago: "CHI", Toronto: "YTO",
  Vancouver: "YVR", Montreal: "YMQ", Boston: "BOS", Seattle: "SEA", Miami: "MIA", Washington: "WAS",
  Dallas: "DFW", Houston: "HOU", Denver: "DEN", Phoenix: "PHX", Atlanta: "ATL", "Mexico City": "MEX",
  "Sao Paulo": "SAO", "São Paulo": "SAO", "Buenos Aires": "BUE", Bogota: "BOG", Lima: "LIM", Santiago: "SCL",
  Dubai: "DXB", "Abu Dhabi": "AUH", Doha: "DOH", Riyadh: "RUH", Muscat: "MCT", Kuwait: "KWI", Bahrain: "BAH",
  Mumbai: "BOM", Delhi: "DEL", "New Delhi": "DEL", Bengaluru: "BLR", Bangalore: "BLR", Chennai: "MAA",
  Kolkata: "CCU", Hyderabad: "HYD", Karachi: "KHI", Lahore: "LHE", Dhaka: "DAC", Kathmandu: "KTM",
  Male: "MLE", Colombo: "CMB", Kandy: "KDY", Singapore: "SIN", "Kuala Lumpur": "KUL", Bangkok: "BKK",
  Jakarta: "JKT", Manila: "MNL", "Ho Chi Minh City": "SGN", "Ho Chi Minh": "SGN", Hanoi: "HAN",
  "Hong Kong": "HKG", Shanghai: "SHA", Beijing: "BJS", Tokyo: "TYO", Osaka: "OSA", Seoul: "SEL",
  Taipei: "TPE", Sydney: "SYD", Melbourne: "MEL", Brisbane: "BNE", Perth: "PER", Auckland: "AKL",
  Nairobi: "NBO", Lagos: "LOS", Cairo: "CAI", Johannesburg: "JNB", "Cape Town": "CPT", Casablanca: "CAS",
};

/* Old time zone names some browsers still report. */
const ALIASES: Record<string, string> = {
  "Asia/Calcutta": "Asia/Kolkata",
  "Asia/Saigon": "Asia/Ho_Chi_Minh",
  "Asia/Katmandu": "Asia/Kathmandu",
  "Asia/Rangoon": "Asia/Yangon",
  "Asia/Istanbul": "Europe/Istanbul",
  "Europe/Kiev": "Europe/Kyiv",
  "America/Buenos_Aires": "America/Argentina/Buenos_Aires",
  "Pacific/Truk": "Pacific/Chuuk",
  "UTC": "Europe/London",
  "Etc/UTC": "Europe/London",
};

export function codeFor(city: string) {
  const known = CODES[city];
  if (known) return known;
  const plain = city.normalize("NFD").replace(/[^A-Za-z]/g, "");
  return (plain.slice(0, 3) || "YOU").toUpperCase();
}

/** "51.5°N 0.1°W" */
export function formatCoords(lat: number, lon: number) {
  return `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? "N" : "S"} ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? "E" : "W"}`;
}

/** Great-circle distance in km. */
export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const R = 6371;
  const r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r;
  const dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

async function fromTimeZone(): Promise<Visitor | null> {
  const raw = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (!raw) return null;
  const tz = ALIASES[raw] ?? raw;
  const { TZ } = await import("./tz-table");
  const hit = TZ[tz];
  if (!hit) return null;
  const city = tz.split("/").pop()!.replace(/_/g, " ");
  return { city, code: codeFor(city), lat: hit[0], lon: hit[1], source: "tz" };
}

async function fromServer(): Promise<Visitor | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 1800);
  try {
    const res = await fetch("/api/geo", { signal: ctrl.signal, cache: "no-store" });
    if (!res.ok) return null;
    const j = (await res.json()) as { city: string | null; lat: number; lon: number } | null;
    if (!j || !Number.isFinite(j.lat) || !Number.isFinite(j.lon)) return null;
    const city = j.city || "Your city";
    return { city, code: codeFor(city), lat: j.lat, lon: j.lon, source: "ip" };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

let cached: Promise<Visitor | null> | null = null;

/** The same one-per-page-view lookup as useVisitor, as a promise (the preloader uses it). */
export function getVisitor() {
  cached ??= fromServer().then((s) => s ?? fromTimeZone().catch(() => null));
  return cached;
}

/** The visitor's approximate city: from the server when it knows, else from the time zone. One lookup per page view. */
export function useVisitor() {
  const [v, setV] = useState<Visitor | null>(null);
  useEffect(() => {
    let live = true;
    getVisitor().then((res) => live && setV(res));
    return () => {
      live = false;
    };
  }, []);
  return v;
}
