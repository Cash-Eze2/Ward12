import { ExternalLink, Loader2, LocateFixed, Navigation } from "lucide-react";
import { useState } from "react";
import { directionsUrl, findNearby, mapsSearchUrl, type NearbyKind, type NearbyPlace } from "@/lib/nearby";

type State =
  | { s: "idle" } | { s: "locating" } | { s: "searching" }
  | { s: "done"; places: NearbyPlace[]; lat: number; lon: number }
  | { s: "error"; msg: string; lat?: number; lon?: number };

const LABEL: Record<NearbyKind, string> = { pharmacy: "pharmacies", clinic: "clinics and doctors", emergency: "hospitals" };

export function NearbyFinder({ kind }: { kind: NearbyKind }) {
  const [st, setSt] = useState<State>({ s: "idle" });

  const locate = () => {
    if (!("geolocation" in navigator)) return setSt({ s: "error", msg: "Your browser cannot share your location." });
    setSt({ s: "locating" });
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const { latitude: lat, longitude: lon } = coords;
        setSt({ s: "searching" });
        try {
          setSt({ s: "done", places: await findNearby(kind, lat, lon), lat, lon });
        } catch {
          setSt({ s: "error", msg: "We couldn't load nearby places right now.", lat, lon });
        }
      },
      () => setSt({ s: "error", msg: "Location access was not allowed. You can still search in Google Maps." }),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };

  const busy = st.s === "locating" || st.s === "searching";
  const lat = st.s === "done" || st.s === "error" ? st.lat : undefined;
  const lon = st.s === "done" || st.s === "error" ? st.lon : undefined;

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-semibold"><LocateFixed className="h-5 w-5 text-primary" aria-hidden="true" />Real {LABEL[kind]} near you</h2>
        <p className="text-sm text-muted-foreground">Uses your device location and OpenStreetMap. Your location stays in your browser.</p>
      </div>
      <button
        type="button" onClick={locate} disabled={busy}
        className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-primary px-5 font-semibold text-primary-foreground disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <LocateFixed className="h-5 w-5" aria-hidden="true" />}
        {st.s === "locating" ? "Finding your location…" : st.s === "searching" ? "Searching nearby…" : st.s === "done" ? "Search again" : "Use my location"}
      </button>

      {st.s === "error" && <p className="rounded-lg bg-muted/40 p-3 text-sm">{st.msg}</p>}
      {st.s === "done" && st.places.length === 0 && <p className="rounded-lg bg-muted/40 p-3 text-sm">No {LABEL[kind]} found close by on OpenStreetMap.</p>}
      {st.s === "done" && st.places.length > 0 && (
        <ul className="space-y-2">
          {st.places.map((p) => (
            <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border/60 bg-muted/20 p-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">{p.name}</p>
                <p className="truncate text-sm text-muted-foreground">{p.distanceKm.toFixed(1)} km away{p.address ? ` · ${p.address}` : ""}</p>
              </div>
              <a href={directionsUrl(p)} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-muted">
                <Navigation className="h-4 w-4" aria-hidden="true" />Directions
              </a>
            </li>
          ))}
        </ul>
      )}
      {(st.s === "done" || st.s === "error") && (
        <a href={mapsSearchUrl(kind, lat, lon)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline">
          Search nearby in Google Maps<ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      )}
      <p className="text-xs text-muted-foreground">Check opening hours before you go. In an emergency, call your local emergency number.</p>
    </div>
  );
}