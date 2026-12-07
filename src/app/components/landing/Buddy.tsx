"use client";

import { useEffect, useRef } from "react";

import type { RegularKind } from "@/lib/regulars";
import { Face, LEGS } from "./faces";
import { PAINT } from "./palette";
import { BODY } from "./shapes";
import "./buddy.css";

/* The regulars: cut-out shapes (see shapes.ts) with ink faces and line limbs. */

/** The phone everyone is passing round, centred on (0, 0). */
export function PhoneShape() {
  return (
    <g>
      <rect x="-13" y="-23" width="26" height="46" rx="6" fill="#1c1917" />
      <rect x="-10" y="-20" width="20" height="40" rx="3.5" fill="#fffaf0" />
      <rect x="-6.5" y="-15" width="13" height="13" rx="3.5" fill="var(--screen, #ff5a36)" />
      <path d="M-6 5H6M-6 11H2" stroke="#1c1917" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
}

/* Shared pointer tracker for all visible `watch` buddies: one listener, one
   IntersectionObserver, and batched DOM reads before writes per frame so we
   never trigger layout thrashing or track off-screen buddies. */
const watchers = new Set<HTMLElement>();
const visibleWatchers = new Set<HTMLElement>();
let sharedIo: IntersectionObserver | null = null;
let sharedFrame = 0;
let pointerX = 0;
let pointerY = 0;

function flushWatchers() {
  sharedFrame = 0;
  if (visibleWatchers.size === 0) return;
  lookAllAt(visibleWatchers, pointerX, pointerY);
}

function onSharedPointerMove(e: PointerEvent) {
  if (visibleWatchers.size === 0) return;
  pointerX = e.clientX;
  pointerY = e.clientY;
  if (!sharedFrame) sharedFrame = requestAnimationFrame(flushWatchers);
}

function subscribeWatcher(el: HTMLElement) {
  if (watchers.size === 0) {
    window.addEventListener("pointermove", onSharedPointerMove, { passive: true });
    if (typeof IntersectionObserver !== "undefined") {
      sharedIo = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const target = entry.target as HTMLElement;
          if (entry.isIntersecting) visibleWatchers.add(target);
          else visibleWatchers.delete(target);
        }
      });
    }
  }
  watchers.add(el);
  visibleWatchers.add(el);
  sharedIo?.observe(el);

  return () => {
    watchers.delete(el);
    visibleWatchers.delete(el);
    sharedIo?.unobserve(el);
    if (watchers.size === 0) {
      window.removeEventListener("pointermove", onSharedPointerMove);
      if (sharedFrame) {
        cancelAnimationFrame(sharedFrame);
        sharedFrame = 0;
      }
      sharedIo?.disconnect();
      sharedIo = null;
    }
  };
}

/**
 * One of the regulars. Their eyes follow the pointer (`watch`), they blink,
 * and their arms go up with `pose`. With `phone`, that hand can hold the
 * phone: it shows while an ancestor has data-holding="true". `bare` leaves
 * off the arms and legs. Purely decorative.
 */
export default function Buddy({
  kind,
  className = "",
  style,
  pose = "rest",
  legs = "stand",
  phone,
  bare = false,
  watch = true,
}: {
  kind: RegularKind;
  className?: string;
  style?: React.CSSProperties;
  pose?: "rest" | "left" | "right" | "cheer";
  legs?: keyof typeof LEGS;
  phone?: "left" | "right";
  bare?: boolean;
  watch?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const color = PAINT[kind];
  const body = BODY[kind];
  const [left, right] = LEGS[legs](body.hip);

  useEffect(() => {
    const el = ref.current;
    if (!watch || !el || !window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return subscribeWatcher(el);
  }, [watch]);

  const arm = (side: "left" | "right") => {
    const s = side === "left" ? 1 : -1;
    return (
      <g transform={`translate(${-s * body.shoulder} 12) scale(${s} 1)`}>
        <g className={`buddy-arm buddy-arm-${side}`}>
          <path d="M10-2C-4 0-14 10-17 27" />
          {phone === side && (
            <g className="buddy-phone" transform="translate(-19 33) rotate(-118)">
              <PhoneShape />
            </g>
          )}
        </g>
      </g>
    );
  };

  return (
    <span ref={ref} aria-hidden="true" data-pose={pose} className={`buddy ${className}`} style={style}>
      <svg viewBox={bare ? "-66 -68 132 136" : "-84 -76 168 184"} overflow="visible">
        {!bare && (
          <g className="buddy-limbs">
            <path className="buddy-leg" d={left} />
            <path className="buddy-leg buddy-leg-2" d={right} />
            {arm("left")}
            {arm("right")}
          </g>
        )}
        <g className="buddy-body">
          {kind === "chhotu" && (
            <path d="M26-52C22-68 34-78 52-78C54-63 44-51 26-52Z" fill="#0d7a50" />
          )}
          <path d={body.d} fill={color} stroke={color} strokeWidth={body.soft} strokeLinejoin="round" />
          <g className="buddy-look" fill="#1c1917">
            <Face kind={kind} />
          </g>
        </g>
      </svg>
    </span>
  );
}

/** Turn a buddy's eyes toward a point on the screen. */
export function lookAt(el: HTMLElement, x: number, y: number) {
  const r = el.getBoundingClientRect();
  applyLook(el, r, x, y);
}

/** Batch layout reads before style writes when turning multiple buddies' eyes. */
export function lookAllAt(els: Iterable<HTMLElement>, x: number, y: number) {
  const reads: [HTMLElement, DOMRect][] = [];
  for (const el of els) reads.push([el, el.getBoundingClientRect()]);
  for (const [el, r] of reads) applyLook(el, r, x, y);
}

function applyLook(el: HTMLElement, r: DOMRect, x: number, y: number) {
  const dx = x - (r.left + r.width / 2);
  const dy = y - (r.top + r.height * 0.42);
  const d = Math.hypot(dx, dy) || 1;
  const reach = Math.min(1, d / 220);
  el.style.setProperty("--lx", ((dx / d) * reach).toFixed(3));
  el.style.setProperty("--ly", ((dy / d) * reach).toFixed(3));
}
