import type { Classification } from "@/types/place";

export function StatusBadge({
  classification,
  size = "sm",
}: {
  classification: Classification;
  size?: "sm" | "lg";
}) {
  const base =
    size === "lg"
      ? "px-3 py-1.5 text-[11px] tracking-[0.2em]"
      : "px-2 py-1 text-[9px] tracking-[0.16em]";

  if (classification === "VIRAL") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-sm bg-foreground font-mono font-medium uppercase text-background ${base}`}
      >
        Viral <span aria-hidden>↑</span>
      </span>
    );
  }
  if (classification === "HIDDEN_GEM") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-sm border border-foreground bg-transparent font-mono font-medium uppercase text-foreground ${base}`}
      >
        Hidden Gem <span aria-hidden>◇</span>
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm border border-border bg-muted font-mono font-medium uppercase text-muted-foreground ${base}`}
    >
      On the edge
    </span>
  );
}
