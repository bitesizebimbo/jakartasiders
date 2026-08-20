import { audienceLabel } from "@/lib/scoring";

export function AudienceMeter({ localScore }: { localScore: number }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="label-mono text-muted-foreground">Who goes here?</span>
        <span className="numeral text-xs">{localScore}% LOCAL</span>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="label-mono">Local</span>
        <div className="relative h-px flex-1 bg-border">
          <span
            className="absolute -top-[5px] size-[11px] -translate-x-1/2 rounded-full bg-foreground"
            style={{ left: `${100 - localScore}%` }}
          />
        </div>
        <span className="label-mono text-muted-foreground">Tourist</span>
      </div>
      <p className="mt-3 font-display text-sm font-semibold">
        {audienceLabel(localScore)}
      </p>
      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
        Audience mix is estimated using aggregate public signals and may not
        perfectly represent actual visitors.
      </p>
    </div>
  );
}
