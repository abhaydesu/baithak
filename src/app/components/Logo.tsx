import Link from "next/link";

import { MARK } from "@/lib/og/mark";

/** The "b" on its own (see src/lib/og/mark.tsx). Give it a height. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${MARK.width} ${MARK.height}`}
      aria-hidden="true"
      className={`brand-mark w-auto shrink-0 overflow-visible ${className}`}
    >
      <path d={MARK.body} fill={MARK.color} />
      <g className="brand-eyes" fill={MARK.ink}>
        {MARK.eyes.map((eye) => (
          <ellipse key={eye.cx} {...eye} {...MARK.eye} />
        ))}
      </g>
      <path d={MARK.smile} fill="none" stroke={MARK.ink} strokeWidth={MARK.smileWidth} strokeLinecap="round" />
    </svg>
  );
}

/**
 * The word "baithak" with the mark as its first letter. On hover the b hops
 * and blinks.
 */
export default function Logo({
  className,
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <Link
      href="/"
      aria-label="Baithak home"
      className={`brand inline-flex min-h-11 w-fit items-center rounded-xl outline-offset-4 ${
        size === "sm" ? "text-[1.625rem]" : "text-[1.875rem]"
      } ${className ?? ""}`}
    >
      <span aria-hidden="true" className="flex items-baseline font-display font-bold leading-none tracking-[-0.045em] text-ink">
        <LogoMark className="mr-[0.055em] h-[0.78em]" />
        aithak
      </span>
    </Link>
  );
}
