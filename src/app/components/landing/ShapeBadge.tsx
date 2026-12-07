import { KINDS, PAINT } from "./palette";
import { BODY } from "./shapes";

/** A number cut out in one of the regulars' shapes, taking turns in order. */
export default function ShapeBadge({ n, className = "" }: { n: number; className?: string }) {
  const kind = KINDS[(n - 1) % KINDS.length];
  const { d, soft } = BODY[kind];
  // The number sits on each shape's visual middle, not its box's
  const dy = kind === "mukhiya" ? 10 : kind === "chhotu" ? 6 : 0;
  return (
    <svg aria-hidden="true" viewBox="-66 -68 132 136" className={className}>
      <path d={d} fill={PAINT[kind]} stroke={PAINT[kind]} strokeWidth={soft} strokeLinejoin="round" />
      <text
        x="0"
        y={dy}
        dy="0.36em"
        textAnchor="middle"
        fill="#1c1917"
        style={{ font: "600 46px var(--font-display)", letterSpacing: "-0.03em" }}
      >
        {n}
      </text>
    </svg>
  );
}
