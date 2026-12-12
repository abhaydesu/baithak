"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { m } from "framer-motion";

import { BANDS } from "@/lib/spectrum/prompts";

/* A half-circle dial from 0 (left end) to 100 (right end). */
const W = 240;
const CX = 120;
const CY = 126;
const R = 108;

const BAND_FILL: Record<number, string> = {
  2: "#f5b82e",
  3: "#f2862e",
  4: "#e2457e",
};

function angleOf(value: number) {
  return Math.PI * (1 - value / 100);
}

function point(value: number, radius: number) {
  const a = angleOf(value);
  return [CX + radius * Math.cos(a), CY - radius * Math.sin(a)] as const;
}

function sector(from: number, to: number, radius = R) {
  const a = Math.max(0, from);
  const b = Math.min(100, to);
  const [x1, y1] = point(a, radius);
  const [x2, y2] = point(b, radius);
  return `M${CX} ${CY}L${x1.toFixed(2)} ${y1.toFixed(2)}A${radius} ${radius} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}Z`;
}

/** Where a pointer lands on the dial, as a 0–100 value. */
function valueAt(svg: SVGSVGElement, clientX: number, clientY: number) {
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return 50;
  const scale = W / rect.width;
  const x = (clientX - rect.left) * scale - CX;
  const y = CY - (clientY - rect.top) * scale;
  let angle = Math.atan2(y, x);
  // Below the hinge: snap to whichever end is nearer.
  if (y < 0) angle = x < 0 ? Math.PI : 0;
  return (1 - angle / Math.PI) * 100;
}

export default function Dial({
  left,
  right,
  target,
  needle,
  onChange,
  label,
}: {
  left: string;
  right: string;
  /** Shown as the scoring bands when set. */
  target?: number;
  /** Shown as the needle when set. */
  needle?: number;
  /** Makes the needle draggable. */
  onChange?: (value: number) => void;
  label?: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const live = Boolean(onChange) && needle !== undefined;

  function move(e: PointerEvent<SVGSVGElement>) {
    if (!onChange || !svgRef.current) return;
    onChange(valueAt(svgRef.current, e.clientX, e.clientY));
  }

  function onKey(e: KeyboardEvent<SVGSVGElement>) {
    if (!onChange || needle === undefined) return;
    const step = e.shiftKey ? 5 : 1;
    const next =
      e.key === "ArrowLeft" || e.key === "ArrowDown"
        ? needle - step
        : e.key === "ArrowRight" || e.key === "ArrowUp"
          ? needle + step
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? 100
              : null;
    if (next === null) return;
    e.preventDefault();
    onChange(next);
  }

  const bands = target === undefined ? [] : [...BANDS].reverse();
  const ticks = Array.from({ length: 11 }, (_, i) => i * 10);

  return (
    <div className="spectrum-dial">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${CY + 12}`}
        className={`block w-full rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink ${live ? "cursor-grab touch-none active:cursor-grabbing" : ""}`}
        role={live ? "slider" : "img"}
        tabIndex={live ? 0 : undefined}
        aria-label={label ?? `A scale from ${left} to ${right}`}
        aria-valuemin={live ? 0 : undefined}
        aria-valuemax={live ? 100 : undefined}
        aria-valuenow={live ? needle : undefined}
        aria-valuetext={
          live && needle !== undefined
            ? `${needle} out of 100, from ${left} to ${right}`
            : undefined
        }
        onPointerDown={
          live
            ? (e) => {
                dragging.current = true;
                e.currentTarget.setPointerCapture?.(e.pointerId);
                move(e);
              }
            : undefined
        }
        onPointerMove={live ? (e) => dragging.current && move(e) : undefined}
        onPointerUp={live ? () => { dragging.current = false; } : undefined}
        onPointerCancel={live ? () => { dragging.current = false; } : undefined}
        onKeyDown={live ? onKey : undefined}
      >
        {/* the face */}
        <path d={sector(0, 100, R + 6)} fill="#1c1917" />
        <path d={sector(0, 100)} fill="#fff7ea" />

        {/* the scoring bands */}
        {target !== undefined && (
          <m.g
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            style={{ transformOrigin: `${CX}px ${CY}px` }}
          >
            {bands.map((b) => (
              <path
                key={b.points}
                d={sector(target - b.within, target + b.within)}
                fill={BAND_FILL[b.points]}
              />
            ))}
            {BANDS.map((b, i) => {
              const inner = i === 0 ? 0 : BANDS[i - 1].within;
              const mid = (inner + b.within) / 2;
              const spots = i === 0 ? [target] : [target - mid, target + mid];
              return spots
                .filter((v) => v >= 1 && v <= 99)
                .map((v) => {
                  const [x, y] = point(v, R - 16);
                  return (
                    <text
                      key={`${b.points}-${v}`}
                      x={x}
                      y={y + 5}
                      textAnchor="middle"
                      fontSize="14"
                      fontWeight="700"
                      fill={b.points === 4 ? "#ffffff" : "#1c1917"}
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {b.points}
                    </text>
                  );
                });
            })}
          </m.g>
        )}

        {/* tick marks */}
        {ticks.map((t) => {
          const [x1, y1] = point(t, R);
          const [x2, y2] = point(t, R - (t % 50 === 0 ? 12 : 7));
          return (
            <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1c1917" strokeOpacity=".35" strokeWidth="2" />
          );
        })}

        {/* the needle */}
        {needle !== undefined && (
          <g>
            <line
              x1={CX}
              y1={CY}
              x2={point(needle, R - 14)[0]}
              y2={point(needle, R - 14)[1]}
              stroke="#1c1917"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle cx={point(needle, R - 14)[0]} cy={point(needle, R - 14)[1]} r="7" fill="#1c1917" />
          </g>
        )}
        <circle cx={CX} cy={CY} r="11" fill="#1c1917" />
      </svg>

      <div className="mt-3 flex items-start justify-between gap-4 font-display text-lg font-semibold leading-tight">
        <span className="max-w-[45%] text-left">← {left}</span>
        <span className="max-w-[45%] text-right">{right} →</span>
      </div>
    </div>
  );
}
