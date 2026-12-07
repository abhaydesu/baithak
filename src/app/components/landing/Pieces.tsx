"use client";

import { Bubbly, useHoverState, type BubblyName } from "./Icons";

/* Reasons to play, as pieces of one puzzle. The maps below are the drawing:
   each letter is a piece, each character a square. Edit the map and the shape
   follows. Squares of a piece must touch along a side, not just a corner. */

const WIDE = [
  ".....AA......BB......ee...",
  "AAAAAAAAA...BBBB....eee..C",
  "AAAAAAAAA...BBBBBB..e...CC",
  "AAAAAAAAA....BBBBB....CCCC",
  "AAAAAAAAA..BBBBBBBB.CCCCCC",
  "AAA..AAA...BBBBBBBB.CCCCCC",
  ".....AA..f.BBBBBBBB.CCCCCC",
  ".DD.....ff.BBBBBBBB.CCCCCC",
  "DDDDDDD.fff.BBBBBB..CCCCCC",
  "DDDDDDDD.....BBB...g.CCC..",
  "DDDDDDDDD.....B...ggg..CC.",
  "DDDDDDDDDDD......gggg.....",
  "..DDDDD..........g........",
];

const SMALL = [
  "......AA.",
  "AAAAAAAAA",
  "AAAAAAAAA",
  "AAAAAAAAA",
  "AAAAAAAAA",
  "AAAAAA...",
  "..AA...BB",
  "......BBB",
  "BBBBBBBBB",
  "BBBBBBBBB",
  "BBBBBBBBB",
  "BBBBBBBBB",
  "...BBBBBB",
  "CC...BB..",
  "CCCC.....",
  "CCCCCCCCC",
  "CCCCCCCCC",
  "CCCCCCCCC",
  "CCCCCCCCC",
  "CCCCC....",
  ".CC...DD.",
  ".....DDD.",
  "DDDDDDDDD",
  "DDDDDDDDD",
  "DDDDDDDDD",
  "DDDDDDDDD",
  ".DDDD....",
];

/** The outline of one letter's squares, every corner rounded by half a square. */
export function outline(map: string[], letter: string) {
  const has = (x: number, y: number) => map[y]?.[x] === letter;
  // every outside edge, going clockwise: start point → end point
  const next = new Map<string, [number, number]>();
  map.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c !== letter) return;
      if (!has(x, y - 1)) next.set(`${x},${y}`, [x + 1, y]);
      if (!has(x + 1, y)) next.set(`${x + 1},${y}`, [x + 1, y + 1]);
      if (!has(x, y + 1)) next.set(`${x + 1},${y + 1}`, [x, y + 1]);
      if (!has(x - 1, y)) next.set(`${x},${y + 1}`, [x, y]);
    }),
  );
  const start = next.keys().next().value!.split(",").map(Number) as [number, number];
  const pts: [number, number][] = [start];
  for (let p = next.get(`${start}`)!; `${p}` !== `${start}`; p = next.get(`${p}`)!) pts.push(p);
  // keep only the corners, and cut each with a quarter circle
  let d = "";
  pts.forEach((p, i) => {
    const a = pts[(i || pts.length) - 1];
    const b = pts[(i + 1) % pts.length];
    const [inX, inY] = [p[0] - a[0], p[1] - a[1]];
    const [outX, outY] = [b[0] - p[0], b[1] - p[1]];
    const turn = inX * outY - inY * outX;
    if (!turn) return;
    d += `${d ? "L" : "M"}${p[0] - inX / 2} ${p[1] - inY / 2}A.5 .5 0 0 ${turn > 0 ? 1 : 0} ${p[0] + outX / 2} ${p[1] + outY / 2}`;
  });
  return `${d}Z`;
}

interface Piece {
  id: string;
  fill: string;
  edge: string;
  on: string;
  icon: BubblyName;
  title?: string;
  body?: string;
  /** Where the words go, and the icon's middle, in squares */
  wide: { text?: [x: number, y: number, w: number, h: number]; icon: [x: number, y: number] };
  small?: { text: [x: number, y: number, w: number, h: number]; icon: [x: number, y: number] };
}

const outlineCache = new WeakMap<string[], Map<string, string>>();
function cachedOutline(map: string[], letter: string) {
  let byLetter = outlineCache.get(map);
  if (!byLetter) {
    byLetter = new Map();
    outlineCache.set(map, byLetter);
  }
  let d = byLetter.get(letter);
  if (!d) {
    d = outline(map, letter);
    byLetter.set(letter, d);
  }
  return d;
}

function Shape({ piece, map, at }: { piece: Piece; map: string[]; at: NonNullable<Piece["small"]> | Piece["wide"] }) {
  const [state, hover] = useHoverState();
  const cols = map[0].length;
  const rows = map.length;
  const d = cachedOutline(map, piece.id);
  const pc = (n: number, of: number) => `${(n / of) * 100}%`;
  return (
    <li className="piece" aria-hidden={piece.title ? undefined : true} style={{ color: piece.on }} {...hover}>
      <svg viewBox={`0 0 ${cols} ${rows}`} aria-hidden="true" overflow="visible">
        <path d={d} fill={piece.edge} transform="translate(.13 .15)" />
        <path d={d} fill={piece.fill} className="piece-face" />
      </svg>
      <span className="piece-icon" style={{ left: pc(at.icon[0], cols), top: pc(at.icon[1], rows) }}>
        <Bubbly name={piece.icon} state={state} size={26} shine={false} />
      </span>
      {piece.title && at.text && (
        <div
          className="piece-text"
          style={{
            left: pc(at.text[0], cols),
            top: pc(at.text[1], rows),
            width: pc(at.text[2], cols),
            height: pc(at.text[3], rows),
          }}
        >
          <h3>{piece.title}</h3>
          <p>{piece.body}</p>
        </div>
      )}
    </li>
  );
}

export default function Pieces({ boards, words }: { boards: string; words: string }) {
  const pieces: Piece[] = [
    {
      id: "A",
      fill: "#ffd25e",
      edge: "#f0ab1c",
      on: "#5a3a00",
      icon: "phone",
      title: "No app, no account",
      body: "Opens straight in the browser on any phone. Nothing to download or sign up for.",
      wide: { text: [0.7, 1, 7.6, 4], icon: [6, 0.75] },
      small: { text: [0.6, 1, 7.8, 4], icon: [7, 0.75] },
    },
    {
      id: "B",
      fill: "#2f5bff",
      edge: "#1c3cc0",
      on: "#ffffff",
      icon: "sparkles",
      title: "Desi decks, built in",
      body: `Bollywood, cricket, street food and shaadi packs. ${boards}+ survey boards, ${words}+ words.`,
      wide: { text: [11.7, 4, 6.7, 4.2], icon: [14, 1.2] },
      small: { text: [0.6, 8, 7.8, 4], icon: [8, 7] },
    },
    {
      id: "C",
      fill: "#ffc9e1",
      edge: "#f59cc6",
      on: "#8c0f52",
      icon: "heart",
      title: "Free, properly",
      body: "Every game and every word pack. No paywalls, no ads between rounds.",
      wide: { text: [20.7, 4, 4.8, 4.8], icon: [24.95, 2.4] },
      small: { text: [0.6, 15, 7.8, 4], icon: [1, 14] },
    },
    {
      id: "D",
      fill: "#ffb09b",
      edge: "#f58468",
      on: "#7d1a04",
      icon: "lock",
      title: "Survives a locked screen",
      body: "The screen stays awake mid-round, and progress survives a refresh.",
      wide: { text: [0.7, 8.9, 7.6, 3.2], icon: [9.9, 11.5] },
      small: { text: [0.6, 22, 7.8, 4], icon: [7, 21] },
    },
    { id: "e", fill: "#f0e2cd", edge: "#dcc8a8", on: "#b09468", icon: "bell", wide: { icon: [21.5, 1] } },
    { id: "f", fill: "#b9ecd5", edge: "#82d5b1", on: "#1c8c60", icon: "play", wide: { icon: [9, 8] } },
    { id: "g", fill: "#cbd9ff", edge: "#a0b7f7", on: "#4a6bd0", icon: "users", wide: { icon: [19, 11] } },
  ];
  // Two layouts of the same list; CSS shows one, and hides the other from everyone
  return (
    <>
      <ul className="pieces pieces-wide" style={{ aspectRatio: `${WIDE[0].length} / ${WIDE.length}` }}>
        {pieces.map((p) => (
          <Shape key={p.id} piece={p} map={WIDE} at={p.wide} />
        ))}
      </ul>
      <ul className="pieces pieces-small" style={{ aspectRatio: `${SMALL[0].length} / ${SMALL.length}` }}>
        {pieces.map((p) => p.small && <Shape key={p.id} piece={p} map={SMALL} at={p.small} />)}
      </ul>
    </>
  );
}
