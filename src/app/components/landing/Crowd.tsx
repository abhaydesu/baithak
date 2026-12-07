"use client";

import { useEffect, useRef } from "react";

import { REGULARS, type RegularKind } from "@/lib/regulars";
import Buddy from "./Buddy";
import { stroll, type Walker } from "./stroll";

/* Where each starts, 0 to 1 across and down (and where they stand still for
   anyone who prefers less motion), and how fast they walk. */
export const CAST: { kind: RegularKind; x: number; y: number; speed: number }[] = [
  { kind: "chupa", x: 0.06, y: 0.04, speed: 0.6 },
  { kind: "dhoom", x: 0.9, y: 0.12, speed: 0.85 },
  { kind: "chhotu", x: 0.46, y: 0.44, speed: 0.5 },
  { kind: "mukhiya", x: 1, y: 0.86, speed: 0.65 },
  { kind: "rangu", x: 0.08, y: 0.96, speed: 0.75 },
];

/** Further up the room is further away: smaller, and behind the others. */
const place = (x: number, y: number) => ({
  left: `${(x * 100).toFixed(2)}%`,
  top: `${(y * 100).toFixed(2)}%`,
  translate: `${(x * -100).toFixed(2)}% ${(y * -100).toFixed(2)}%`,
  scale: (0.78 + y * 0.22).toFixed(3),
  zIndex: String(1 + Math.round(y * 90)),
});

/**
 * The regulars, pottering about: each walks off to some other part of the
 * room, steering clear of the rest, stops for a bit, and wanders off again.
 * Hover or tap one and they stop and say who they are. Only runs while on
 * screen.
 */
export default function Crowd() {
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  /* Saying hello: while a mouse is over them, or for a moment after a tap */
  useEffect(() => {
    const members = refs.current.filter((el) => el !== null);
    const timers = new Map<HTMLElement, number>();
    const hello = (el: HTMLElement, on: boolean) => {
      window.clearTimeout(timers.get(el));
      el.dataset.hello = String(on);
    };
    for (const el of members) {
      el.onpointerenter = (e) => e.pointerType === "mouse" && hello(el, true);
      el.onpointerleave = (e) => e.pointerType === "mouse" && hello(el, false);
      el.onpointerup = (e) => {
        if (e.pointerType === "mouse") return;
        for (const other of members) hello(other, other === el);
        timers.set(el, window.setTimeout(() => hello(el, false), 2400));
      };
    }
    return () => {
      for (const t of timers.values()) window.clearTimeout(t);
      for (const el of members) el.onpointerenter = el.onpointerleave = el.onpointerup = null;
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = refs.current[0]?.parentElement;
    if (!root) return;

    const members = CAST.map((_, i) => refs.current[i]!);
    const walkers: Walker[] = CAST.map((c, i) => ({
      x: c.x,
      y: c.y,
      tx: c.x,
      ty: c.y,
      rest: 0.4 + i * 0.5, // seconds before they first set off
      speed: c.speed,
      walking: false,
    }));

    // Everything is measured in body widths, so it holds at any screen size
    const room = { w: 1, h: 1 };
    const ro = new ResizeObserver(() => {
      const { offsetWidth: w, offsetHeight: h } = members[0];
      if (!w) return;
      room.w = (root.clientWidth - w) / w;
      room.h = (root.clientHeight - h) / w;
    });
    ro.observe(root);

    let frame = 0;
    let last = 0;
    let visible = false;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      walkers.forEach((w, i) => (w.held = members[i].dataset.hello === "true"));
      stroll(walkers, dt, room);
      walkers.forEach((w, i) => {
        const el = members[i];
        el.dataset.walking = String(w.walking);
        if (!w.walking) return;
        el.style.setProperty("--face", w.tx < w.x ? "-1" : "1");
        Object.assign(el.style, place(w.x, w.y));
      });
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    });
    io.observe(root);
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden="true" className="lp-crowd">
      {CAST.map((c, i) => (
        <div
          key={c.kind}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="lp-crowd-member"
          style={{ ...place(c.x, c.y), "--i": i } as React.CSSProperties}
        >
          <span className="lp-crowd-tag">
            {REGULARS[c.kind].name}
            <span>{REGULARS[c.kind].role.toLowerCase()}</span>
          </span>
          <div className="lp-crowd-body">
            <Buddy kind={c.kind} className="lp-crowd-buddy w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
