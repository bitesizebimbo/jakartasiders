import { Link } from "@tanstack/react-router";
import type { Place } from "@/types/place";
import { PLACE_TYPE_LABEL, priceLabel } from "@/types/place";
import { StatusBadge } from "@/components/place/StatusBadge";
import { formatDistance, haversineKm } from "@/lib/geo";
import { directionsUrl } from "@/lib/google/maps";
import { useSession } from "@/context/session";

export function PlaceSheet({
  place,
  origin,
  onClose,
}: {
  place: Place;
  origin: { lat: number; lng: number } | null;
  onClose: () => void;
}) {
  const { isSaved, toggleSave } = useSession();
  const saved = isSaved(place.id);
  const distance = origin
    ? formatDistance(
        haversineKm(origin, { lat: place.latitude, lng: place.longitude }),
      )
    : null;

  const stats: [string, string][] = [
    ["Viral score", `${place.viral_score}/100`],
    ["Local crowd", `${place.local_score}%`],
    ["TikTok / 7d", `${place.tiktok_mentions_7d} posts`],
    ["Google", place.google_rating ? `${place.google_rating}` : "—"],
    ["Distance", distance ?? "Enable location"],
    ["Price", priceLabel(place.price_level)],
  ];

  return (
    <div className="gv-sheet safe-bottom pointer-events-auto w-full rounded-t-md border-t border-border bg-surface md:w-[380px] md:rounded-sm md:border">
      <div className="flex justify-center py-2 md:hidden">
        <span className="h-1 w-9 rounded-full bg-border" />
      </div>

      <div className="px-5 pb-4 pt-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold leading-tight">
              {place.name}
            </h2>
            <p className="label-mono mt-1.5 text-muted-foreground">
              {place.cuisines[0] ?? PLACE_TYPE_LABEL[place.place_type]} ·{" "}
              {place.neighborhood}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="-mr-1 -mt-1 p-1 text-muted-foreground hover:text-foreground"
          >
            ✕
          </button>
        </div>

        <div className="mt-3">
          <StatusBadge classification={place.classification} size="lg" />
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-x-3 gap-y-3 border-t border-border pt-4">
          {stats.map(([k, v]) => (
            <div key={k}>
              <dt className="label-mono text-muted-foreground">{k}</dt>
              <dd className="numeral mt-1 text-sm">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 grid grid-cols-3 gap-1.5">
          <Link
            to="/place/$slug"
            params={{ slug: place.slug }}
            className="label-mono flex items-center justify-center rounded-sm bg-foreground py-3 text-background"
          >
            View
          </Link>
          <button
            onClick={() => toggleSave(place.id)}
            className={`label-mono flex items-center justify-center gap-1 rounded-sm border py-3 transition-colors ${
              saved
                ? "border-foreground bg-muted text-foreground"
                : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
            }`}
          >
            {saved ? "◆ Saved" : "◇ Save"}
          </button>
          <a
            href={directionsUrl(place, origin)}
            target="_blank"
            rel="noreferrer"
            className="label-mono flex items-center justify-center rounded-sm border border-border py-3 text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
          >
            Directions
          </a>
        </div>
      </div>
    </div>
  );
}
