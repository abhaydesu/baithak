"use client";

import { useEffect, useRef } from "react";

import type { RegularKind } from "@/lib/regulars";
import Buddy, { lookAt, PhoneShape } from "./Buddy";
import { PAINT } from "./palette";
import Thing, { type ThingName } from "./Things";

/* Where everything goes, measured from the middle of the stage: [x, y, width].
   `wide` is the desktop layout, either side of the headline; `small` is the
   one under the buttons on phones and tablets (left out: not shown). */
type Spot = [x: number, y: number, w: number];

const CAST: { kind: RegularKind; hand: "left" | "right"; hop?: boolean; tilt: number; wide: Spot; small: Spot }[] = [
  { kind: "mukhiya", hand: "right", tilt: -7, wide: [-506, -30, 300], small: [-120, -34, 146] },
  { kind: "dhoom", hand: "left", hop: true, tilt: 10, wide: [446, -164, 208], small: [38, -78, 112] },
  { kind: "rangu", hand: "left", tilt: 6, wide: [630, 22, 226], small: [146, 0, 122] },
  { kind: "chupa", hand: "left", tilt: -5, wide: [428, 182, 200], small: [62, 92, 110] },
  { kind: "chhotu", hand: "right", hop: true, tilt: -8, wide: [-372, 208, 164], small: [-58, 98, 92] },
];

const THINGS: { name: ThingName; z: number; turn?: number; color?: string; wide: Spot; small?: Spot }[] = [
  { name: "dot", z: 4, color: "var(--lp-quiet)", wide: [-590, 168, 170], small: [-168, 70, 92] },
  { name: "dot", z: 4, color: "var(--lp-quiet)", wide: [-376, -118, 128] },
  { name: "dot", z: 4, color: "var(--lp-quiet)", wide: [538, -84, 150], small: [100, -40, 92] },
  { name: "dot", z: 4, color: "var(--lp-quiet)", wide: [560, 184, 120] },

  { name: "chai", z: 16, turn: -8, wide: [-560, 226, 108], small: [-160, 84, 50] },
  { name: "kite", z: 24, turn: 14, wide: [-344, -226, 112], small: [-34, -104, 44] },
  { name: "cards", z: 18, turn: -6, wide: [-668, -214, 112] },
  { name: "die", z: 20, turn: 8, wide: [-326, 66, 74], small: [-30, 26, 36] },
  { name: "bubble", z: 12, turn: -8, wide: [-682, 76, 84] },
  { name: "pencil", z: 22, wide: [602, -214, 108], small: [106, -104, 46] },
  { name: "bomb", z: 20, turn: 6, wide: [352, 14, 88], small: [8, 22, 40] },
  { name: "samosa", z: 16, turn: 12, wide: [584, 226, 98], small: [152, 104, 44] },
  { name: "watch", z: 18, turn: 10, wide: [736, -134, 80] },
  { name: "token", z: 14, turn: -10, wide: [716, 178, 66] },
  { name: "trophy", z: 14, turn: 8, wide: [-716, 218, 78] },

  { name: "star", z: 26, color: PAINT.rangu, wide: [-488, -216, 30], small: [-76, -122, 16] },
  { name: "star", z: 10, color: "var(--lp-quiet-deep)", wide: [-440, 148, 26] },
  { name: "star", z: 22, color: PAINT.chupa, wide: [-652, -70, 24], small: [-184, -84, 14] },
  { name: "star", z: 26, color: PAINT.chhotu, wide: [506, 92, 26], small: [108, 52, 14] },
  { name: "star", z: 12, color: "var(--lp-quiet-deep)", wide: [340, -232, 26] },
  { name: "dot", z: 30, color: PAINT.dhoom, wide: [-430, -262, 20], small: [-164, -112, 12] },
  { name: "dot", z: 28, color: PAINT.mukhiya, wide: [508, 268, 22], small: [14, 134, 11] },
  { name: "dot", z: 24, color: PAINT.chhotu, wide: [-626, 132, 16] },
  { name: "dot", z: 26, color: PAINT.rangu, wide: [338, 100, 16] },
];

const place = (wide: Spot, small: Spot | undefined, rest: Record<string, number | string>) =>
  ({
    "--x": wide[0],
    "--y": wide[1],
    "--w": wide[2],
    "--sx": small?.[0],
    "--sy": small?.[1],
    "--sw": small?.[2],
    ...rest,
  }) as React.CSSProperties;

const HOLD = 1500;
const FLIGHT = 900;

/**
 * The hero picture, and the whole product in one gesture: five friends
 * tossing a single phone around the room. Everyone watches it fly. Tap
 * someone and it goes to them next.
 */
export default function HeroStage() {
  const root = useRef<HTMLDivElement>(null);
  const flyer = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const stage = root.current;
    const fly = flyer.current;
    if (!stage || !fly || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const seats = [...stage.querySelectorAll<HTMLElement>(".hero-buddy")];
    const buddies = seats.map((s) => s.querySelector<HTMLElement>(".buddy")!);
    let holder = 0;
    let wanted: number | null = null;
    let timer = 0;
    let visible = false;
    let flight: Animation | null = null;

    const centre = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    const hand = (i: number) => centre(seats[i].querySelector(".buddy-phone")!);
    const everyoneLooks = (x: number, y: number) => buddies.forEach((b) => lookAt(b, x, y));

    const toss = () => {
      const to = wanted ?? (holder + 1) % seats.length;
      wanted = null;
      if (to === holder) return next();
      // the catcher's arm goes up first, so there's a hand to aim for
      seats[to].dataset.ready = "true";
      timer = window.setTimeout(() => {
        const box = stage.getBoundingClientRect();
        const a = hand(holder);
        const b = hand(to);
        const size = seats[holder].offsetWidth / 168;
        const sizeB = seats[to].offsetWidth / 168;
        const across = Math.abs(b.x - a.x);
        // over the headline up top, under the buttons down below
        const low = across > box.width * 0.35 && (a.y + b.y) / 2 > box.top + box.height / 2;
        const lift = low ? 70 : -Math.min(150, 50 + across * 0.16);
        const frames = Array.from({ length: 25 }, (_, i) => {
          const t = i / 24;
          const x = a.x + (b.x - a.x) * t - box.left;
          const y = a.y + (b.y - a.y) * t + lift * 4 * t * (1 - t) - box.top;
          const spin = (b.x > a.x ? 360 : -360) * t;
          return { transform: `translate(${x}px, ${y}px) rotate(${spin}deg) scale(${size + (sizeB - size) * t})` };
        });
        seats[holder].dataset.holding = "false";
        fly.style.setProperty("--screen", Object.values(PAINT)[to]);
        fly.style.opacity = "1";
        everyoneLooks((a.x + b.x) / 2, (a.y + b.y) / 2 + lift);
        flight = fly.animate(frames, { duration: FLIGHT, easing: "cubic-bezier(0.35, 0.1, 0.6, 0.95)", fill: "both" });
        flight.onfinish = () => {
          fly.style.opacity = "0";
          delete seats[to].dataset.ready;
          seats[to].dataset.holding = "true";
          seats[to].animate(
            [{ scale: "1 1" }, { scale: "1.07 0.92" }, { scale: "0.97 1.05" }, { scale: "1 1" }],
            { duration: 480, easing: "ease-out" },
          );
          holder = to;
          everyoneLooks(b.x, b.y);
          next();
        };
      }, 260);
    };
    const next = () => {
      window.clearTimeout(timer);
      if (visible) timer = window.setTimeout(toss, HOLD);
    };

    const onTap = (e: MouseEvent) => {
      const i = seats.findIndex((s) => s.contains(e.target as Node));
      if (i < 0 || i === holder || flight?.playState === "running") return;
      wanted = i;
      seats.forEach((s) => delete s.dataset.ready);
      window.clearTimeout(timer);
      toss();
    };

    // a little depth: nearer things drift further with the pointer
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        stage.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
        stage.style.setProperty("--my", (e.clientY / window.innerHeight - 0.5).toFixed(3));
      });
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      stage.dataset.paused = String(!visible);
      if (!visible) window.clearTimeout(timer);
      else if (flight?.playState !== "running") {
        seats.forEach((s) => delete s.dataset.ready);
        next();
      }
    });
    io.observe(stage);
    stage.addEventListener("click", onTap);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      io.disconnect();
      stage.removeEventListener("click", onTap);
      window.removeEventListener("pointermove", onMove);
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      if (flight) flight.onfinish = null;
      flight?.cancel();
    };
  }, []);

  return (
    <div ref={root} aria-hidden="true" className="hero-stage">
      {THINGS.map((t, i) => (
        <span
          key={i}
          className={`hero-item ${t.small ? "" : "hero-wide-only"}`}
          style={place(t.wide, t.small, { "--z": t.z, "--i": i, "--turn": `${t.turn ?? 0}deg`, color: t.color ?? "" })}
        >
          <Thing name={t.name} className="hero-thing" />
        </span>
      ))}
      {CAST.map((c, i) => (
        <span
          key={c.kind}
          className="hero-item hero-buddy"
          data-hand={c.hand}
          data-holding={i === 0}
          style={place(c.wide, c.small, {
            "--z": 10,
            "--i": i * 2,
            "--blink": `${i * -1.1}s`,
            "--turn": `${c.tilt}deg`,
            "--screen": PAINT[c.kind],
          })}
        >
          <Buddy kind={c.kind} phone={c.hand} legs={c.hop ? "hop" : "stand"} watch={false} className="hero-bob w-full" />
        </span>
      ))}
      <svg ref={flyer} className="hero-flyer" width="1" height="1" overflow="visible">
        <PhoneShape />
      </svg>
    </div>
  );
}
