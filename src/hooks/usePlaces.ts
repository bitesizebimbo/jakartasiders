import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Place, SocialMention } from "@/types/place";
import { tiktokProvider } from "@/lib/tiktok/provider";

export const placesQueryOptions = {
  queryKey: ["places"],
  queryFn: async (): Promise<Place[]> => {
    const { data, error } = await supabase
      .from("places")
      .select("*")
      .order("viral_score", { ascending: false });
    if (error) throw error;
    return (data ?? []) as unknown as Place[];
  },
  staleTime: 60_000,
};

export function usePlaces() {
  return useQuery(placesQueryOptions);
}

export function usePlace(slug: string) {
  return useQuery({
    queryKey: ["place", slug],
    queryFn: async (): Promise<Place | null> => {
      const { data, error } = await supabase
        .from("places")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return (data as unknown as Place) ?? null;
    },
  });
}

export function usePlaceMentions(placeId: string | undefined) {
  return useQuery({
    queryKey: ["mentions", placeId],
    enabled: Boolean(placeId),
    queryFn: async (): Promise<SocialMention[]> =>
      tiktokProvider.getRecentMentions(placeId as string, 12),
  });
}
