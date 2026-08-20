export function ScoreBlock({
  label,
  value,
  caption,
  emphasis = false,
}: {
  label: string;
  value: number | string;
  caption?: string;
  emphasis?: boolean;
}) {
  return (
    <div
      className={`hairline rounded-sm p-3 ${emphasis ? "bg-foreground text-background" : "bg-surface"}`}
    >
      <p
        className={`label-mono ${emphasis ? "text-background/60" : "text-muted-foreground"}`}
      >
        {label}
      </p>
      <p className="numeral mt-2 text-3xl font-semibold leading-none">
        {typeof value === "number" ? String(value).padStart(3, "0") : value}
      </p>
      {caption && (
        <p
          className={`numeral mt-2 text-[10px] ${emphasis ? "text-background/70" : "text-muted-foreground"}`}
        >
          {caption}
        </p>
      )}
    </div>
  );
}
