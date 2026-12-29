/** One pen stroke, in canvas pixels. Matches react-sketch-canvas's CanvasPath. */
export interface Stroke {
  readonly paths: { readonly x: number; readonly y: number }[];
  readonly strokeWidth: number;
  readonly strokeColor: string;
  readonly drawMode: boolean;
}

/** The canvas colour. Eraser strokes are drawn in it. */
export const PAPER = "#ffffff";

/** The box that holds every visible stroke, as an SVG viewBox; null if blank. */
export function sketchBox(strokes: Stroke[], padding = 16): string | null {
  let x1 = Infinity;
  let y1 = Infinity;
  let x2 = -Infinity;
  let y2 = -Infinity;
  for (const stroke of strokes) {
    if (stroke.strokeColor === PAPER) continue;
    const r = stroke.strokeWidth / 2 + padding;
    for (const { x, y } of stroke.paths) {
      x1 = Math.min(x1, x - r);
      y1 = Math.min(y1, y - r);
      x2 = Math.max(x2, x + r);
      y2 = Math.max(y2, y + r);
    }
  }
  if (x1 > x2) return null;
  return [x1, y1, x2 - x1, y2 - y1].map(Math.round).join(" ");
}

/** A finished stroke, small enough to keep a whole evening of drawings. */
export interface SmallStroke {
  color: string;
  width: number;
  /** x and y in turn, in whole pixels. */
  points: number[];
}

export interface SmallSketch {
  /** The SVG viewBox; null if nothing was drawn. */
  box: string | null;
  strokes: SmallStroke[];
}

/** Rounds the points off and drops the ones too close together to see. */
export function shrinkSketch(strokes: Stroke[], gap = 3): SmallSketch {
  return {
    box: sketchBox(strokes),
    strokes: strokes.map((s) => {
      const points: number[] = [];
      s.paths.forEach(({ x, y }, i) => {
        const [lastX, lastY] = points.slice(-2);
        const end = i === s.paths.length - 1;
        if (i > 0 && !end && Math.hypot(x - lastX, y - lastY) < gap) return;
        points.push(Math.round(x), Math.round(y));
      });
      return { color: s.strokeColor, width: s.strokeWidth, points };
    }),
  };
}

/** SVG path data for one stroke. A single dot still shows, thanks to round caps. */
export function strokePath({ points }: SmallStroke) {
  let d = "";
  for (let i = 0; i < points.length; i += 2) d += `${i ? "L" : "M"}${points[i]} ${points[i + 1]}`;
  return points.length === 2 ? `${d}l0 0` : d;
}
