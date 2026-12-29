import { expect, it } from "vitest";

import { PAPER, sketchBox, type Stroke } from "./sketch";

const stroke = (points: [number, number][], strokeColor = "#000", strokeWidth = 4): Stroke => ({
  paths: points.map(([x, y]) => ({ x, y })),
  strokeColor,
  strokeWidth,
  drawMode: true,
});

it("fits a box round the drawing, with room for the pen", () => {
  expect(sketchBox([stroke([[10, 20], [110, 60]])], 8)).toBe("0 10 120 60");
});

it("ignores the eraser, and says when there's nothing to show", () => {
  expect(sketchBox([])).toBeNull();
  expect(sketchBox([stroke([[0, 0]], PAPER)])).toBeNull();
  expect(sketchBox([stroke([[50, 50]]), stroke([[900, 900]], PAPER)], 0)).toBe("48 48 4 4");
});
