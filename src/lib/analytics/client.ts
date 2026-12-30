import type { EventType, TrackPayload } from "./events";

type UmamiEventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: {
      track: (event?: string | Record<string, unknown>, data?: UmamiEventData) => void;
    };
  }
}

function id(storage: Storage, key: string) {
  try {
    let value = storage.getItem(key);
    if (!value) {
      value = crypto.randomUUID();
      storage.setItem(key, value);
    }
    return value;
  } catch {
    return "unknown";
  }
}

/** Fire-and-forget event. Never throws, never blocks the UI. */
export function track(type: EventType, extra: { game?: string } = {}) {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/admin")) return;

  // Umami auto-tracks pageviews and SPA navigations; only forward custom events.
  if (type !== "pageview") {
    try {
      if (extra.game) {
        window.umami?.track(type, { game: extra.game });
      } else {
        window.umami?.track(type);
      }
    } catch {
      /* analytics must never break the app */
    }
  }

  const payload: TrackPayload = {
    type,
    path: window.location.pathname,
    referrer: document.referrer || undefined,
    source: new URLSearchParams(window.location.search).get("utm_source") ?? undefined,
    vid: id(localStorage, "vybrid-vid"),
    sid: id(sessionStorage, "vybrid-sid"),
    ...extra,
  };
  const body = JSON.stringify(payload);

  try {
    if (navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) {
      return;
    }
    void fetch("/api/track", { method: "POST", body, keepalive: true });
  } catch {
    /* analytics must never break the app */
  }
}
