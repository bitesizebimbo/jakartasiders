import { Link } from "@tanstack/react-router";
import { Wordmark } from "@/components/brand/Wordmark";

const ITEMS = [
  { to: "/", label: "Map", glyph: "◎" },
  { to: "/explore", label: "Explore", glyph: "◍" },
  { to: "/saved", label: "Saved", glyph: "◇" },
  { to: "/profile", label: "Profile", glyph: "●" },
] as const;

export function AppNav() {
  return (
    <>
      {/* Mobile: bottom bar */}
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-[900] border-t border-border bg-surface/95 backdrop-blur md:hidden">
        <ul className="grid grid-cols-4 pt-2">
          {ITEMS.map((it) => (
            <li key={it.to}>
              <Link
                to={it.to}
                activeOptions={{ exact: it.to === "/" }}
                className="group flex flex-col items-center gap-1 py-1 text-muted-foreground data-[status=active]:text-foreground"
              >
                <span className="text-base leading-none">{it.glyph}</span>
                <span className="label-mono">{it.label}</span>
                <span className="h-px w-4 bg-transparent group-data-[status=active]:bg-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Desktop: floating pill */}
      <nav className="fixed left-1/2 top-4 z-[900] hidden -translate-x-1/2 items-center gap-1 rounded-sm border border-border bg-surface/95 px-2 py-2 backdrop-blur md:flex">
        <Link to="/" className="px-3">
          <Wordmark />
        </Link>
        <span className="mx-1 h-4 w-px bg-border" />
        {ITEMS.map((it) => (
          <Link
            key={it.to}
            to={it.to}
            activeOptions={{ exact: it.to === "/" }}
            className="label-mono rounded-sm px-3 py-2 text-muted-foreground transition-colors hover:text-foreground data-[status=active]:bg-foreground data-[status=active]:text-background"
          >
            {it.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
