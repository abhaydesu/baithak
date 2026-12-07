import type { RegularKind } from "@/lib/regulars";

/* The regulars as cut-out shapes, each from around an Indian home: an arched
   window, a kite, a marigold, a firecracker and a mango. Drawn around (0, 0),
   roughly 120 across. `soft` is a stroke in the body colour that rounds off
   the corners; `shoulder` and `hip` are where the limbs join. */

const xy = (r: number, t: number) => `${(r * Math.sin(t)).toFixed(1)} ${(-r * Math.cos(t)).toFixed(1)}`;

/** n round petals */
function scallop(n: number, r: number, bulge: number) {
  const step = (Math.PI * 2) / n;
  const a = (r * Math.sin(step / 2) * bulge).toFixed(1);
  const arcs = Array.from({ length: n }, (_, i) => `A${a} ${a} 0 0 1 ${xy(r, step * (i + 1))}`);
  return `M${xy(r, 0)}${arcs.join("")}Z`;
}

/** n points; the body's thick, round-jointed stroke softens them */
function burst(n: number, outer: number, inner: number) {
  const step = Math.PI / n;
  return `M${Array.from({ length: n * 2 }, (_, i) => xy(i % 2 ? inner : outer, step * i)).join("L")}Z`;
}

export const BODY: Record<RegularKind, { d: string; soft: number; shoulder: number; hip: number }> = {
  mukhiya: {
    d: "M-40 52V-4C-40-26-24-30-14-40C-8-46-4-52 0-60C4-52 8-46 14-40C24-30 40-26 40-4V52Z",
    soft: 14,
    shoulder: 52,
    hip: 56,
  },
  chupa: { d: "M0-54L50 0L0 54L-50 0Z", soft: 22, shoulder: 40, hip: 46 },
  rangu: { d: scallop(9, 48, 1.06), soft: 0, shoulder: 53, hip: 52 },
  dhoom: { d: burst(10, 58, 42), soft: 11, shoulder: 56, hip: 48 },
  chhotu: {
    d: "M-5 52C-38 53-55 28-48-1C-42-27-17-43 9-50C23-54 38-50 42-39C44-33 42-28 45-21C56 2 51 27 37 41C27 50 12 52-5 52Z",
    soft: 4,
    shoulder: 46,
    hip: 50,
  },
};
