/**
 * The regulars: Baithak's five characters, one for each seat (dot) in the
 * logo mark, in that dot's colour. They share one body (the round seat), one
 * face and one pixel grid, and each wears a single prop that says their role
 * at a game night:
 *
 *   mukhiya  blue   the host        headset: runs the show, reads the rules out
 *   chupa    pink   the bluffer     sunglasses: always the imposter, never tells
 *   rangu    amber  the artist      beret: draws, mimes, overacts
 *   dhoom    red    the loud one    party hat: first to buzz, loudest to cheer
 *   chhotu   green  the newbie      sprout: first game night, many questions
 *
 * Drawn on a 20×21 grid, square pixels, in the same pixel language as the
 * dithered scenes. Pure data: src/app/components/Regular.tsx renders it.
 */

export type RegularKind = "mukhiya" | "chupa" | "rangu" | "dhoom" | "chhotu";
export type RegularMood = "happy" | "cheer" | "shut";
export type RegularPose = "rest" | "wave" | "cheer";

export const GRID_W = 20;
export const GRID_H = 21;

export interface RegularInfo {
  name: string;
  role: string;
  line: string;
  color: string;
}

export const REGULARS: Record<RegularKind, RegularInfo> = {
  mukhiya: { name: "Mukhiya", role: "The host", line: "Reads the rules out, keeps everyone in line.", color: "#4f5bd9" },
  chupa: { name: "Chupa", role: "The bluffer", line: "Always the imposter. Will never admit it.", color: "#e86a96" },
  rangu: { name: "Rangu", role: "The artist", line: "Draws, mimes and overacts every single round.", color: "#f5a623" },
  dhoom: { name: "Dhoom", role: "The loud one", line: "First to buzz in, loudest to celebrate.", color: "#e4572e" },
  chhotu: { name: "Chhotu", role: "The newbie", line: "First game night. Has questions. So many questions.", color: "#1f8a6e" },
};

/* Same 4×4 ordered dither as the scenes (src/lib/pixel.ts) */
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => (v + 0.5) / 16));

const INK = "#1c1917";
const WHITE = "#ffffff";
const BLUSH = "#ff9bb5";

function mix(hex: string, other: string, t: number) {
  const a = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const b = [1, 3, 5].map((i) => parseInt(other.slice(i, i + 2), 16));
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

export type PixelMap = Map<string, string>;

/**
 * Every pixel of one character, as "x,y" → colour. `look` shifts the eyes a
 * pixel sideways (-1 left, 1 right).
 */
export function drawRegular(kind: RegularKind, mood: RegularMood = "happy", pose: RegularPose = "rest", look = 0): PixelMap {
  const base = REGULARS[kind].color;
  const shade = mix(base, INK, 0.28);
  const light = mix(base, WHITE, 0.35);
  const outline = mix(base, INK, 0.75);
  const px: PixelMap = new Map();
  const set = (x: number, y: number, c: string) => {
    if (x >= 0 && x < GRID_W && y >= 0 && y < GRID_H) px.set(`${x},${y}`, c);
  };
  const has = (x: number, y: number) => px.has(`${x},${y}`);

  // Body: the round seat, shaded towards the lower right with dithering
  const cx = 9.5;
  const cy = 12.5;
  const r = 7.2;
  const body: [number, number][] = [];
  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy > r * r) continue;
      body.push([x, y]);
      const s = (dx * 0.6 + dy * 0.8) / r; // -1 top-left … 1 bottom-right
      set(x, y, s > 0.35 + (BAYER[y % 4][x % 4] - 0.5) * 0.5 ? shade : base);
    }
  }
  // a soft highlight, top left
  for (const [x, y] of [[6, 8], [7, 7], [6, 9]]) set(x, y, light);

  // Arms: little nubs on each side, in the body colour
  const arm = (cells: [number, number][]) => cells.forEach(([x, y]) => set(x, y, base));
  const left: Record<RegularPose, [number, number][]> = {
    rest: [[2, 14], [2, 15], [1, 15]],
    wave: [[2, 10], [1, 9], [1, 8], [2, 11]],
    cheer: [[2, 10], [1, 9], [1, 8], [2, 11]],
  };
  const right: Record<RegularPose, [number, number][]> = {
    rest: [[17, 14], [17, 15], [18, 15]],
    wave: [[17, 14], [17, 15], [18, 15]],
    cheer: [[17, 10], [18, 9], [18, 8], [17, 11]],
  };
  arm(left[pose]);
  arm(right[pose]);

  // Face
  const ex = look;
  const blush = () => {
    set(5, 14, BLUSH);
    set(14, 14, BLUSH);
  };
  if (kind === "chupa") {
    // Sunglasses, always on. Nobody ever knows where Chupa is looking.
    for (let x = 5; x <= 8; x++) for (const y of [10, 11]) set(x + ex, y, INK);
    for (let x = 11; x <= 14; x++) for (const y of [10, 11]) set(x + ex, y, INK);
    set(9 + ex, 10, INK);
    set(10 + ex, 10, INK);
    set(6 + ex, 10, "#9aa3ff");
    set(12 + ex, 10, "#9aa3ff");
  } else if (mood === "shut") {
    for (const x of [6, 7, 12, 13]) set(x, 12, INK);
    set(5, 11, INK);
    set(14, 11, INK);
  } else {
    const big = kind === "chhotu"; // the newbie's eyes are wide open
    for (const x of big ? [6, 7, 12, 13] : [7, 12]) {
      set(x + ex, 11, INK);
      set(x + ex, 12, INK);
    }
    if (big) {
      set(6 + ex, 11, WHITE);
      set(12 + ex, 11, WHITE);
    }
  }
  blush();
  if (mood === "cheer" || kind === "dhoom") {
    // open mouth, mid-shout
    for (const [x, y] of [[7, 14], [8, 14], [9, 14], [10, 14], [11, 14], [12, 14], [7, 15], [12, 15], [8, 16], [9, 16], [10, 16], [11, 16]]) set(x, y, INK);
    for (const [x, y] of [[8, 15], [9, 15], [10, 15], [11, 15]]) set(x, y, "#ff6b6b");
  } else if (kind === "chupa") {
    // a smirk
    for (const [x, y] of [[8, 15], [9, 15], [10, 15], [11, 14]]) set(x, y, INK);
  } else if (mood === "shut") {
    for (const [x, y] of [[9, 15], [10, 15]]) set(x, y, INK);
  } else {
    for (const [x, y] of [[8, 15], [9, 16], [10, 16], [11, 15]]) set(x, y, INK);
  }

  // The one prop that says who they are
  switch (kind) {
    case "mukhiya": {
      // headset: a thin band over the head, round ear cups, a mic by the mouth
      const band = "#2b2d42";
      const cup = "#3d4060";
      for (let x = 6; x <= 13; x++) set(x, 3, band);
      for (const [x, y] of [[4, 5], [5, 4], [14, 4], [15, 5], [3, 6], [16, 6], [3, 7], [16, 7], [3, 8], [16, 8]]) set(x, y, band);
      for (let y = 9; y <= 13; y++) {
        for (const x of [1, 2, 17, 18]) set(x, y, cup);
      }
      set(2, 10, "#6b6f99");
      set(18, 10, "#6b6f99");
      for (const [x, y] of [[3, 14], [4, 15], [5, 16]]) set(x, y, band);
      set(6, 16, "#f5b82e");
      set(7, 16, "#f5b82e");
      break;
    }
    case "rangu": {
      // a beret, tipped to one side, and a pencil always in hand
      const beret = "#7c5cff";
      const beretDark = "#5436d6";
      for (let x = 5; x <= 15; x++) set(x, 5, beretDark);
      for (let x = 4; x <= 14; x++) set(x, 4, beret);
      for (let x = 6; x <= 13; x++) set(x, 3, beret);
      set(10, 2, INK);
      set(10, 1, INK);
      for (const [x, y] of [[18, 7], [19, 6]]) set(x, y, "#ff8fab"); // eraser
      for (const [x, y] of [[17, 8], [18, 8], [17, 9], [16, 10]]) set(x, y, "#ffd166"); // pencil
      set(15, 11, INK); // its tip
      break;
    }
    case "dhoom": {
      // a striped party hat with a pompom
      const rows: [number, number, string][] = [
        [5, 4, "#f5b82e"],
        [4, 3, "#7c5cff"],
        [3, 2, "#f5b82e"],
        [2, 1, "#7c5cff"],
      ];
      for (const [y, half, c] of rows) for (let x = 10 - half; x <= 9 + half; x++) set(x, y, c);
      set(9, 0, WHITE);
      set(10, 0, WHITE);
      break;
    }
    case "chhotu": {
      // a sprout: just planted
      const stem = "#2f6b3a";
      const leaf = "#7bd389";
      set(9, 5, stem);
      set(9, 4, stem);
      set(9, 3, stem);
      for (const [x, y] of [[7, 2], [8, 2], [8, 3], [10, 1], [11, 1], [10, 2], [12, 0]]) set(x, y, leaf);
      break;
    }
    case "chupa":
      break;
  }

  // One-pixel outline round everything
  const edge: [number, number][] = [];
  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      if (has(x, y)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => has(x + dx, y + dy))) edge.push([x, y]);
    }
  }
  for (const [x, y] of edge) set(x, y, outline);
  return px;
}

/** One SVG path per colour, with each row's runs merged. */
export function toPaths(px: PixelMap): { fill: string; d: string }[] {
  const byColour = new Map<string, string>();
  for (let y = 0; y < GRID_H; y++) {
    let x = 0;
    while (x < GRID_W) {
      const c = px.get(`${x},${y}`);
      let end = x + 1;
      while (end < GRID_W && px.get(`${end},${y}`) === c) end++;
      if (c) byColour.set(c, (byColour.get(c) ?? "") + `M${x} ${y}h${end - x}v1h${x - end}z`);
      x = end;
    }
  }
  return [...byColour].map(([fill, d]) => ({ fill, d }));
}
