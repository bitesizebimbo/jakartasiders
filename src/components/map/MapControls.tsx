import type L from "leaflet";
import { JAKARTA_CENTER } from "@/lib/geo";

function getMap() {
  return (window as unknown as { __gvMap?: L.Map }).__gvMap;
}

export function MapControls({
  onLocate,
  locating,
}: {
  onLocate: () => void;
  locating: boolean;
}) {
  const btn =
    "flex size-10 items-center justify-center border-b border-border bg-surface/95 text-sm backdrop-blur transition-colors last:border-b-0 hover:bg-muted";

  return (
    <div className="pointer-events-auto absolute right-3 top-1/2 z-[800] -translate-y-1/2 overflow-hidden rounded-sm border border-border">
      <button
        className={btn}
        aria-label="Zoom in"
        onClick={() => getMap()?.zoomIn()}
      >
        +
      </button>
      <button
        className={btn}
        aria-label="Zoom out"
        onClick={() => getMap()?.zoomOut()}
      >
        −
      </button>
      <button
        className={btn}
        aria-label="Use my location"
        onClick={onLocate}
        disabled={locating}
      >
        {locating ? "···" : "◉"}
      </button>
      <button
        className={btn}
        aria-label="Re-center on Jakarta"
        onClick={() => getMap()?.flyTo(JAKARTA_CENTER, 12)}
      >
        ⌖
      </button>
    </div>
  );
}
