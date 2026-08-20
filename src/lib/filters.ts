import type { Place, PlaceType } from "@/types/place";
import { haversineKm } from "@/lib/geo";

export interface Filters {
  status: "ALL" | "VIRAL" | "HIDDEN_GEM";
  types: PlaceType[];
  cuisines: string[];
  prices: number[];
  beverage: "ANY" | "alcohol" | "non_alcohol";
  audience: "ANY" | "LOCAL" | "MIXED" | "TOURIST";
  distanceKm: number | null;
  query: string;
}

export const DEFAULT_FILTERS: Filters = {
  status: "ALL",
  types: [],
  cuisines: [],
  prices: [],
  beverage: "ANY",
  audience: "ANY",
  distanceKm: null,
  query: "",
};

export function activeFilterCount(f: Filters) {
  return (
    (f.status !== "ALL" ? 1 : 0) +
    f.types.length +
    f.cuisines.length +
    f.prices.length +
    (f.beverage !== "ANY" ? 1 : 0) +
    (f.audience !== "ANY" ? 1 : 0) +
    (f.distanceKm ? 1 : 0)
  );
}

export function applyFilters(
  places: Place[],
  f: Filters,
  origin?: { lat: number; lng: number } | null,
) {
  const q = f.query.trim().toLowerCase();
  return places.filter((p) => {
    if (f.status !== "ALL" && p.classification !== f.status) return false;
    if (f.types.length && !f.types.includes(p.place_type)) return false;
    if (f.cuisines.length && !f.cuisines.some((c) => p.cuisines.includes(c)))
      return false;
    if (f.prices.length && !f.prices.includes(p.price_level)) return false;
    if (f.beverage === "alcohol" && p.beverage_type === "non_alcohol")
      return false;
    if (f.beverage === "non_alcohol" && p.beverage_type === "alcohol")
      return false;
    if (f.audience !== "ANY" && p.audience_type !== f.audience) return false;
    if (f.distanceKm && origin) {
      const d = haversineKm(origin, { lat: p.latitude, lng: p.longitude });
      if (d > f.distanceKm) return false;
    }
    if (q) {
      const hay = [
        p.name,
        p.neighborhood,
        p.place_type.replace("_", " "),
        p.description ?? "",
        ...p.cuisines,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
