import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface SavedRow {
  id: string;
  place_id: string;
  created_at: string;
}

export interface Collection {
  id: string;
  name: string;
  created_at: string;
}

export function useSavedPlaces(userId: string | undefined) {
  return useQuery({
    queryKey: ["saved", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<SavedRow[]> => {
      const { data, error } = await supabase
        .from("saved_places")
        .select("id, place_id, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as SavedRow[];
    },
  });
}

export function useToggleSave(userId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      placeId,
      saved,
    }: {
      placeId: string;
      saved: boolean;
    }) => {
      if (!userId) throw new Error("Not signed in");
      if (saved) {
        const { error } = await supabase
          .from("saved_places")
          .delete()
          .eq("place_id", placeId)
          .eq("user_id", userId);
        if (error) throw error;
        return false;
      }
      const { error } = await supabase
        .from("saved_places")
        .insert({ place_id: placeId, user_id: userId });
      if (error) throw error;
      return true;
    },
    onSuccess: (nowSaved) => {
      qc.invalidateQueries({ queryKey: ["saved"] });
      toast(nowSaved ? "Saved to your library" : "Removed from your library");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useCollections(userId: string | undefined) {
  return useQuery({
    queryKey: ["collections", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<Collection[]> => {
      const { data, error } = await supabase
        .from("collections")
        .select("id, name, created_at")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Collection[];
    },
  });
}

export function useCollectionPlaces(userId: string | undefined) {
  return useQuery({
    queryKey: ["collection_places", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<
      { id: string; collection_id: string; place_id: string }[]
    > => {
      const { data, error } = await supabase
        .from("collection_places")
        .select("id, collection_id, place_id");
      if (error) throw error;
      return (data ?? []) as {
        id: string;
        collection_id: string;
        place_id: string;
      }[];
    },
  });
}

export function useCollectionMutations(userId: string | undefined) {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["collections"] });
    qc.invalidateQueries({ queryKey: ["collection_places"] });
  };

  const create = useMutation({
    mutationFn: async (name: string) => {
      if (!userId) throw new Error("Not signed in");
      const { error } = await supabase
        .from("collections")
        .insert({ name, user_id: userId });
      if (error) throw error;
    },
    onSuccess: () => {
      invalidate();
      toast("Collection created");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const rename = useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { error } = await supabase
        .from("collections")
        .update({ name })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("collections").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidate();
      toast("Collection deleted");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const togglePlace = useMutation({
    mutationFn: async ({
      collectionId,
      placeId,
      present,
    }: {
      collectionId: string;
      placeId: string;
      present: boolean;
    }) => {
      if (present) {
        const { error } = await supabase
          .from("collection_places")
          .delete()
          .eq("collection_id", collectionId)
          .eq("place_id", placeId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("collection_places")
          .insert({ collection_id: collectionId, place_id: placeId });
        if (error) throw error;
      }
    },
    onSuccess: invalidate,
    onError: (e: Error) => toast.error(e.message),
  });

  return { create, rename, remove, togglePlace };
}
