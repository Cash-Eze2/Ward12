// Real nearby places from OpenStreetMap (Overpass API). Free, no key. Browser-side.
export type NearbyKind = "pharmacy" | "clinic" | "emergency";
export type NearbyPlace = { id: string; name: string; lat: number; lon: number; distanceKm: number; address: string | null };

export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const dLat = r(bLat - aLat);
  const dLon = r(bLon - aLon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function overpassQuery(kind: NearbyKind, lat: number, lon: number): string {
  const around = `(around:${kind === "emergency" ? 15000 : 5000},${lat},${lon})`;
  const tags =
    kind === "pharmacy" ? ['["amenity"="pharmacy"]', '["healthcare"="pharmacy"]']
    : kind === "clinic" ? ['["amenity"="clinic"]', '["amenity"="doctors"]', '["healthcare"="clinic"]']
    : ['["amenity"="hospital"]', '["healthcare"="hospital"]'];
  return `[out:json][timeout:20];(${tags.map((t) => `nwr${t}${around};`).join("")});out center 60;`;
}

type OsmEl = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> };

export function parseOverpass(json: { elements?: OsmEl[] }, lat: number, lon: number, limit = 5): NearbyPlace[] {
  const out: NearbyPlace[] = [];
  for (const el of json.elements ?? []) {
    const pLat = el.lat ?? el.center?.lat;
    const pLon = el.lon ?? el.center?.lon;
    if (pLat == null || pLon == null) continue;
    const t = el.tags ?? {};
    const street = [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ");
    const address = [street, t["addr:city"]].filter(Boolean).join(", ") || null;
    out.push({ id: `${el.type}/${el.id}`, name: t["name"] ?? "Unnamed place", lat: pLat, lon: pLon, distanceKm: distanceKm(lat, lon, pLat, pLon), address });
  }
  return out.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, limit);
}

const OVERPASS_SERVERS = ["https://overpass-api.de/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"];

export async function findNearby(kind: NearbyKind, lat: number, lon: number): Promise<NearbyPlace[]> {
  const body = new URLSearchParams({ data: overpassQuery(kind, lat, lon) });
  for (const url of OVERPASS_SERVERS) {
    try {
      const res = await fetch(url, { method: "POST", body });
      if (res.ok) return parseOverpass(await res.json(), lat, lon);
    } catch { /* try the next server */ }
  }
  throw new Error("All Overpass servers failed");
}

export const directionsUrl = (p: { lat: number; lon: number }) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`;
export const mapsSearchUrl = (kind: NearbyKind, lat?: number, lon?: number) =>
  `https://www.google.com/maps/search/${encodeURIComponent(kind === "emergency" ? "hospital emergency" : kind)}${lat != null && lon != null ? `/@${lat},${lon},14z` : ""}`;
