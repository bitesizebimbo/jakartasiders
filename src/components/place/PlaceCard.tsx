import { Link } from "@tanstack/react-router";
import type { Place } from "@/types/place";
import { PLACE_TYPE_LABEL, priceLabel } from "@/types/place";
import { StatusBadge } from "@/components/place/StatusBadge";
import { formatDistance, haversineKm } from "@/lib/geo";
import { useSession } from "@/context/session";

export function PlaceCard({
  place,
  origin,
  compact = false,
}: {
  place: Place;
  origin?: { lat: number; lng: number } | null;
  compact?: boolean;
}) {
  const { isSaved, toggleSave } = useSession();
  const saved = isSaved(place.id);
  const distance = origin
    ? formatDistance(
        haversineKm(origin, { lat: place.latitude, lng: place.longitude }),
      )
    : null;

  return (
    <article
      className={`gv-rise hairline group relative flex flex-col justify-between rounded-sm bg-surface p-4 transition-colors hover:border-foreground ${
        compact ? "w-[240px] shrink-0" : ""
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <StatusBadge classification={place.classification} />
          <button
            aria-label={saved ? "Remove from saved" : "Save place"}
            onClick={() => toggleSave(place.id)}
            className={`-mr-1 -mt-1 rounded-sm p-1 text-base leading-none transition-colors ${
              saved ? "gv-pop text-foreground" : "text-muted-foreground"
            } hover:text-foreground`}
          >
            {saved ? "◆" : "◇"}
          </button>
        </div>

        <Link
          to="/place/$slug"
          params={{ slug: place.slug }}
          className="mt-3 block"
        >
          <h3 className="text-base font-semibold leading-snug">{place.name}</h3>
          <p className="label-mono mt-1.5 text-muted-foreground">
            {place.neighborhood} · {place.cuisines[0] ?? PLACE_TYPE_LABEL[place.place_type]} ·{" "}
            {priceLabel(place.price_level)}
          </p>
        </Link>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-3">
        <div>
          <dt className="label-mono text-muted-foreground">Viral</dt>
          <dd className="numeral text-sm">{place.viral_score}</dd>
        </div>
        <div>
          <dt className="label-mono text-muted-foreground">Gem</dt>
          <dd className="numeral text-sm">{place.gem_score}</dd>
        </div>
        <div>
          <dt className="label-mono text-muted-foreground">
            {distance ? "Away" : "Local"}
          </dt>
          <dd className="numeral text-sm">
            {distance ?? `${place.local_score}%`}
          </dd>
        </div>
      </dl>
    </article>
  );
}
