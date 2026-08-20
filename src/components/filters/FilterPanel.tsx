import { useState } from "react";
import { CUISINES, PLACE_TYPE_LABEL, type PlaceType } from "@/types/place";
import {
  DEFAULT_FILTERS,
  activeFilterCount,
  type Filters,
} from "@/lib/filters";

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`label-mono rounded-sm border px-2.5 py-2 transition-colors ${
        active
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-surface text-muted-foreground hover:border-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="label-mono mb-2 text-muted-foreground">{title}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

export function FilterPanel({
  filters,
  onChange,
  resultCount,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  resultCount: number;
}) {
  const [open, setOpen] = useState(false);
  const count = activeFilterCount(filters);

  const toggleIn = <T,>(arr: T[], v: T) =>
    arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];

  return (
    <div className="pointer-events-auto">
      <div className="flex items-center gap-1.5">
        {(["ALL", "VIRAL", "HIDDEN_GEM"] as const).map((s) => (
          <button
            key={s}
            onClick={() => onChange({ ...filters, status: s })}
            className={`label-mono rounded-sm border px-3 py-2.5 backdrop-blur transition-colors ${
              filters.status === s
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-surface/95 text-muted-foreground"
            }`}
          >
            {s === "ALL" ? "All" : s === "VIRAL" ? "Viral ↑" : "Gems ◇"}
          </button>
        ))}
        <button
          onClick={() => setOpen((v) => !v)}
          className={`label-mono rounded-sm border px-3 py-2.5 backdrop-blur transition-colors ${
            open || count
              ? "border-foreground bg-surface text-foreground"
              : "border-border bg-surface/95 text-muted-foreground"
          }`}
        >
          Filters{count ? ` · ${count}` : ""}
        </button>
      </div>

      {open && (
        <div className="gv-rise mt-2 max-h-[55vh] w-[min(92vw,380px)] space-y-4 overflow-y-auto rounded-sm border border-border bg-surface p-4">
          <Group title="Category">
            {(Object.keys(PLACE_TYPE_LABEL) as PlaceType[]).map((t) => (
              <Chip
                key={t}
                active={filters.types.includes(t)}
                onClick={() =>
                  onChange({ ...filters, types: toggleIn(filters.types, t) })
                }
              >
                {PLACE_TYPE_LABEL[t]}
              </Chip>
            ))}
          </Group>

          <Group title="Cuisine">
            {CUISINES.map((c) => (
              <Chip
                key={c}
                active={filters.cuisines.includes(c)}
                onClick={() =>
                  onChange({
                    ...filters,
                    cuisines: toggleIn(filters.cuisines, c as string),
                  })
                }
              >
                {c}
              </Chip>
            ))}
          </Group>

          <Group title="Price">
            {[1, 2, 3, 4].map((p) => (
              <Chip
                key={p}
                active={filters.prices.includes(p)}
                onClick={() =>
                  onChange({ ...filters, prices: toggleIn(filters.prices, p) })
                }
              >
                {"$".repeat(p)}
              </Chip>
            ))}
          </Group>

          <Group title="Drinks">
            {(
              [
                ["ANY", "Any"],
                ["alcohol", "Alcohol available"],
                ["non_alcohol", "Non-alcohol focused"],
              ] as const
            ).map(([v, label]) => (
              <Chip
                key={v}
                active={filters.beverage === v}
                onClick={() => onChange({ ...filters, beverage: v })}
              >
                {label}
              </Chip>
            ))}
          </Group>

          <Group title="Audience">
            {(
              [
                ["ANY", "Any"],
                ["LOCAL", "Mostly locals"],
                ["MIXED", "Mixed"],
                ["TOURIST", "Mostly tourists"],
              ] as const
            ).map(([v, label]) => (
              <Chip
                key={v}
                active={filters.audience === v}
                onClick={() => onChange({ ...filters, audience: v })}
              >
                {label}
              </Chip>
            ))}
          </Group>

          <Group title="Distance">
            {[1, 3, 5, 10].map((d) => (
              <Chip
                key={d}
                active={filters.distanceKm === d}
                onClick={() =>
                  onChange({
                    ...filters,
                    distanceKm: filters.distanceKm === d ? null : d,
                  })
                }
              >
                {`< ${d} km`}
              </Chip>
            ))}
          </Group>

          <div className="flex items-center justify-between border-t border-border pt-3">
            <span className="numeral text-xs text-muted-foreground">
              {String(resultCount).padStart(3, "0")} places
            </span>
            <button
              className="label-mono text-muted-foreground underline underline-offset-4 hover:text-foreground"
              onClick={() =>
                onChange({ ...DEFAULT_FILTERS, query: filters.query })
              }
            >
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
