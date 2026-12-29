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
