"use client";

import { useState, useSyncExternalStore } from "react";

import { MoonIcon, SunIcon, type IconState } from "./icons/bubbly-icons";

/*
 * The theme switch: interract's bubbly sun and moon on a plain icon button.
 * On click, the new theme spreads across the page in a circle from the
 * button (View Transitions), with a little wall-switch snap.
 */

const KEY = "baithak-theme";
const CHROME = { light: "#fbfaf8", dark: "#100f0e" };

const REVEAL_MS = 650;

/** Mobile browser chrome follows <meta theme-color>, whose media queries only
 *  know the system theme. The first matching tag wins, so ours goes ahead of
 *  those. React owns the others: removing them breaks the next navigation. */
function paintChrome(theme: "light" | "dark") {
  let meta = document.querySelector<HTMLMetaElement>("meta[data-theme-choice]");
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.dataset.themeChoice = "";
    document.head.prepend(meta);
  }
  meta.content = CHROME[theme];
}

function resolved(): "light" | "dark" {
  const set = document.documentElement.dataset.theme;
  if (set === "light" || set === "dark") return set;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribe(notify: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const obs = new MutationObserver(notify);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  mq.addEventListener("change", notify);
  return () => {
    obs.disconnect();
    mq.removeEventListener("change", notify);
  };
}

/* A wall-switch contact snap: a 16ms band-passed burst of noise */
let audioCtx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
function snap(up: boolean) {
  try {
    audioCtx ??= new AudioContext();
    if (audioCtx.state === "suspended") void audioCtx.resume();
    if (!noise) {
      noise = audioCtx.createBuffer(1, Math.ceil(audioCtx.sampleRate * 0.05), audioCtx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const at = audioCtx.currentTime + 0.005;
    const src = audioCtx.createBufferSource();
    const band = audioCtx.createBiquadFilter();
    const amp = audioCtx.createGain();
    src.buffer = noise;
    band.type = "bandpass";
    band.frequency.value = 3200 * (up ? 1 : 0.84);
    band.Q.value = 1.4;
    amp.gain.setValueAtTime(0.4, at);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + 0.016);
    src.connect(band).connect(amp).connect(audioCtx.destination);
    src.onended = () => src.disconnect();
    src.start(at);
    src.stop(at + 0.026);
  } catch {}
}

/**
 * A sun in light mode, a moon in dark. Which icon shows is decided in CSS
 * from <html data-theme> and the system setting, so it's right on first
 * paint, before React hydrates.
 */
export default function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, resolved, () => "light");
  const dark = theme === "dark";

  const [state, setState] = useState<IconState>("rest");

  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const next = dark ? "light" : "dark";
    const root = document.documentElement;
    snap(next === "light");

    const apply = () => {
      root.dataset.theme = next;
      paintChrome(next);
      try {
        localStorage.setItem(KEY, next);
      } catch {}
    };

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> };
    };
    if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }

    // the new theme spreads out in a circle from the button
    const box = e.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add("theme-flip");
    const t = doc.startViewTransition(apply);
    t.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
          { duration: REVEAL_MS, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
    t.finished.finally(() => root.classList.remove("theme-flip"));
  }

  // Only the icon on show follows the pointer, so the other one plays its
  // animation as it arrives.
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
      onPointerEnter={() => setState("hover")}
      onPointerLeave={() => setState("rest")}
      onPointerDown={() => setState("press")}
      onPointerUp={() => setState("hover")}
      onPointerCancel={() => setState("rest")}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && setState("hover")}
      onBlur={() => setState("rest")}
      className={`icon-btn ${className ?? ""}`}
    >
      <span className="theme-icon theme-icon-sun">
        <SunIcon size={24} state={dark ? "rest" : state} />
      </span>
      <span className="theme-icon theme-icon-moon">
        <MoonIcon size={24} state={dark ? state : "rest"} />
      </span>
    </button>
  );
}
