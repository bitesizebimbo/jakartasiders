import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";
import { Wordmark } from "@/components/brand/Wordmark";

export function AuthModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);

  async function signIn() {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setBusy(false);
      toast.error("Sign-in failed. Please try again.");
      return;
    }
    if (result.redirected) return;
    setBusy(false);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[360px] gap-0 rounded-sm border-border bg-surface p-0">
        <div className="dot-grid h-16 border-b border-border" />
        <div className="p-6">
          <Wordmark className="text-muted-foreground" />
          <h2 className="mt-5 text-2xl font-bold leading-tight">
            Save your Jakarta discoveries
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Browsing stays open to everyone. An account only keeps your saved
            places and collections in sync.
          </p>
          <button
            onClick={signIn}
            disabled={busy}
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-sm bg-foreground px-4 py-3.5 text-sm font-medium text-background transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
              <path
                fill="currentColor"
                d="M21.6 12.23c0-.7-.06-1.37-.18-2.02H12v3.82h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.9-1.74 2.98-4.3 2.98-7.32Z"
              />
              <path
                fill="currentColor"
                d="M12 22c2.7 0 4.96-.9 6.62-2.44l-3.24-2.5c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.75-5.59-4.1H3.06v2.58A10 10 0 0 0 12 22Z"
                opacity=".8"
              />
              <path
                fill="currentColor"
                d="M6.41 13.92a6 6 0 0 1 0-3.84V7.5H3.06a10 10 0 0 0 0 9l3.35-2.58Z"
                opacity=".6"
              />
              <path
                fill="currentColor"
                d="M12 5.86c1.47 0 2.79.5 3.83 1.5l2.87-2.87C16.95 2.9 14.7 2 12 2a10 10 0 0 0-8.94 5.5l3.35 2.58C7.2 7.6 9.4 5.86 12 5.86Z"
                opacity=".9"
              />
            </svg>
            {busy ? "Opening Google…" : "Continue with Google"}
          </button>
          <p className="label-mono mt-4 text-center text-muted-foreground">
            No feed. No spam. Just your list.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
