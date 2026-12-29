"use client";

import { useEffect, useRef, useState } from "react";
import { ReactSketchCanvas, type ReactSketchCanvasRef } from "react-sketch-canvas";

import type { Stroke } from "@/lib/sketch";
import { PAPER } from "@/lib/sketch";
import { UndoIcon } from "../Icons";

/* Drawing on the screen instead of paper. The canvas is react-sketch-canvas;
   this adds the pens around it. It's loaded on demand, since it's only for
   the drawing games. */

const COLORS = [
  { name: "Black", value: "#1c1917" },
  { name: "Red", value: "#e5332a" },
  { name: "Orange", value: "#f2862e" },
  { name: "Yellow", value: "#f5c518" },
  { name: "Green", value: "#1a9c5f" },
  { name: "Blue", value: "#2f6bed" },
  { name: "Brown", value: "#8a5a34" },
];
const SIZES = [
  { name: "Thin", value: 4, dot: 5 },
  { name: "Medium", value: 9, dot: 10 },
  { name: "Thick", value: 20, dot: 17 },
];
const SAVE_AFTER_MS = 250;

export default function SketchPad({
  initial,
  paused,
  pausedContent,
  onChange,
  onStrokes,
}: {
  /** Strokes to start from, after a refresh mid-turn. */
  initial: Stroke[];
  paused: boolean;
  /** Covers the drawing while the clock is stopped. Without it, the drawing stays in view. */
  pausedContent?: React.ReactNode;
  /** After each short gap in drawing. */
  onChange: (strokes: Stroke[]) => void;
  /** On every move, for a page that can close before the gap is over. */
  onStrokes?: (strokes: Stroke[]) => void;
}) {
  const canvas = useRef<ReactSketchCanvasRef>(null);
  const [color, setColor] = useState(COLORS[0].value);
  const [size, setSize] = useState(SIZES[1].value);
  const [erasing, setErasing] = useState(false);

  // The canvas reports every pointer move, so saving waits for a short gap.
  const pending = useRef<Stroke[] | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const save = useRef(onChange);
  useEffect(() => {
    save.current = onChange;
  }, [onChange]);

  const loaded = useRef(false);
  useEffect(() => {
    if (!loaded.current && initial.length) canvas.current?.loadPaths(initial as never);
    loaded.current = true;
    return () => {
      window.clearTimeout(timer.current);
      if (pending.current) save.current(pending.current);
      pending.current = null;
    };
    // Only on the way in and out: after that the canvas owns the strokes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function queueSave(strokes: Stroke[]) {
    onStrokes?.(strokes);
    pending.current = strokes;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (pending.current) save.current(pending.current);
      pending.current = null;
    }, SAVE_AFTER_MS);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="sketch">
        <ReactSketchCanvas
          ref={canvas}
          width="100%"
          height="100%"
          canvasColor={PAPER}
          // The eraser is a fat stroke in the paper's colour, so undo and
          // saving treat it like any other stroke.
          strokeColor={erasing ? PAPER : color}
          strokeWidth={erasing ? 32 : size}
          readOnly={paused}
          style={{ border: "none" }}
          onChange={queueSave}
        />
        {paused && pausedContent && <div className="sketch-cover">{pausedContent}</div>}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 sm:gap-x-4">
        <div role="group" aria-label="Colour" className="flex">
          {COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              aria-label={c.name}
              aria-pressed={!erasing && color === c.value}
              onClick={() => {
                setColor(c.value);
                setErasing(false);
              }}
              className="sketch-ink"
            >
              <span style={{ background: c.value }} />
            </button>
          ))}
        </div>
        <div role="group" aria-label="Pen size" className="flex gap-1">
          {SIZES.map((o) => (
            <button
              key={o.value}
              type="button"
              aria-label={o.name}
              aria-pressed={!erasing && size === o.value}
              onClick={() => {
                setSize(o.value);
                setErasing(false);
              }}
              className="keycap tone-white h-11 w-10 min-w-0"
            >
              <span className="rounded-full bg-current" style={{ width: o.dot, height: o.dot }} />
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            aria-pressed={erasing}
            onClick={() => setErasing((e) => !e)}
            className="keycap tone-white h-11 px-2.5 text-sm sm:px-3.5"
          >
            Eraser
          </button>
          <button
            type="button"
            aria-label="Undo"
            disabled={paused}
            onClick={() => canvas.current?.undo()}
            className="keycap tone-white h-11 w-11"
          >
            <UndoIcon width={20} height={20} />
          </button>
          <button
            type="button"
            disabled={paused}
            onClick={() => canvas.current?.clearCanvas()}
            className="keycap tone-white h-11 px-2.5 text-sm sm:px-3.5"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}
