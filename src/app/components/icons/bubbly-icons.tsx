"use client";

// Copied from ../interract (src/components/icons). Keep in sync by hand.
import * as React from "react";
import { motion, type TargetAndTransition, type Variants } from "framer-motion";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const cn = (...c: any[]) => c.filter((x) => typeof x === "string" && x).join(" ");

/**
 * Bubbly icons: a soft, inflated 24×24 icon set. Shapes are filled and
 * puffed up with round strokes, details are punched out with masks (so they
 * work on any background), and a glossy highlight sits on top.
 *
 * Every icon has three states:
 *   rest  → idle
 *   hover → a jelly wobble plus an elastic squash-and-stretch animation (bubbles rise, bell jiggles…)
 *   press → a wide squish that springs back on release
 *
 * Uncontrolled, the icon reacts to its own hover/tap. Pass `state` to drive
 * it from a parent (e.g. a whole button or card being hovered).
 *
 * See conformance/ICON_STANDARDS.md before adding or editing icons.
 */

export type IconState = "rest" | "hover" | "press";

export interface BubblyIconProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof motion.svg>,
    "animate" | "initial" | "variants" | "whileHover" | "whileTap" | "children"
  > {
  size?: number | string;
  state?: IconState;
  /** Accessible label. Without it the icon is decorative (aria-hidden). */
  title?: string;
  /** Show the glossy highlight. Defaults to true. */
  shine?: boolean;
}

/* ---------- motion helpers (under-damped jelly, squash-and-stretch & bubbles) ---------- */

/** Under-damped elastic spring: lively overshoot and wobble. */
const bouncy = { type: "spring", stiffness: 320, damping: 9.5, mass: 0.9 } as const;
const ease = [0.22, 1, 0.36, 1] as const;
const wipeOut = [0.4, 0, 1, 1] as const;
const once = (duration = 0.58, delay = 0) => ({ duration, delay, ease });

/** Build rest/hover/press variants for one part. Press defaults to hover. */
function v(rest: TargetAndTransition, hover: TargetAndTransition, press: TargetAndTransition = hover): Variants {
  return {
    rest: { transition: bouncy, ...rest },
    hover: { transition: bouncy, ...hover },
    press: { transition: bouncy, ...press },
  };
}

// Whole-glyph jelly: wobble on hover, squish wide on press, wobble back on release.
const jelly: Variants = {
  rest: { scaleX: 1, scaleY: 1, transition: { type: "spring", stiffness: 360, damping: 8.5 } },
  hover: {
    scaleX: [1, 1.15, 0.92, 1.05, 1],
    scaleY: [1, 0.87, 1.08, 0.97, 1],
    transition: { duration: 0.62, ease: "easeOut" },
  },
  press: { scaleX: 1.14, scaleY: 0.84, transition: { type: "spring", stiffness: 700, damping: 24 } },
  // Back from a press: spring out of the squish instead of replaying the wobble.
  settle: { scaleX: 1, scaleY: 1, transition: { type: "spring", stiffness: 480, damping: 9 } },
};

/**
 * Tracks rest/hover/press, from the `state` prop or the icon's own pointer.
 * Parts only ever see rest or hover, so a click never replays their animation;
 * the press is carried by the whole-glyph squish.
 */
function useIconState(state: IconState | undefined) {
  const [hovered, setHovered] = React.useState(false);
  const [pressed, setPressed] = React.useState(false);
  const current: IconState = state ?? (pressed ? "press" : hovered ? "hover" : "rest");
  const [prev, setPrev] = React.useState(current);
  const [settling, setSettling] = React.useState(false);
  if (current !== prev) {
    setPrev(current);
    setSettling(prev === "press");
  }
  const handlers =
    state !== undefined
      ? {}
      : {
          onHoverStart: () => setHovered(true),
          onHoverEnd: () => {
            setHovered(false);
            setPressed(false);
          },
          onTapStart: () => setPressed(true),
          onTap: () => setPressed(false),
          onTapCancel: () => setPressed(false),
        };
  return {
    root: current === "press" ? "press" : settling ? "settle" : current,
    parts: current === "rest" ? "rest" : "hover",
    handlers,
  };
}

/** A small bubble that floats up and pops on hover. */
function Rise({ cx, cy, r = 1.2, delay = 0, drift = 0 }: { cx: number; cy: number; r?: number; delay?: number; drift?: number }) {
  return (
    <motion.circle
      cx={cx}
      cy={cy}
      r={r}
      variants={{
        rest: { opacity: 0, scale: 0, x: 0, y: 0, transition: { duration: 0.15 } },
        hover: {
          opacity: [0, 1, 1, 0],
          scale: [0, 1.1, 1, 0.3],
          y: [0, -2.2, -4.5, -6.5],
          x: [0, drift * 0.5, drift, drift],
          transition: { duration: 0.9, delay, ease: "easeOut" },
        },
        press: { opacity: 0, scale: 0, transition: { duration: 0.1 } },
      }}
    />
  );
}

const pop = (delay = 0) =>
  v({ scale: 1 }, { scale: [1, 0.35, 1.35, 0.92, 1], transition: once(0.55, delay) }, { scale: 0.8 });

/* ---------- drawing helpers ---------- */

/** Inflated tube: a fat round stroke in the icon colour. */
const tube = (w: number) =>
  ({ fill: "none", stroke: "currentColor", strokeWidth: w, strokeLinecap: "round", strokeLinejoin: "round" }) as const;
/** Puff a filled shape outward so its corners round off. */
const puff = (w: number) => ({ stroke: "currentColor", strokeWidth: w, strokeLinejoin: "round" }) as const;
/** Cut-out stroke, used inside a mask. */
const cutTube = (w: number) =>
  ({ fill: "none", stroke: "black", strokeWidth: w, strokeLinecap: "round", strokeLinejoin: "round" }) as const;

const ShineContext = React.createContext(true);

/** Glossy highlight. Only used on chunky shapes; on thin tubes it reads as a nick. */
function Shine({ cx, cy, rx = 1.3, ry = 0.7, rotate = -35 }: { cx: number; cy: number; rx?: number; ry?: number; rotate?: number }) {
  const on = React.useContext(ShineContext);
  if (!on) return null;
  return (
    <ellipse
      cx={cx}
      cy={cy}
      rx={rx}
      ry={ry}
      fill="white"
      fillOpacity={0.5}
      stroke="none"
      transform={`rotate(${rotate} ${cx} ${cy})`}
    />
  );
}

/** A group whose `holes` (drawn in black) are punched out of its children. */
function Masked({
  id,
  holes,
  children,
  ...props
}: { id: string; holes: React.ReactNode; children: React.ReactNode } & Omit<
  React.ComponentPropsWithoutRef<typeof motion.g>,
  "children"
>) {
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="-8" y="-8" width="40" height="40">
        <rect x="-8" y="-8" width="40" height="40" fill="white" />
        {holes}
      </mask>
      <motion.g mask={`url(#${id})`} {...props}>
        {children}
      </motion.g>
    </>
  );
}

/* ---------- base ---------- */

function createIcon(displayName: string, render: (id: string) => React.ReactNode) {
  const Icon = React.forwardRef<SVGSVGElement, BubblyIconProps>(function Icon(
    { size = 24, state, title, shine = true, className, style, ...rest },
    ref
  ) {
    const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const { root, parts, handlers } = useIconState(state);
    return (
      <motion.svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        stroke="none"
        overflow="visible"
        role={title ? "img" : undefined}
        aria-hidden={title ? undefined : true}
        className={cn("shrink-0", className)}
        style={{ originY: 0.9, ...style }}
        variants={jelly}
        initial="rest"
        animate={root}
        {...handlers}
        {...rest}
      >
        {title && <title>{title}</title>}
        <motion.g initial="rest" animate={parts}>
          <ShineContext.Provider value={shine}>{render(`bub-${id}`)}</ShineContext.Provider>
        </motion.g>
      </motion.svg>
    );
  });
  Icon.displayName = displayName;
  return Icon;
}


const P = motion.path;
const C = motion.circle;
const G = motion.g;

/** Transform origin in view-box units, so parts pivot exactly where they should. */
const pivot = (x: number, y: number) =>
  ({ transformBox: "view-box", originX: `${x}px`, originY: `${y}px` }) as React.CSSProperties;

/** Squash-and-stretch hop along a direction, ending slightly past rest. */
const hop = (x: number, y: number, duration = 0.5) =>
  v(
    { x: 0, y: 0, scaleX: 1, scaleY: 1 },
    {
      x: [0, -x * 0.5, x * 1.4, x],
      y: [0, -y * 0.5, y * 1.4, y],
      scaleX: [1, 0.9, 1.1, 1],
      scaleY: [1, 1.1, 0.92, 1],
      transition: once(duration),
    },
    { x: x * 1.4, y: y * 1.4 }
  );
const wobble = (deg = 8, duration = 0.55) =>
  v({ rotate: 0 }, { rotate: [0, -deg, deg * 0.7, -deg * 0.35, 0], transition: once(duration) });
const squish = (duration = 0.5, delay = 0) =>
  v({ scaleX: 1, scaleY: 1 }, { scaleX: [1, 1.18, 0.9, 1], scaleY: [1, 0.7, 1.12, 1], transition: once(duration, delay) });
const redraw = (duration = 0.45, delay = 0) => {
  const total = +(duration + 0.16).toFixed(2);
  return v(
    {
      pathLength: 1,
      pathOffset: 0,
      pathSpacing: 2,
      strokeOpacity: 1,
      transition: { duration: 0.2, ease, strokeOpacity: { duration: 0.01 } },
    },
    {
      pathLength: [1, 0, 0, 1],
      pathOffset: [0, 1, 0, 0],
      pathSpacing: 2,
      strokeOpacity: [1, 1, 0, 0, 1, 1],
      transition: {
        pathLength: { duration: total, delay, times: [0, 0.34, 0.4, 1], ease: [wipeOut, "linear", ease] },
        pathOffset: { duration: total, delay, times: [0, 0.34, 0.4, 1], ease: [wipeOut, "linear", ease] },
        strokeOpacity: { duration: total, delay, times: [0, 0.339, 0.34, 0.4, 0.401, 1], ease: "linear" },
        pathSpacing: { duration: 0 },
      },
    },
  );
};

/* ---------- geometry helpers ---------- */

type Pt = readonly [number, number];
type Dir = "right" | "down" | "left" | "up";

const n = (x: number) => +x.toFixed(3);
const pt = ([x, y]: Pt) => `${n(x)} ${n(y)}`;

/** Rotate a right-facing local point to face `dir` (screen coordinates). */
function rot([x, y]: Pt, dir: Dir): Pt {
  if (dir === "down") return [-y, x];
  if (dir === "left") return [-x, -y];
  if (dir === "up") return [y, -x];
  return [x, y];
}

/** Point `local` (right-facing, around the 12/12 centre) turned to `dir`. */
const at = (local: Pt, dir: Dir): Pt => {
  const [x, y] = rot(local, dir);
  return [12 + x, 12 + y];
};

/** Squircle: a rounded rect whose corners ease in with continuous curvature. */
function sq(x: number, y: number, w: number, h: number, r: number) {
  const p = Math.min(r * 1.3, w / 2 - 1.25, h / 2 - 1.25);
  const c = p * 0.42;
  const [l, t, rt, b] = [x, y, x + w, y + h];
  return [
    `M${n(l + p)} ${n(t)}H${n(rt - p)}`,
    `C${n(rt - c)} ${n(t)} ${n(rt)} ${n(t + c)} ${n(rt)} ${n(t + p)}V${n(b - p)}`,
    `C${n(rt)} ${n(b - c)} ${n(rt - c)} ${n(b)} ${n(rt - p)} ${n(b)}H${n(l + p)}`,
    `C${n(l + c)} ${n(b)} ${n(l)} ${n(b - c)} ${n(l)} ${n(b - p)}V${n(t + p)}`,
    `C${n(l)} ${n(t + c)} ${n(l + c)} ${n(t)} ${n(l + p)} ${n(t)}Z`,
  ].join("");
}

function cornerPts(prev: Pt, at: Pt, next: Pt, r: number): [Pt, Pt] {
  const along = (to: Pt): Pt => {
    const dx = to[0] - at[0];
    const dy = to[1] - at[1];
    const len = Math.hypot(dx, dy);
    const d = Math.min(r, len / 2);
    return [at[0] + (dx / len) * d, at[1] + (dy / len) * d];
  };
  return [along(prev), along(next)];
}

/** Closed polygon with every corner softened by a curve through the vertex. */
function poly(pts: Pt[], r: number | number[]) {
  let d = "";
  pts.forEach((p, i) => {
    const rr = Array.isArray(r) ? r[i] : r;
    const [a, b] = cornerPts(pts[(i - 1 + pts.length) % pts.length], p, pts[(i + 1) % pts.length], rr);
    d += `${i === 0 ? "M" : "L"}${pt(a)}Q${pt(p)} ${pt(b)}`;
  });
  return `${d}Z`;
}

/** Open polyline with its inner corners softened. */
function bend(pts: Pt[], r: number) {
  let d = `M${pt(pts[0])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b] = cornerPts(pts[i - 1], pts[i], pts[i + 1], r);
    d += `L${pt(a)}Q${pt(pts[i])} ${pt(b)}`;
  }
  return `${d}L${pt(pts[pts.length - 1])}`;
}

/** A bowed chevron: two shallow arcs meeting in a small rounded tip. */
function chev(cx: number, cy: number, h: number, d: number, dir: Dir) {
  const local: Pt[] = [
    [-d / 2, -h],
    [d / 2, -0.35],
    [d / 2, 0.35],
    [-d / 2, h],
  ];
  const [p0, p1, p2, p3] = local.map((p) => rot(p, dir)).map(([x, y]) => [cx + x, cy + y] as Pt);
  const R = n(h * 5);
  return `M${pt(p0)}A${R} ${R} 0 0 1 ${pt(p1)}A.5 .5 0 0 1 ${pt(p2)}A${R} ${R} 0 0 1 ${pt(p3)}`;
}

/* shared silhouettes */
const SQUARE = sq(2.5, 2.5, 19, 19, 5);
const PAGE =
  "M7 2.75h5.2a3 3 0 0 1 2.1.9l5.05 5.05a3 3 0 0 1 .9 2.1v6.95a3.5 3.5 0 0 1-3.5 3.5H7a3.5 3.5 0 0 1-3.5-3.5v-11.5A3.5 3.5 0 0 1 7 2.75z";
const EYE =
  "M2.3 12.7a1.6 1.6 0 0 1 0-1.4C4.3 7.3 7.9 4.5 12 4.5s7.7 2.8 9.7 6.8a1.6 1.6 0 0 1 0 1.4c-2 4-5.6 6.8-9.7 6.8s-7.7-2.8-9.7-6.8z";
const SPEAKER =
  "M2.75 10a2.25 2.25 0 0 1 2.25-2.25h1.9l4.1-3.5c.75-.65 1.9-.1 1.9.9v13.7c0 1-1.15 1.55-1.9.9l-4.1-3.5H5A2.25 2.25 0 0 1 2.75 14z";
const LOCK_BODY = sq(3.75, 9.75, 16.5, 11.75, 4);
const ARC_R = 10;

/* ---------- brands ---------- */

export const InstagramIcon = /*#__PURE__*/ createIcon("InstagramIcon", (id) => (
  <>
    <Masked
      id={id}
      holes={
        <>
          <C cx="12" cy="12" r="3.75" {...cutTube(2.3)} style={pivot(12, 12)} variants={squish(0.5)} />
          <C cx="17" cy="7" r="1.4" fill="black" style={pivot(17, 7)} variants={pop(0.08)} />
        </>
      }
    >
      <path d={SQUARE} />
      <Shine cx={6.4} cy={6.4} rx={1.4} ry={0.7} />
    </Masked>
    <Rise cx={18} cy={3.5} r={1.1} drift={0.8} />
  </>
));

export const LinkedinIcon = /*#__PURE__*/ createIcon("LinkedinIcon", (id) => (
  <Masked
    id={id}
    holes={
      <>
        <P d="M8 11.25v5" {...cutTube(2.4)} style={pivot(8, 16.25)} variants={squish(0.48)} />
        <C
          cx="8"
          cy="7.75"
          r="1.45"
          fill="black"
          variants={v({ y: 0 }, { y: [0, -2.25, 0.4, 0], transition: once(0.52) })}
        />
        <P
          d="M12 16.25v-5m0 2.6c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6v2.4"
          {...cutTube(2.3)}
          style={pivot(14, 16.25)}
          variants={squish(0.5, 0.06)}
        />
      </>
    }
  >
    <path d={SQUARE} />
    <Shine cx={6.2} cy={6.2} rx={1.3} ry={0.65} />
  </Masked>
));

export const XTwitterIcon = /*#__PURE__*/ createIcon("XTwitterIcon", (id) => (
  <Masked
    id={id}
    holes={
      <G style={pivot(12, 12)} variants={squish(0.5)}>
        <path
          d="M7.65 6.75h2.05a1 1 0 0 1 .82.43l6.2 8.95a.6.6 0 0 1-.5.94h-2.05a1 1 0 0 1-.82-.43l-6.2-8.95a.6.6 0 0 1 .5-.94z"
          fill="black"
        />
        <P d="M16.5 6.75l-3.85 4.3" {...cutTube(1.8)} variants={redraw(0.28)} />
        <P d="M11.35 12.95 7.5 17.25" {...cutTube(1.8)} variants={redraw(0.28, 0.08)} />
      </G>
    }
  >
    <path d={SQUARE} />
    <Shine cx={6.2} cy={6.2} rx={1.3} ry={0.65} />
  </Masked>
));

/** The octocat is punched out of a solid disc, like the real mark. */
export const GithubIcon = /*#__PURE__*/ createIcon("GithubIcon", (id) => (
  <Masked
    id={id}
    holes={
      <>
        <G style={pivot(12, 21)} variants={v({ rotate: 0, scaleY: 1 }, { rotate: [0, -6, 5, 0], scaleY: [1, 0.92, 1.06, 1], transition: once(0.55) })}>
          <path
            transform="translate(12 13) scale(1.2) translate(-12 -13)"
            d="M14.25 23v-4.55c0-.6-.1-1-.4-1.4 1.8-.2 3.6-1 3.6-4.1 0-.9-.3-1.6-.85-2.2.1-.3.35-1.1-.1-2.15 0 0-.7-.2-2.3.85a8 8 0 0 0-4.2 0C8.4 8.4 7.7 8.6 7.7 8.6c-.45 1.05-.2 1.85-.1 2.15-.55.6-.85 1.3-.85 2.2 0 3.1 1.8 3.9 3.6 4.1-.3.4-.4.8-.4 1.4V23z"
            fill="black"
          />
        </G>
        <P
          d="M9.6 19.4c-2.3.6-3-.85-4-1.3"
          {...cutTube(1.9)}
          style={pivot(9.6, 19.4)}
          variants={v({ rotate: 0 }, { rotate: [0, 22, -16, 10, 0], transition: once(0.6) })}
        />
      </>
    }
  >
    <circle cx="12" cy="12" r={ARC_R} />
    <Shine cx={6.6} cy={7.4} rx={1.3} ry={0.65} />
  </Masked>
));

export const YoutubeIcon = /*#__PURE__*/ createIcon("YoutubeIcon", (id) => (
  <Masked
    id={id}
    holes={
      <P
        d={poly([[10, 9], [15.5, 12], [10, 15]], 1.2)}
        fill="black"
        variants={v({ x: 0, scale: 1 }, { x: [0, 1.6, -0.4, 0.6], scale: [1, 1.15, 0.95, 1], transition: once(0.5) })}
      />
    }
    style={pivot(12, 19)}
    variants={squish(0.55)}
  >
    <path d={sq(1.75, 4.5, 20.5, 15, 4.75)} />
    <Shine cx={5.4} cy={7.6} rx={1.3} ry={0.65} />
  </Masked>
));

export const DiscordIcon = /*#__PURE__*/ createIcon("DiscordIcon", (id) => (
  <Masked
    id={id}
    holes={
      <G style={pivot(12, 12.5)} variants={v({ scaleY: 1 }, { scaleY: [1, 0.1, 1, 1, 0.1, 1], transition: once(0.6, 0.1) })}>
        <ellipse cx="9.1" cy="12.5" rx="1.5" ry="1.7" fill="black" />
        <ellipse cx="14.9" cy="12.5" rx="1.5" ry="1.7" fill="black" />
      </G>
    }
    style={pivot(12, 18)}
    variants={wobble(7)}
  >
    <path
      d="M8.6 5c-1.5.25-2.8.8-3.9 1.5-1.8 2.65-2.55 5.6-2.35 9.2 1.4 1.4 3.1 2.35 4.9 2.75l1.05-1.8c1.15.32 2.4.5 3.7.5s2.55-.18 3.7-.5l1.05 1.8c1.8-.4 3.5-1.35 4.9-2.75.2-3.6-.55-6.55-2.35-9.2-1.1-.7-2.4-1.25-3.9-1.5l-.62 1.25a13.5 13.5 0 0 0-5.56 0z"
      {...puff(1)}
    />
    <Shine cx={6.1} cy={9} rx={1.1} ry={0.55} />
  </Masked>
));

export const TiktokIcon = /*#__PURE__*/ createIcon("TiktokIcon", () => (
  <>
    <G style={pivot(12, 20)} variants={wobble(10)}>
      <circle cx="9.5" cy="16" r="4.25" />
      <path d="M12.15 16V3.75c.75 2.45 2.75 4.05 5.6 4.2" {...tube(3.25)} />
      <Shine cx={7.6} cy={14.6} rx={1} ry={0.55} />
    </G>
    <Rise cx={18.5} cy={5} r={1} drift={0.8} />
    <Rise cx={18.5} cy={5} r={0.75} delay={0.2} drift={-0.6} />
  </>
));

export const FacebookIcon = /*#__PURE__*/ createIcon("FacebookIcon", (id) => (
  <Masked
    id={id}
    holes={
      <G style={pivot(12, 22)} variants={wobble(6, 0.5)}>
        <path d="M15.5 8.25h-1.25a2.5 2.5 0 0 0-2.5 2.5V23" {...cutTube(2.6)} />
        <path d="M9 13.25h6" {...cutTube(2.6)} />
      </G>
    }
  >
    <circle cx="12" cy="12" r={ARC_R} />
    <Shine cx={6.6} cy={7.4} rx={1.3} ry={0.65} />
  </Masked>
));

export const TwitchIcon = /*#__PURE__*/ createIcon("TwitchIcon", (id) => (
  <Masked
    id={id}
    holes={
      <P
        d="M11 8.25v3.25M15 8.25v3.25"
        {...cutTube(2.3)}
        style={pivot(13, 10)}
        variants={v({ y: 0, scaleY: 1 }, { y: [0, -1, 0], scaleY: [1, 0.1, 1], transition: once(0.4) })}
      />
    }
  >
    <path
      d="M4.75 6.25a3 3 0 0 1 3-3h9.5a3 3 0 0 1 3 3v6.6a3 3 0 0 1-.9 2.1l-2.9 2.9a3 3 0 0 1-2.1.9h-2.1l-2.75 2.35a.7.7 0 0 1-1.15-.55v-1.8h-.6a3 3 0 0 1-3-3z"
    />
    <Shine cx={7.4} cy={6.4} rx={1.2} ry={0.6} />
  </Masked>
));

export const DribbbleIcon = /*#__PURE__*/ createIcon("DribbbleIcon", (id) => (
  <Masked
    id={id}
    holes={
      <G style={pivot(12, 12)} variants={v({ rotate: 0 }, { rotate: [0, 60, 40, 45], transition: once(0.6) })}>
        <path d="M8.6 3.4c4.1 3.7 6.7 8.2 8 15.8" {...cutTube(1.7)} />
        <path d="M19.7 6.8c-3.6 3.1-7.9 4.45-16.4 4.25" {...cutTube(1.7)} />
        <path d="M21.4 13.8c-5.1-1.15-9.6-.1-14.7 5.15" {...cutTube(1.7)} />
      </G>
    }
    style={pivot(12, 22)}
    variants={v({ y: 0, scaleX: 1, scaleY: 1 }, { y: [0, -2.5, 0, -1, 0], scaleX: [1, 0.95, 1.12, 1], scaleY: [1, 1.05, 0.88, 1], transition: once(0.62) })}
  >
    <circle cx="12" cy="12" r={ARC_R} />
  </Masked>
));

export const SpotifyIcon = /*#__PURE__*/ createIcon("SpotifyIcon", (id) => (
  <Masked
    id={id}
    holes={
      <>
        <P d="M7.25 9.4c3.1-.95 6.4-.65 9.4.95" {...cutTube(2.3)} variants={redraw(0.4, 0.1)} />
        <P d="M8 12.75c2.5-.75 5.05-.45 7.3.75" {...cutTube(2.1)} variants={redraw(0.35, 0.05)} />
        <P d="M8.75 16c1.9-.5 3.75-.3 5.45.5" {...cutTube(1.9)} variants={redraw(0.3)} />
      </>
    }
    style={pivot(12, 12)}
    variants={v({ scale: 1 }, { scale: [1, 1.08, 0.97, 1], transition: once(0.5) })}
  >
    <circle cx="12" cy="12" r={ARC_R} />
  </Masked>
));

/** Figma: five soft blocks in three tones, like the logo in one colour. */
export const FigmaIcon = /*#__PURE__*/ createIcon("FigmaIcon", () => (
  <>
    <P d="M9.25 2.75h2.4v6.1h-2.4a3.05 3.05 0 0 1 0-6.1z" variants={hop(-0.6, -0.6)} />
    <P d="M12.35 2.75h2.4a3.05 3.05 0 0 1 0 6.1h-2.4z" fillOpacity={0.55} variants={hop(0.6, -0.6)} />
    <P d="M9.25 9.55h2.4v6.1h-2.4a3.05 3.05 0 0 1 0-6.1z" fillOpacity={0.75} variants={hop(-0.6, 0)} />
    <C cx="14.75" cy="12.6" r="3.05" style={pivot(14.75, 12.6)} variants={pop(0.05)} />
    <P d="M9.25 16.35h2.4v2.85a3.05 3.05 0 1 1-2.4-2.85z" fillOpacity={0.4} variants={hop(-0.6, 0.6)} />
  </>
));

const slackArms = [0, 90, 180, 270];
export const SlackIcon = /*#__PURE__*/ createIcon("SlackIcon", () => (
  <G
    style={pivot(12, 12)}
    variants={v({ rotate: 0, scale: 1 }, { rotate: [0, 110, 85, 90], scale: [1, 0.9, 1.06, 1], transition: once(0.6) }, { rotate: 90 })}
  >
    {slackArms.map((r) => (
      <g key={r} transform={`rotate(${r} 12 12)`}>
        <path d="M14 4.6v4.9" {...tube(3.7)} />
        <circle cx="9.5" cy="5.25" r="1.75" fillOpacity={0.5} />
      </g>
    ))}
  </G>
));

export const AppleIcon = /*#__PURE__*/ createIcon("AppleIcon", () => (
  <>
    <P
      d="M12.25 5.6c-.1-1.5.85-2.75 2.35-2.95.1 1.5-.85 2.75-2.35 2.95z"
      {...puff(0.8)}
      style={pivot(12.25, 5.6)}
      variants={v({ rotate: 0 }, { rotate: [0, 22, -12, 5, 0], transition: once(0.55) })}
    />
    <G style={pivot(12, 20.5)} variants={v({ scale: 1 }, { scale: [1, 1.08, 0.97, 1], transition: once(0.5) })}>
      <path
        d="M12 8.3c-1.3-1-3.9-1.4-5.5.6-1.9 2.4-1 6.9 1.4 9.9 1 1.2 2 1.6 3 1.1.7-.3 1.5-.3 2.2 0 1 .5 2 .1 3-1.1.9-1.1 1.5-2.3 1.9-3.6-1.6-.7-2.5-2.2-2.3-3.9.1-1.1.7-2 1.5-2.6-1.4-1.6-3.7-1.6-5.2-.4z"
        {...puff(1.2)}
      />
      <Shine cx={7.4} cy={11} rx={1.2} ry={0.65} rotate={-50} />
    </G>
    <Rise cx={17.5} cy={4} r={1.05} drift={0.8} />
  </>
));

/* ---------- arrows ---------- */

function arrow(dir: Dir) {
  const [x, y] = rot([1.8, 0], dir);
  const head = at([5.1, 0], dir);
  return function ArrowGlyph() {
    return (
      <G variants={hop(x, y)}>
        <path d={`M${pt(at([-7.5, 0], dir))}L${pt(at([7.25, 0], dir))}`} {...tube(3.6)} />
        <path d={chev(head[0], head[1], 5.75, 5.5, dir)} {...tube(3.6)} />
      </G>
    );
  };
}

function chevron(dir: Dir) {
  const [x, y] = rot([1.5, 0], dir);
  const c = at([0.25, 0], dir);
  return function ChevronGlyph() {
    return <P d={chev(c[0], c[1], 6, 6, dir)} {...tube(3.8)} variants={hop(x, y, 0.48)} />;
  };
}

export const ArrowRightIcon = /*#__PURE__*/ createIcon("ArrowRightIcon", arrow("right"));
export const ArrowDownIcon = /*#__PURE__*/ createIcon("ArrowDownIcon", arrow("down"));
export const ArrowLeftIcon = /*#__PURE__*/ createIcon("ArrowLeftIcon", arrow("left"));
export const ArrowUpIcon = /*#__PURE__*/ createIcon("ArrowUpIcon", arrow("up"));
export const ChevronRightIcon = /*#__PURE__*/ createIcon("ChevronRightIcon", chevron("right"));
export const ChevronDownIcon = /*#__PURE__*/ createIcon("ChevronDownIcon", chevron("down"));
export const ChevronLeftIcon = /*#__PURE__*/ createIcon("ChevronLeftIcon", chevron("left"));
export const ChevronUpIcon = /*#__PURE__*/ createIcon("ChevronUpIcon", chevron("up"));

export const RefreshCwIcon = /*#__PURE__*/ createIcon("RefreshCwIcon", () => (
  <G
    style={pivot(12, 12)}
    variants={v(
      { rotate: 0, scale: 1 },
      { rotate: [0, -20, 200, 175, 180], scale: [1, 0.92, 1.08, 1], transition: once(0.62) },
      { rotate: 225 }
    )}
  >
    <path d="M4 12a8 8 0 0 1 14.35-4.85" {...tube(3.3)} />
    <path d="M20 12a8 8 0 0 1-14.35 4.85" {...tube(3.3)} />
    <path d="M19 3.75v2.6a1.4 1.4 0 0 1-1.4 1.4H15M5 20.25v-2.6a1.4 1.4 0 0 1 1.4-1.4H9" {...tube(3.3)} />
  </G>
));

const outArrow = "M12 12l8-8M15.25 3.75h3.6a1.4 1.4 0 0 1 1.4 1.4v3.6";
export const ExternalLinkIcon = /*#__PURE__*/ createIcon("ExternalLinkIcon", (id) => (
  <>
    <Masked id={id} holes={<path d={outArrow} {...cutTube(7.5)} />}>
      <path d={sq(2.75, 6.25, 15, 15, 4)} />
      <Shine cx={6.1} cy={9.6} rx={1.2} ry={0.6} />
    </Masked>
    <G variants={hop(1.3, -1.3, 0.52)}>
      <path d={outArrow} {...tube(3.3)} />
    </G>
  </>
));

/* ---------- navigation ---------- */

export const HomeIcon = /*#__PURE__*/ createIcon("HomeIcon", (id) => (
  <>
    <Masked
      id={id}
      holes={
        <P
          d="M9.75 22.5v-4.75a2.25 2.25 0 0 1 4.5 0v4.75z"
          fill="black"
          style={pivot(12, 22)}
          variants={v({ scaleY: 1 }, { scaleY: [1, 0.4, 1], transition: once(0.5) })}
        />
      }
      style={pivot(12, 21)}
      variants={squish(0.55)}
    >
      <path d={sq(15, 3.5, 3.5, 6, 1.75)} />
      <path d="M3 11c0-1.25.55-2.45 1.5-3.25l4.8-4.05a4.2 4.2 0 0 1 5.4 0l4.8 4.05C20.45 8.55 21 9.75 21 11v5.75a4.75 4.75 0 0 1-4.75 4.75h-8.5A4.75 4.75 0 0 1 3 16.75z" />
      <Shine cx={7} cy={11.4} rx={1.2} ry={0.7} />
    </Masked>
    <Rise cx={16.75} cy={2.2} r={1.15} drift={1} />
    <Rise cx={16.75} cy={2.2} r={0.85} delay={0.25} drift={-1} />
  </>
));

export const MenuIcon = /*#__PURE__*/ createIcon("MenuIcon", () => (
  <>
    {[4.75, 10.25, 15.75].map((y, i) => (
      <G key={y} variants={v({ x: 0 }, { x: [0, 2, -1.1, 0], transition: once(0.48, i * 0.06) }, { x: 0 })}>
        <rect x="3.5" y={y} width="17" height="3.5" rx="1.75" />
      </G>
    ))}
  </>
));

/** An eight-tooth gear with soft, slightly tapered teeth. */
const GEAR = poly(
  Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const p = (r: number, da: number): Pt => [12 + r * Math.cos(a + da), 12 + r * Math.sin(a + da)];
    return [p(7.6, -0.32), p(10.2, -0.21), p(10.2, 0.21), p(7.6, 0.32)];
  }).flat(),
  Array.from({ length: 32 }, (_, i) => (i % 4 === 1 || i % 4 === 2 ? 0.9 : 1))
);

export const SettingsIcon = /*#__PURE__*/ createIcon("SettingsIcon", (id) => (
  <Masked
    id={id}
    holes={<circle cx="12" cy="12" r="3.1" fill="black" />}
    style={pivot(12, 12)}
    variants={v({ rotate: 0, scale: 1 }, { rotate: [0, 58, 40, 45], scale: [1, 1.08, 1], transition: once(0.55) }, { rotate: 67.5 })}
  >
    <path d={GEAR} />
    <Shine cx={8} cy={8} rx={1.2} ry={0.65} />
  </Masked>
));

export const CompassIcon = /*#__PURE__*/ createIcon("CompassIcon", (id) => (
  <Masked
    id={id}
    holes={
      <P
        d={poly([[16.25, 7.75], [13.75, 13.75], [7.75, 16.25], [10.25, 10.25]], 1)}
        fill="black"
        style={pivot(12, 12)}
        variants={v({ rotate: 0 }, { rotate: [0, 75, 30, 50, 45], transition: once(0.75) })}
      />
    }
  >
    <circle cx="12" cy="12" r={ARC_R} />
    <Shine cx={6.6} cy={7.4} rx={1.3} ry={0.65} />
  </Masked>
));

export const MapPinIcon = /*#__PURE__*/ createIcon("MapPinIcon", (id) => (
  <>
    <motion.ellipse
      cx="12"
      cy="22"
      rx="3.5"
      ry="0.9"
      style={pivot(12, 22)}
      variants={v({ opacity: 0, scale: 0.4 }, { opacity: [0, 0.35, 0.2], scale: [0.4, 1.2, 0.8], transition: once(0.5) })}
    />
    <Masked
      id={id}
      holes={<circle cx="12" cy="9.75" r="2.75" fill="black" />}
      style={pivot(12, 21)}
      variants={v(
        { y: 0, scaleX: 1, scaleY: 1 },
        { y: [0, -3, 0, -0.75], scaleX: [1, 0.92, 1.14, 1], scaleY: [1, 1.08, 0.86, 1], transition: once(0.6) }
      )}
    >
      <path d="M12 21.25c-1 0-7.5-5.6-7.5-11.4a7.5 7.5 0 0 1 15 0c0 5.8-6.5 11.4-7.5 11.4z" />
      <Shine cx={8} cy={6.6} rx={1.2} ry={0.6} />
    </Masked>
  </>
));

export const SlidersIcon = /*#__PURE__*/ createIcon("SlidersIcon", () => (
  <>
    <path d="M4 7.5h16M4 16.5h16" {...tube(2.6)} strokeOpacity={0.35} />
    <C cx="8" cy="7.5" r="3.25" style={pivot(8, 7.5)} variants={hop(4, 0, 0.55)} />
    <C cx="16" cy="16.5" r="3.25" style={pivot(16, 16.5)} variants={hop(-4, 0, 0.55)} />
  </>
));

export const SearchIcon = /*#__PURE__*/ createIcon("SearchIcon", (id) => (
  <G
    style={pivot(10.5, 10.5)}
    variants={v({ rotate: 0, scale: 1 }, { rotate: [0, -12, 8, -4, 0], scale: [1, 1.12, 1.06], transition: once(0.6) })}
  >
    <Masked id={id} holes={<circle cx="10.5" cy="10.5" r="4.4" fill="black" />}>
      <circle cx="10.5" cy="10.5" r="7.75" />
    </Masked>
    <path d="M16.5 16.5l3.75 3.75" {...tube(3.8)} />
    <path d="M8.25 9.5a2.6 2.6 0 0 1 1.5-1.5" {...tube(1.5)} strokeOpacity={0.45} />
  </G>
));

/* ---------- social ---------- */

export const HeartIcon = /*#__PURE__*/ createIcon("HeartIcon", () => (
  <>
    <G
      style={pivot(12, 13)}
      variants={v({ scale: 1 }, { scale: [1, 1.18, 0.95, 1.1, 1], transition: once(0.7) }, { scale: 0.9 })}
    >
      <path d="M12 21c-1.1 0-10-5-10-11.7 0-5.1 6.3-8 10-3.6 3.7-4.4 10-1.5 10 3.6C22 16 13.1 21 12 21z" />
      <Shine cx={6.3} cy={8.2} rx={1.3} ry={0.7} />
    </G>
    <Rise cx={18} cy={4} r={1.1} drift={1} />
    <Rise cx={6} cy={4} r={0.85} delay={0.18} drift={-1} />
  </>
));

const starPts = Array.from({ length: 10 }, (_, i) => {
  const a = ((-90 + 36 * i) * Math.PI) / 180;
  const r = i % 2 === 0 ? 10.25 : 5;
  return [12 + r * Math.cos(a), 12.75 + r * Math.sin(a)] as Pt;
});
export const StarIcon = /*#__PURE__*/ createIcon("StarIcon", () => (
  <G
    style={pivot(12, 12.75)}
    variants={v({ rotate: 0, scale: 1 }, { rotate: [0, 90, 65, 72], scale: [1, 1.1, 0.96, 1], transition: once(0.65) }, { rotate: 72 })}
  >
    <path d={poly(starPts, starPts.map((_, i) => (i % 2 === 0 ? 2 : 1)))} />
    <Shine cx={9.2} cy={9.6} rx={1} ry={0.55} />
  </G>
));

export const UserIcon = /*#__PURE__*/ createIcon("UserIcon", () => (
  <>
    <G style={pivot(12, 11.5)} variants={v({ y: 0, rotate: 0 }, { y: [0, -1.75, 0.25, -0.5], rotate: [0, -8, 6, 0], transition: once(0.6) })}>
      <circle cx="12" cy="7.25" r="4.25" />
      <Shine cx={10.1} cy={5.4} rx={1} ry={0.55} />
    </G>
    <P
      d="M4 18.6c0-3 3.6-5.1 8-5.1s8 2.1 8 5.1c0 1.6-1.15 2.65-2.75 2.65H6.75C5.15 21.25 4 20.2 4 18.6z"
      style={pivot(12, 21)}
      variants={squish(0.5, 0.05)}
    />
  </>
));

const frontHead = <circle cx="9" cy="7.5" r="3.6" />;
const frontBody = (
  <path d="M2 18.75c0-2.8 3.1-4.75 7-4.75s7 1.95 7 4.75c0 1.4-1 2.5-2.4 2.5H4.4C3 21.25 2 20.15 2 18.75z" />
);
export const UsersIcon = /*#__PURE__*/ createIcon("UsersIcon", (id) => (
  <>
    <Masked
      id={id}
      holes={
        <g fill="black" stroke="black" strokeWidth={3}>
          {frontHead}
          {frontBody}
        </g>
      }
      fillOpacity={0.5}
      variants={v({ x: 0, rotate: 0 }, { x: [0, 1.5, 0.75], rotate: [0, 8, 0], transition: once(0.5) })}
    >
      <circle cx="16" cy="7.75" r="3.25" />
      <path d="M13 14.3c.9-.2 1.9-.3 3-.3 3.6 0 6.5 1.8 6.5 4.4 0 1.4-.9 2.6-2.3 2.6H15z" />
    </Masked>
    <G variants={v({ y: 0 }, { y: [0, -1.25, 0], transition: once(0.45, 0.05) })}>
      {frontHead}
      {frontBody}
      <Shine cx={7.3} cy={5.9} rx={0.9} ry={0.5} />
    </G>
  </>
));

export const ThumbsUpIcon = /*#__PURE__*/ createIcon("ThumbsUpIcon", () => (
  <G
    style={pivot(5, 20)}
    variants={v({ rotate: 0, scale: 1 }, { rotate: [0, 10, -16, -8], scale: [1, 0.94, 1.08, 1], transition: once(0.55) }, { rotate: -8 })}
  >
    <path d={sq(2.5, 10, 4, 11.25, 1.75)} />
    <path d="M8.25 10.25l2.75-5.9a2 2 0 0 1 3.75 1.1l-.5 3.3h4.1a2.6 2.6 0 0 1 2.5 3.25l-1.55 6.1a4 4 0 0 1-3.9 3.15H8.25z" />
    <Shine cx={11.6} cy={12.4} rx={1.1} ry={0.6} />
  </G>
));

export const Share2Icon = /*#__PURE__*/ createIcon("Share2Icon", () => (
  <>
    <path d="M8.6 10.65l6.6-3.75M8.6 13.35l6.6 3.75" {...tube(2.5)} />
    <C cx="6" cy="12" r="3.25" style={pivot(6, 12)} variants={pop(0)} />
    <C cx="17.5" cy="5.75" r="3.25" variants={hop(0.75, -0.75)} />
    <C cx="17.5" cy="18.25" r="3.25" variants={hop(0.75, 0.75)} />
  </>
));

export const BookmarkIcon = /*#__PURE__*/ createIcon("BookmarkIcon", () => (
  <G style={pivot(12, 3)} variants={v({ scaleY: 1 }, { scaleY: [1, 1.14, 0.95, 1.05], transition: once(0.6) }, { scaleY: 1.08 })}>
    <path d="M5 7a4.25 4.25 0 0 1 4.25-4.25h5.5A4.25 4.25 0 0 1 19 7v13c0 .95-1.05 1.5-1.85.95l-4.45-3.2a1.2 1.2 0 0 0-1.4 0l-4.45 3.2C6.05 21.5 5 20.95 5 20z" />
    <Shine cx={8.4} cy={6.4} rx={1.1} ry={0.6} />
  </G>
));

/* ---------- communication ---------- */

export const MailIcon = /*#__PURE__*/ createIcon("MailIcon", (id) => (
  <Masked
    id={id}
    holes={
      <P
        d="M6.5 8.75l4.3 3.05a2.1 2.1 0 0 0 2.4 0l4.3-3.05"
        {...cutTube(2.3)}
        style={pivot(12, 8.75)}
        variants={v({ scaleY: 1 }, { scaleY: [1, -0.9, -0.5, -0.7], transition: once(0.55) })}
      />
    }
    style={pivot(12, 19.5)}
    variants={squish(0.55)}
  >
    <path d={sq(2, 4.25, 20, 15.5, 4.5)} />
  </Masked>
));

export const BellIcon = /*#__PURE__*/ createIcon("BellIcon", () => (
  <G style={pivot(12, 3)} variants={v({ rotate: 0 }, { rotate: [0, 16, -12, 7, -3, 0], transition: once(0.75) })}>
    <path d="M5 15.4v-4.9a7 7 0 0 1 14 0v4.9l1.35 1.65c.6.75.08 1.85-.88 1.85H4.53c-.96 0-1.48-1.1-.88-1.85z" />
    <P
      d="M9.6 19.9h4.8a2.4 2.4 0 0 1-4.8 0z"
      variants={v({ x: 0 }, { x: [0, -2, 1.75, -0.75, 0], transition: once(0.75, 0.05) })}
    />
    <Shine cx={8.3} cy={8.6} rx={1.1} ry={0.6} />
  </G>
));

export const MessageSquareIcon = /*#__PURE__*/ createIcon("MessageSquareIcon", (id) => (
  <Masked
    id={id}
    holes={
      <>
        {[8.25, 12, 15.75].map((cx, i) => (
          <C
            key={cx}
            cx={cx}
            cy="10.75"
            r="1.4"
            fill="black"
            variants={v({ y: 0 }, { y: [0, -1.75, 0.25, 0], transition: once(0.42, i * 0.08) })}
          />
        ))}
      </>
    }
    style={pivot(12, 18)}
    variants={squish(0.55)}
  >
    <path d="M2.75 7.5a4.25 4.25 0 0 1 4.25-4.25h10A4.25 4.25 0 0 1 21.25 7.5v6.75A4.25 4.25 0 0 1 17 18.5h-3.7l-4.1 3a.8.8 0 0 1-1.25-.65V18.5H7a4.25 4.25 0 0 1-4.25-4.25z" />
  </Masked>
));

export const SendIcon = /*#__PURE__*/ createIcon("SendIcon", (id) => (
  <G variants={v({ x: 0, y: 0 }, { x: [0, -1.25, 3, 1.75], y: [0, 1.25, -3, -1.75], transition: once(0.55) }, { x: 3, y: -3 })}>
    <g transform="rotate(-45 12 12)">
      <Masked id={id} holes={<path d="M6.5 12h4.75" {...cutTube(2)} />}>
        <path d={poly([[3, 3.75], [21.5, 12], [3, 20.25], [6, 12]], [2, 1.6, 2, 1])} />
      </Masked>
    </g>
  </G>
));

export const PhoneIcon = /*#__PURE__*/ createIcon("PhoneIcon", () => (
  <G
    style={pivot(12, 12)}
    variants={v({ rotate: 0, x: 0 }, { rotate: [0, -10, 10, -8, 8, -4, 0], x: [0, -0.5, 0.5, -0.5, 0.5, 0], transition: once(0.6) })}
  >
    <path d="M5 3h3.1a1.2 1.2 0 0 1 1.15.9l.95 3.8a1.2 1.2 0 0 1-.35 1.15L8.1 10.6a13 13 0 0 0 5.3 5.3l1.75-1.75a1.2 1.2 0 0 1 1.15-.35l3.8.95a1.2 1.2 0 0 1 .9 1.15V19a2 2 0 0 1-2.1 2C10.4 20.55 3.45 13.6 3 5.1A2 2 0 0 1 5 3z" />
    <Shine cx={5.6} cy={5.6} rx={0.9} ry={0.5} rotate={-60} />
  </G>
));

/* ---------- actions ---------- */

const tray = "M4 15.25v1A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-1";

export const DownloadIcon = /*#__PURE__*/ createIcon("DownloadIcon", () => (
  <>
    <P d={tray} {...tube(3.3)} style={pivot(12, 20)} variants={squish(0.45, 0.15)} />
    <G variants={hop(0, 1.5)}>
      <path d="M12 3.75v9.5" {...tube(3.3)} />
      <path d={chev(12, 11.4, 4.25, 4.25, "down")} {...tube(3.3)} />
    </G>
  </>
));

export const UploadIcon = /*#__PURE__*/ createIcon("UploadIcon", () => (
  <>
    <path d={tray} {...tube(3.3)} />
    <G variants={hop(0, -1.75)}>
      <path d="M12 14V4.75" {...tube(3.3)} />
      <path d={chev(12, 6.6, 4.25, 4.25, "up")} {...tube(3.3)} />
    </G>
  </>
));

const copyFront = sq(8.5, 8.5, 13, 13, 3.75);
export const CopyIcon = /*#__PURE__*/ createIcon("CopyIcon", (id) => (
  <>
    <Masked
      id={id}
      holes={<path d={copyFront} fill="black" stroke="black" strokeWidth={3.5} />}
      fillOpacity={0.5}
      variants={hop(-0.75, -0.75)}
    >
      <path d={sq(2.5, 2.5, 13, 13, 3.75)} />
    </Masked>
    <G variants={hop(0.75, 0.75)}>
      <path d={copyFront} />
      <Shine cx={11.6} cy={11.6} rx={1.1} ry={0.6} />
    </G>
  </>
));

export const EditIcon = /*#__PURE__*/ createIcon("EditIcon", (id) => (
  <>
    <Masked
      id={id}
      holes={<path d="M13.1 6.6l4.3 4.3" {...cutTube(1.8)} />}
      style={pivot(4, 20)}
      variants={v({ rotate: 0, x: 0 }, { rotate: [0, -8, 6, -3, 0], x: [0, -1, 1, 0], transition: once(0.6) })}
    >
      <path d="M14.4 4.4a3.1 3.1 0 0 1 4.4 0l.8.8a3.1 3.1 0 0 1 0 4.4l-9.7 9.7a3.2 3.2 0 0 1-1.8.9l-3.65.55a.9.9 0 0 1-1-1l.55-3.65a3.2 3.2 0 0 1 .9-1.8z" />
    </Masked>
    <P d="M14 20.75h6" {...tube(2.5)} variants={redraw(0.45, 0.1)} />
  </>
));

export const TrashIcon = /*#__PURE__*/ createIcon("TrashIcon", (id) => (
  <>
    <Masked
      id={id}
      holes={<path d="M10.25 12.5v4.5M13.75 12.5v4.5" {...cutTube(1.9)} />}
      style={pivot(12, 21)}
      variants={wobble(5, 0.55)}
    >
      <path d="M6 8.75h12a1.1 1.1 0 0 1 1.1 1.2l-.8 8.05a3.7 3.7 0 0 1-3.7 3.35H9.4a3.7 3.7 0 0 1-3.7-3.35L4.9 9.95A1.1 1.1 0 0 1 6 8.75z" />
      <Shine cx={7.9} cy={11.4} rx={0.6} ry={1} rotate={0} />
    </Masked>
    <G
      style={pivot(3.75, 5.75)}
      variants={v({ rotate: 0, y: 0 }, { rotate: [0, -24, -12, -16], y: [0, -2, -1], transition: once(0.55) })}
    >
      <path d="M3.75 5.75h16.5" {...tube(2.8)} />
      <path d="M9 5.75V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v.75" {...tube(2.2)} />
    </G>
  </>
));

const eyeShut = v({ scaleY: 1 }, { scaleY: [1, 0.12, 1.06, 1], transition: once(0.5) });
export const EyeIcon = /*#__PURE__*/ createIcon("EyeIcon", (id) => (
  <Masked
    id={id}
    holes={<circle cx="12" cy="12" r="4" fill="black" />}
    style={pivot(12, 12)}
    variants={eyeShut}
  >
    <path d={EYE} />
    <C cx="12" cy="12" r="2" variants={v({ x: 0 }, { x: [0, 1.25, -1.25, 0], transition: once(0.7, 0.25) })} />
  </Masked>
));

export const EyeOffIcon = /*#__PURE__*/ createIcon("EyeOffIcon", (id) => (
  <>
    <Masked
      id={id}
      holes={
        <>
          <circle cx="12" cy="12" r="4" fill="black" />
          <P d="M4 4l16 16" {...cutTube(6)} variants={redraw(0.38)} />
        </>
      }
      style={pivot(12, 12)}
      variants={eyeShut}
    >
      <path d={EYE} />
      <circle cx="12" cy="12" r="2" />
    </Masked>
    <P d="M4 4l16 16" {...tube(2.6)} variants={redraw(0.38)} />
  </>
));

export const LockIcon = /*#__PURE__*/ createIcon("LockIcon", (id) => (
  <>
    <P
      d="M7.5 10V8a4.5 4.5 0 0 1 9 0v2"
      {...tube(2.8)}
      variants={v({ y: 0 }, { y: [0, -2.25, 0.4, 0], transition: once(0.5) })}
    />
    <Masked id={id} holes={<path d="M12 14.5v2.25" {...cutTube(2.4)} />} style={pivot(12, 21.5)} variants={squish(0.5, 0.12)}>
      <path d={LOCK_BODY} />
      <Shine cx={7.2} cy={13} rx={1.1} ry={0.6} />
    </Masked>
  </>
));

export const UnlockIcon = /*#__PURE__*/ createIcon("UnlockIcon", (id) => (
  <>
    <P
      d="M7.5 10V8a4.5 4.5 0 0 1 8.65-1.75"
      {...tube(2.8)}
      style={pivot(7.5, 10)}
      variants={v({ rotate: 0 }, { rotate: [0, -28, -12, -18], transition: once(0.55) })}
    />
    <Masked id={id} holes={<path d="M12 14.5v2.25" {...cutTube(2.4)} />} style={pivot(12, 21.5)} variants={squish(0.5, 0.1)}>
      <path d={LOCK_BODY} />
      <Shine cx={7.2} cy={13} rx={1.1} ry={0.6} />
    </Masked>
  </>
));

export const FilterIcon = /*#__PURE__*/ createIcon("FilterIcon", () => (
  <>
    <P
      d={poly([[2.75, 3.75], [21.25, 3.75], [14.5, 12], [14.5, 18.75], [9.5, 21.25], [9.5, 12]], [2, 2, 1.2, 1, 1, 1.2])}
      style={pivot(12, 4)}
      variants={squish(0.5)}
    />
    <Rise cx={12} cy={23} r={1} drift={0} />
  </>
));

const spinPuff = v({ rotate: 0, scale: 1 }, { rotate: [0, 110, 85, 90], scale: [1, 0.9, 1.1, 1], transition: once(0.6) }, { rotate: 90, scale: 0.9 });
export const PlusIcon = /*#__PURE__*/ createIcon("PlusIcon", () => (
  <P d="M12 4.75v14.5M4.75 12h14.5" {...tube(3.8)} style={pivot(12, 12)} variants={spinPuff} />
));

export const MinusIcon = /*#__PURE__*/ createIcon("MinusIcon", () => (
  <P
    d="M4.75 12h14.5"
    {...tube(3.8)}
    style={pivot(12, 12)}
    variants={v({ scaleX: 1, scaleY: 1 }, { scaleX: [1, 1.2, 0.85, 1.05, 1], scaleY: [1, 0.75, 1.15, 1], transition: once(0.6) }, { scaleX: 0.8 })}
  />
));

export const CheckIcon = /*#__PURE__*/ createIcon("CheckIcon", () => (
  <G
    style={pivot(12, 12)}
    variants={v({ scale: 1 }, { scale: [1, 1, 1.12, 1], transition: once(0.6) }, { scale: 0.9 })}
  >
    <P
      d={bend([[4.5, 12.75], [9.5, 17.5], [19.5, 6.75]], 1.4)}
      {...tube(3.8)}
      variants={redraw(0.42)}
    />
  </G>
));

export const XIcon = /*#__PURE__*/ createIcon("XIcon", () => (
  <P d="M6 6l12 12M18 6 6 18" {...tube(3.8)} style={pivot(12, 12)} variants={spinPuff} />
));

export const ZapIcon = /*#__PURE__*/ createIcon("ZapIcon", () => (
  <G
    style={pivot(12, 12)}
    variants={v({ rotate: 0, scale: 1 }, { rotate: [0, -8, 6, -3, 0], scale: [1, 1.15, 0.95, 1.05, 1], transition: once(0.5) })}
  >
    <path d={poly([[14, 2], [4, 14], [11.4, 14], [10, 22], [20, 10], [12.6, 10]], [1.3, 1.5, 0.8, 1.3, 1.5, 0.8])} />
    <Shine cx={9.8} cy={9.6} rx={1} ry={0.5} rotate={-50} />
  </G>
));

export const SparklesIcon = /*#__PURE__*/ createIcon("SparklesIcon", () => (
  <>
    <P
      d="M10 3.5c.75 3.9 2.6 5.75 6.5 6.5-3.9.75-5.75 2.6-6.5 6.5-.75-3.9-2.6-5.75-6.5-6.5 3.9-.75 5.75-2.6 6.5-6.5z"
      {...puff(1.2)}
      style={pivot(10, 10)}
      variants={v({ rotate: 0, scale: 1 }, { rotate: [0, 100, 85, 90], scale: [1, 1.15, 0.95, 1], transition: once(0.6) })}
    />
    <P
      d="M17.75 14c.35 1.65 1.1 2.4 2.75 2.75-1.65.35-2.4 1.1-2.75 2.75-.35-1.65-1.1-2.4-2.75-2.75 1.65-.35 2.4-1.1 2.75-2.75z"
      {...puff(1)}
      style={pivot(17.75, 16.75)}
      variants={pop(0.12)}
    />
    <C cx="18" cy="5" r="1.5" style={pivot(18, 5)} variants={pop(0.2)} />
    <Rise cx={6} cy={18} r={0.9} drift={-0.8} delay={0.1} />
  </>
));

export const SunIcon = /*#__PURE__*/ createIcon("SunIcon", () => (
  <>
    <G
      style={pivot(12, 12)}
      variants={v(
        { rotate: 0, scale: 1 },
        { rotate: [0, 58, 40, 45], scale: [1, 1.08, 1], transition: once(0.6) },
        { rotate: 45 },
      )}
    >
      <path
        d="M12 2.5v1.25M12 20.25v1.25M2.5 12h1.25M20.25 12h1.25M5.28 5.28l.89.89M17.83 17.83l.89.89M18.72 5.28l-.89.89M6.17 17.83l-.89.89"
        {...tube(2.4)}
      />
    </G>
    <G style={pivot(12, 12)} variants={squish(0.5)}>
      <circle cx="12" cy="12" r="5" />
      <Shine cx={10.1} cy={10.1} rx={1.1} ry={0.6} />
    </G>
  </>
));

export const MoonIcon = /*#__PURE__*/ createIcon("MoonIcon", () => (
  <>
    <G
      style={pivot(12, 12)}
      variants={v({ rotate: 0 }, { rotate: [0, -16, 8, -4, 0], transition: once(0.62) })}
    >
      <path d="M20.75 13A8.75 8.75 0 1 1 11 3.25a7 7 0 0 0 9.75 9.75z" {...puff(1.3)} />
      <Shine cx={7.2} cy={12} rx={0.7} ry={1.3} rotate={-12} />
    </G>
    <C cx="17.75" cy="5.75" r="1.5" style={pivot(17.75, 5.75)} variants={pop(0.08)} />
  </>
));

/* ---------- media ---------- */

export const PlayIcon = /*#__PURE__*/ createIcon("PlayIcon", () => (
  <G
    variants={v(
      { x: 0, scaleX: 1, scaleY: 1 },
      { x: [0, -1, 1.5, 0.75], scaleX: [1, 0.86, 1.12, 1], scaleY: [1, 1.1, 0.92, 1], transition: once(0.5) },
      { x: 1.5 }
    )}
  >
    <path d={poly([[6.5, 3.75], [20.5, 12], [6.5, 20.25]], 3)} />
    <Shine cx={8.6} cy={8.2} rx={0.6} ry={1.1} rotate={0} />
  </G>
));

export const PauseIcon = /*#__PURE__*/ createIcon("PauseIcon", () => (
  <>
    <G style={pivot(7.5, 20)} variants={v({ scaleY: 1, x: 0 }, { scaleY: [1, 0.8, 1.1, 1], x: [0, -1, -0.5], transition: once(0.5) })}>
      <rect x="5" y="4" width="5" height="16" rx="2.5" />
    </G>
    <G style={pivot(16.5, 20)} variants={v({ scaleY: 1, x: 0 }, { scaleY: [1, 0.8, 1.1, 1], x: [0, 1, 0.5], transition: once(0.5, 0.06) })}>
      <rect x="14" y="4" width="5" height="16" rx="2.5" />
    </G>
  </>
));

export const ImageIcon = /*#__PURE__*/ createIcon("ImageIcon", (id) => (
  <Masked
    id={id}
    holes={
      <>
        <C
          cx="15.25"
          cy="8.75"
          r="1.9"
          fill="black"
          variants={v({ y: 0 }, { y: [0, -2, 0.3, -0.5], transition: once(0.55) })}
        />
        <path d="M2.5 17l4.25-4.25a2.4 2.4 0 0 1 3.4 0l7.5 7.5M13 14.5l1.15-1.15a2.4 2.4 0 0 1 3.4 0L22 17.75" {...cutTube(2.2)} />
      </>
    }
    style={pivot(12, 21.5)}
    variants={squish(0.55)}
  >
    <path d={SQUARE} />
  </Masked>
));

export const Volume2Icon = /*#__PURE__*/ createIcon("Volume2Icon", () => (
  <>
    <P d={SPEAKER} {...puff(0.6)} style={pivot(8, 12)} variants={squish(0.45)} />
    <P d="M16.5 9a4.25 4.25 0 0 1 0 6" {...tube(2.5)} variants={redraw(0.35, 0.05)} />
    <P d="M19.25 6.25a8.1 8.1 0 0 1 0 11.5" {...tube(2.5)} variants={redraw(0.4, 0.15)} />
  </>
));

export const VolumeXIcon = /*#__PURE__*/ createIcon("VolumeXIcon", () => (
  <>
    <P d={SPEAKER} {...puff(0.6)} style={pivot(8, 12)} variants={squish(0.45)} />
    <P d="M16.5 9.5l5 5M21.5 9.5l-5 5" {...tube(2.6)} style={pivot(19, 12)} variants={pop(0.08)} />
  </>
));

export const MicIcon = /*#__PURE__*/ createIcon("MicIcon", () => (
  <>
    <G style={pivot(12, 14.5)} variants={squish(0.5)}>
      <rect x="8" y="2.5" width="8" height="12" rx="4" />
      <Shine cx={10.1} cy={5.6} rx={0.55} ry={1} rotate={0} />
    </G>
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" {...tube(2.5)} />
    <Rise cx={18} cy={4} r={0.9} drift={0.8} />
    <Rise cx={6} cy={4.5} r={0.75} delay={0.2} drift={-0.8} />
  </>
));

export const VideoIcon = /*#__PURE__*/ createIcon("VideoIcon", (id) => (
  <>
    <Masked
      id={id}
      holes={<C cx="6.75" cy="9.75" r="1.4" fill="black" style={pivot(6.75, 9.75)} variants={pop(0.1)} />}
      style={pivot(9, 19)}
      variants={squish(0.5)}
    >
      <path d={sq(1.75, 5, 14.75, 14, 4)} />
    </Masked>
    <P
      d="M17.75 10.2l2.95-1.95c.8-.5 1.8.05 1.8 1v5.5c0 .95-1 1.5-1.8 1l-2.95-1.95z"
      {...puff(0.8)}
      variants={hop(0.6, 0)}
    />
  </>
));

/* ---------- files ---------- */

const pageFold = "M13 3v4a2 2 0 0 0 2 2h5";

export const FileIcon = /*#__PURE__*/ createIcon("FileIcon", (id) => (
  <Masked
    id={id}
    holes={
      <>
        <path d={pageFold} {...cutTube(1.8)} />
        <P d="M7.75 13.25h6.5" {...cutTube(2.2)} variants={redraw(0.35)} />
        <P d="M7.75 17h4" {...cutTube(2.2)} variants={redraw(0.3, 0.08)} />
      </>
    }
    style={pivot(12, 21)}
    variants={squish(0.55)}
  >
    <path d={PAGE} />
  </Masked>
));

export const FolderIcon = /*#__PURE__*/ createIcon("FolderIcon", (id) => (
  <Masked
    id={id}
    holes={
      <P
        d="M3 10.25h18"
        {...cutTube(1.8)}
        style={pivot(12, 10.25)}
        variants={v({ y: 0 }, { y: [0, -1.5, 0.5, -0.5], transition: once(0.55) })}
      />
    }
    style={pivot(12, 20.5)}
    variants={squish(0.55)}
  >
    <path d="M2.5 7.5A3.75 3.75 0 0 1 6.25 3.75h2.8a2.7 2.7 0 0 1 2.15 1.05l.8 1.05a2.7 2.7 0 0 0 2.15 1.05h3.6A3.75 3.75 0 0 1 21.5 10.65v6.1a3.75 3.75 0 0 1-3.75 3.75H6.25A3.75 3.75 0 0 1 2.5 16.75z" />
    <Shine cx={6.4} cy={13.6} rx={1.1} ry={0.6} />
  </Masked>
));

export const BoxIcon = /*#__PURE__*/ createIcon("BoxIcon", (id) => (
  <Masked
    id={id}
    holes={<path d={`${bend([[4, 7.25], [12, 11.75], [20, 7.25]], 1)}M12 11.75v10`} {...cutTube(1.8)} />}
    style={pivot(12, 22)}
    variants={v(
      { y: 0, scaleX: 1, scaleY: 1 },
      { y: [0, -3, 0, -0.5, 0], scaleX: [1, 0.94, 1.14, 1], scaleY: [1, 1.06, 0.84, 1], transition: once(0.62) }
    )}
  >
    <path d={poly([[12, 2], [20.75, 6.75], [20.75, 17.25], [12, 22], [3.25, 17.25], [3.25, 6.75]], 2.6)} />
    <Shine cx={6.4} cy={12.2} rx={0.6} ry={1.1} rotate={-20} />
  </Masked>
));

export const FileTextIcon = /*#__PURE__*/ createIcon("FileTextIcon", (id) => (
  <Masked
    id={id}
    holes={
      <>
        <path d={pageFold} {...cutTube(1.8)} />
        <P d="M7.75 9.25h2" {...cutTube(2.2)} style={pivot(7.75, 9.25)} variants={squish(0.4)} />
        <P d="M7.75 13.25h6.5" {...cutTube(2.2)} style={pivot(7.75, 13.25)} variants={squish(0.4, 0.06)} />
        <P d="M7.75 17h4.5" {...cutTube(2.2)} style={pivot(7.75, 17)} variants={squish(0.4, 0.12)} />
      </>
    }
    style={pivot(12, 21)}
    variants={squish(0.55)}
  >
    <path d={PAGE} />
  </Masked>
));

export const ArchiveIcon = /*#__PURE__*/ createIcon("ArchiveIcon", (id) => (
  <>
    <Masked id={id} holes={<path d="M10 14h4" {...cutTube(2.2)} />} style={pivot(12, 21.5)} variants={squish(0.5, 0.1)}>
      <path d="M4 10h16v6.75a4.75 4.75 0 0 1-4.75 4.75h-6.5A4.75 4.75 0 0 1 4 16.75z" />
    </Masked>
    <P
      d={sq(2.25, 2.75, 19.5, 5.5, 2.25)}
      variants={v({ y: 0, rotate: 0 }, { y: [0, -3, -1.25], rotate: [0, -6, 3, 0], transition: once(0.55) })}
    />
  </>
));

const clip = sq(8.5, 2.25, 7, 4.25, 1.75);
export const ClipboardIcon = /*#__PURE__*/ createIcon("ClipboardIcon", (id) => (
  <>
    <Masked
      id={id}
      holes={
        <>
          <path d={clip} fill="black" stroke="black" strokeWidth={3} />
          <P d={bend([[8.75, 13.75], [11, 16], [15.25, 11.25]], 0.8)} {...cutTube(2.3)} variants={redraw(0.4, 0.1)} />
        </>
      }
      style={pivot(12, 21.5)}
      variants={squish(0.55)}
    >
      <path d={sq(4, 4.25, 16, 17.25, 4)} />
    </Masked>
    <P d={clip} style={pivot(12, 4.5)} variants={pop(0.05)} />
  </>
));

/** Name → component, for building pickers and galleries. */
export const bubblyIcons = {
  Instagram: InstagramIcon,
  Linkedin: LinkedinIcon,
  XTwitter: XTwitterIcon,
  Github: GithubIcon,
  Youtube: YoutubeIcon,
  Discord: DiscordIcon,
  Tiktok: TiktokIcon,
  Facebook: FacebookIcon,
  Twitch: TwitchIcon,
  Dribbble: DribbbleIcon,
  Spotify: SpotifyIcon,
  Figma: FigmaIcon,
  Slack: SlackIcon,
  Apple: AppleIcon,
  ArrowRight: ArrowRightIcon,
  Sun: SunIcon,
  Moon: MoonIcon,
  ArrowLeft: ArrowLeftIcon,
  ArrowUp: ArrowUpIcon,
  ArrowDown: ArrowDownIcon,
  ChevronRight: ChevronRightIcon,
  ChevronDown: ChevronDownIcon,
  ChevronLeft: ChevronLeftIcon,
  ChevronUp: ChevronUpIcon,
  RefreshCw: RefreshCwIcon,
  ExternalLink: ExternalLinkIcon,
  Home: HomeIcon,
  Menu: MenuIcon,
  Settings: SettingsIcon,
  Compass: CompassIcon,
  MapPin: MapPinIcon,
  Sliders: SlidersIcon,
  Search: SearchIcon,
  Download: DownloadIcon,
  Upload: UploadIcon,
  Copy: CopyIcon,
  Edit: EditIcon,
  Trash: TrashIcon,
  Eye: EyeIcon,
  EyeOff: EyeOffIcon,
  Lock: LockIcon,
  Unlock: UnlockIcon,
  Filter: FilterIcon,
  Plus: PlusIcon,
  Minus: MinusIcon,
  Check: CheckIcon,
  X: XIcon,
  Zap: ZapIcon,
  Sparkles: SparklesIcon,
  Heart: HeartIcon,
  Star: StarIcon,
  User: UserIcon,
  Users: UsersIcon,
  ThumbsUp: ThumbsUpIcon,
  Share2: Share2Icon,
  Bookmark: BookmarkIcon,
  Mail: MailIcon,
  Bell: BellIcon,
  MessageSquare: MessageSquareIcon,
  Send: SendIcon,
  Phone: PhoneIcon,
  Play: PlayIcon,
  Pause: PauseIcon,
  Image: ImageIcon,
  Volume2: Volume2Icon,
  VolumeX: VolumeXIcon,
  Mic: MicIcon,
  Video: VideoIcon,
  File: FileIcon,
  Folder: FolderIcon,
  Box: BoxIcon,
  FileText: FileTextIcon,
  Archive: ArchiveIcon,
  Clipboard: ClipboardIcon,
} satisfies Record<string, React.ComponentType<BubblyIconProps>>;

export type BubblyIconName = keyof typeof bubblyIcons;
