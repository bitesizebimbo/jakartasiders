import type { Place } from "@/types/place";

export function googleMapsUrl(place: Place) {
  if (place.google_maps_url) return place.google_maps_url;
  if (place.google_place_id) {
    return `https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}&query_place_id=${place.google_place_id}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`;
}

export function directionsUrl(
  place: Place,
  origin?: { lat: number; lng: number } | null,
) {
  const params = new URLSearchParams({
    api: "1",
    destination: `${place.latitude},${place.longitude}`,
  });
  if (place.google_place_id)
    params.set("destination_place_id", place.google_place_id);
  if (origin) params.set("origin", `${origin.lat},${origin.lng}`);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
