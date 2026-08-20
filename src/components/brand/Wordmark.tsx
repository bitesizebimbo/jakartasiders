export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`font-display text-[15px] font-bold uppercase tracking-[0.18em] ${className}`}
    >
      Gem<span className="text-muted-foreground">/</span>Viral
    </span>
  );
}
