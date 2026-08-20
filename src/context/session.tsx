import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/hooks/useAuth";
import { useSavedPlaces, useToggleSave } from "@/hooks/useSaved";
import { AuthModal } from "@/components/auth/AuthModal";

interface SessionValue {
  userId: string | undefined;
  email: string | undefined;
  name: string | undefined;
  avatar: string | undefined;
  loading: boolean;
  savedIds: Set<string>;
  isSaved: (placeId: string) => boolean;
  toggleSave: (placeId: string) => void;
  requireAuth: () => boolean;
  signOut: () => void;
}

const Ctx = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const { user, loading, signOut } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const { data: saved } = useSavedPlaces(user?.id);
  const toggle = useToggleSave(user?.id);

  const savedIds = useMemo(
    () => new Set((saved ?? []).map((s) => s.place_id)),
    [saved],
  );

  const requireAuth = useCallback(() => {
    if (!user) {
      setAuthOpen(true);
      return false;
    }
    return true;
  }, [user]);

  const toggleSave = useCallback(
    (placeId: string) => {
      if (!requireAuth()) return;
      toggle.mutate({ placeId, saved: savedIds.has(placeId) });
    },
    [requireAuth, savedIds, toggle],
  );

  const value: SessionValue = {
    userId: user?.id,
    email: user?.email ?? undefined,
    name:
      (user?.user_metadata?.["full_name"] as string | undefined) ??
      (user?.user_metadata?.["name"] as string | undefined),
    avatar: user?.user_metadata?.["avatar_url"] as string | undefined,
    loading,
    savedIds,
    isSaved: (id) => savedIds.has(id),
    toggleSave,
    requireAuth,
    signOut,
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </Ctx.Provider>
  );
}

export function useSession() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}
