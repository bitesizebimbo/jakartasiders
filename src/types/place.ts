export type PlaceType =
  | "restaurant"
  | "cafe"
  | "bar"
  | "street_food"
  | "bakery"
  | "dessert";

export type BeverageType = "alcohol" | "non_alcohol" | "both";
export type AudienceType = "LOCAL" | "MIXED" | "TOURIST";
export type Classification = "VIRAL" | "HIDDEN_GEM" | "MIXED";

export interface Place {
  id: string;
  google_place_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  latitude: number;
  longitude: number;
  address: string | null;
  neighborhood: string;
  place_type: PlaceType;
  beverage_type: BeverageType;
  cuisines: string[];
  price_level: number;
  google_rating: number | null;
  google_review_count: number | null;
  google_maps_url: string | null;
  primary_image: string | null;
  viral_score: number;
  gem_score: number;
  local_score: number;
  audience_type: AudienceType;
  classification: Classification;
  tiktok_mentions_7d: number;
  tiktok_mentions_30d: number;
  tiktok_growth_7d: number;
}

export interface SocialMention {
  id: string;
  place_id: string;
  platform: string;
  external_post_id: string | null;
  post_url: string | null;
  creator_name: string | null;
  caption: string | null;
  published_at: string;
  view_count: number | null;
  like_count: number | null;
  comment_count: number | null;
  share_count: number | null;
}

export const PLACE_TYPE_LABEL: Record<PlaceType, string> = {
  restaurant: "Restaurant",
  cafe: "Café",
  bar: "Bar",
  street_food: "Street Food",
  bakery: "Bakery",
  dessert: "Dessert",
};

export const CUISINES = [
  "Indonesian",
  "Padang",
  "Javanese",
  "Sundanese",
  "Balinese",
  "Chinese",
  "Japanese",
  "Korean",
  "Thai",
  "Vietnamese",
  "Indian",
  "Middle Eastern",
  "Italian",
  "French",
  "Western",
  "Fusion",
  "Dessert",
  "Coffee",
] as const;

export function priceLabel(level: number) {
  return "$".repeat(Math.max(1, Math.min(4, level)));
}
