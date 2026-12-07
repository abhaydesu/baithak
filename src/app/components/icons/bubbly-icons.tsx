"use client";

// Copied from ../interract (src/components/icons). Keep in sync by hand.
import * as React from "react";
import { m, type TargetAndTransition, type Variants } from "framer-motion";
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
    React.ComponentPropsWithoutRef<typeof m.svg>,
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
    <m.circle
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
  React.ComponentPropsWithoutRef<typeof m.g>,
  "children"
>) {
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="-8" y="-8" width="40" height="40">
        <rect x="-8" y="-8" width="40" height="40" fill="white" />
        {holes}
      </mask>
      <m.g mask={`url(#${id})`} {...props}>
        {children}
      </m.g>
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
      <m.svg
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
        <m.g initial="rest" animate={parts}>
          <ShineContext.Provider value={shine}>{render(`bub-${id}`)}</ShineContext.Provider>
        </m.g>
      </m.svg>
    );
  });
  Icon.displayName = displayName;
  return Icon;
}


const P = m.path;
const C = m.circle;
const G = m.g;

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
const PAGE =
  "M7 2.75h5.2a3 3 0 0 1 2.1.9l5.05 5.05a3 3 0 0 1 .9 2.1v6.95a3.5 3.5 0 0 1-3.5 3.5H7a3.5 3.5 0 0 1-3.5-3.5v-11.5A3.5 3.5 0 0 1 7 2.75z";
const EYE =
  "M2.3 12.7a1.6 1.6 0 0 1 0-1.4C4.3 7.3 7.9 4.5 12 4.5s7.7 2.8 9.7 6.8a1.6 1.6 0 0 1 0 1.4c-2 4-5.6 6.8-9.7 6.8s-7.7-2.8-9.7-6.8z";
const LOCK_BODY = sq(3.75, 9.75, 16.5, 11.75, 4);
const ARC_R = 10;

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
export const ChevronDownIcon = /*#__PURE__*/ createIcon("ChevronDownIcon", chevron("down"));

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

export const PhoneIcon = /*#__PURE__*/ createIcon("PhoneIcon", () => (
  <G
    style={pivot(12, 12)}
    variants={v({ rotate: 0, x: 0 }, { rotate: [0, -10, 10, -8, 8, -4, 0], x: [0, -0.5, 0.5, -0.5, 0.5, 0], transition: once(0.6) })}
  >
    <path d="M5 3h3.1a1.2 1.2 0 0 1 1.15.9l.95 3.8a1.2 1.2 0 0 1-.35 1.15L8.1 10.6a13 13 0 0 0 5.3 5.3l1.75-1.75a1.2 1.2 0 0 1 1.15-.35l3.8.95a1.2 1.2 0 0 1 .9 1.15V19a2 2 0 0 1-2.1 2C10.4 20.55 3.45 13.6 3 5.1A2 2 0 0 1 5 3z" />
    <Shine cx={5.6} cy={5.6} rx={0.9} ry={0.5} rotate={-60} />
  </G>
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

/* ---------- files ---------- */

const pageFold = "M13 3v4a2 2 0 0 0 2 2h5";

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
