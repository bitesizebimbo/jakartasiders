import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import type { Place } from "@/types/place";
import { JAKARTA_BOUNDS, JAKARTA_CENTER } from "@/lib/geo";

interface Cluster {
  key: string;
  lat: number;
  lng: number;
  places: Place[];
}

function clusterPlaces(places: Place[], zoom: number): Cluster[] {
  if (zoom >= 14) {
    return places.map((p) => ({
      key: p.id,
      lat: p.latitude,
      lng: p.longitude,
      places: [p],
    }));
  }
  const cell = zoom >= 13 ? 0.012 : zoom >= 12 ? 0.03 : 0.07;
  const buckets = new Map<string, Cluster>();
  for (const p of places) {
    const key = `${Math.round(p.latitude / cell)}:${Math.round(p.longitude / cell)}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.places.push(p);
      existing.lat =
        existing.places.reduce((s, x) => s + x.latitude, 0) /
        existing.places.length;
      existing.lng =
        existing.places.reduce((s, x) => s + x.longitude, 0) /
        existing.places.length;
    } else {
      buckets.set(key, {
        key,
        lat: p.latitude,
        lng: p.longitude,
        places: [p],
      });
    }
  }
  return [...buckets.values()];
}

function pinHtml(place: Place, selected: boolean) {
  const viral = place.classification === "VIRAL";
  const gem = place.classification === "HIDDEN_GEM";
  const dot = viral
    ? `<span class="gv-pulse relative flex size-3.5 items-center justify-center rounded-full bg-[var(--color-foreground)]"></span>`
    : gem
      ? `<span class="relative flex size-3.5 items-center justify-center rounded-full border border-[var(--color-foreground)] bg-[var(--color-surface)]"><span class="text-[6px] leading-none">◇</span></span>`
      : `<span class="relative size-2.5 rounded-full bg-[var(--color-muted-foreground)]"></span>`;

  const label = viral ? "VIRAL" : gem ? "GEM" : "";
  return `<div class="flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 ${
    selected ? "scale-110" : ""
  } transition-transform">
    ${dot}
    ${
      label
        ? `<span class="rounded-sm ${
            viral
              ? "bg-[var(--color-foreground)] text-[var(--color-background)]"
              : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-foreground)]"
          } px-1.5 py-0.5 font-mono text-[8px] font-medium tracking-[0.14em]">${label}</span>`
        : ""
    }
  </div>`;
}

function clusterHtml(count: number) {
  return `<div class="flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--color-foreground)] bg-[var(--color-surface)] font-mono text-[11px] font-medium">${count}</div>`;
}

function MapEvents({
  onZoom,
  onReady,
}: {
  onZoom: (z: number) => void;
  onReady: (m: L.Map) => void;
}) {
  const map = useMap();
  useEffect(() => {
    onReady(map);
    onZoom(map.getZoom());
  }, [map, onReady, onZoom]);
  useMapEvents({ zoomend: (e) => onZoom(e.target.getZoom()) });
  return null;
}

export default function JakartaMap({
  places,
  selectedId,
  onSelect,
  userCoords,
}: {
  places: Place[];
  selectedId: string | null;
  onSelect: (place: Place | null) => void;
  userCoords: { lat: number; lng: number } | null;
}) {
  const [zoom, setZoom] = useState(12);
  const [map, setMap] = useState<L.Map | null>(null);

  const clusters = useMemo(() => clusterPlaces(places, zoom), [places, zoom]);

  useEffect(() => {
    if (!map) return;
    (window as unknown as { __gvMap?: L.Map }).__gvMap = map;
  }, [map]);

  return (
    <MapContainer
      center={JAKARTA_CENTER}
      zoom={12}
      minZoom={10}
      maxZoom={17}
      maxBounds={JAKARTA_BOUNDS}
      maxBoundsViscosity={0.8}
      zoomControl={false}
      attributionControl
      className="size-full"
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png"
        attribution="&copy; OpenStreetMap &copy; CARTO"
      />
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png"
        attribution=""
      />
      <MapEvents onZoom={setZoom} onReady={setMap} />

      {userCoords && (
        <Marker
          position={[userCoords.lat, userCoords.lng]}
          icon={L.divIcon({
            className: "gv-marker",
            html: `<div class="size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--color-surface)] bg-[var(--color-accent)]"></div>`,
          })}
        />
      )}

      {clusters.map((c) =>
        c.places.length === 1 ? (
          <Marker
            key={c.key}
            position={[c.lat, c.lng]}
            icon={L.divIcon({
              className: "gv-marker",
              html: pinHtml(c.places[0]!, c.places[0]!.id === selectedId),
            })}
            eventHandlers={{ click: () => onSelect(c.places[0]!) }}
          />
        ) : (
          <Marker
            key={c.key}
            position={[c.lat, c.lng]}
            icon={L.divIcon({
              className: "gv-marker",
              html: clusterHtml(c.places.length),
            })}
            eventHandlers={{
              click: () => map?.flyTo([c.lat, c.lng], Math.min(zoom + 2, 16)),
            }}
          />
        ),
      )}
    </MapContainer>
  );
}
