import { usePlaceMentions } from "@/hooks/usePlaces";

function compact(n: number | null | undefined) {
  if (!n) return "0";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1000)}K`;
  return String(n);
}

export function TikTokPulse({ placeId }: { placeId: string }) {
  const { data, isLoading, isError } = usePlaceMentions(placeId);

  return (
    <section>
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-lg font-bold uppercase tracking-tight">
          TikTok Pulse
        </h2>
        <span className="label-mono text-muted-foreground">Seeded dataset</span>
      </div>

      {isLoading && (
        <div className="mt-4 space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-sm bg-muted" />
          ))}
        </div>
      )}

      {(isError || (!isLoading && (data ?? []).length === 0)) && (
        <p className="hairline mt-4 rounded-sm bg-muted/40 p-4 text-sm text-muted-foreground">
          Social trend data unavailable.
        </p>
      )}

      <ul className="mt-4 space-y-2">
        {(data ?? []).map((m) => (
          <li key={m.id}>
            <a
              href={m.post_url ?? "#"}
              target="_blank"
              rel="noreferrer"
              className="hairline flex gap-3 rounded-sm bg-surface p-3 transition-colors hover:border-foreground"
            >
              <div className="dot-grid size-16 shrink-0 rounded-sm border border-border" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="numeral text-xs">{m.creator_name}</span>
                  <span className="label-mono text-muted-foreground">
                    {new Date(m.published_at).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                    })}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-muted-foreground">
                  {m.caption}
                </p>
                <p className="numeral mt-2 text-[10px] text-muted-foreground">
                  {compact(m.view_count)} views · {compact(m.like_count)} likes
                </p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
