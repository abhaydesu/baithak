import { AnimatePresence, m } from "framer-motion";

import { sidesOf } from "@/lib/rather/prompts";
import { Face } from "../play/Cast";
import { seatKind } from "../play/kinds";

/* The two sides are always pink (first) and blue (second). */

const SIDES = [
  { tone: "pink", name: "Pink" },
  { tone: "blue", name: "Blue" },
] as const;

const size = (text: string, small: boolean) => {
  const long = text.length > 45;
  if (small) return long ? "text-base" : "text-lg";
  return long ? "text-[clamp(1.2rem,5vw,1.7rem)]" : "text-[clamp(1.4rem,6.2vw,2.1rem)]";
};

/** Both choices, with "or" where they meet. */
export function TwoChoices({ text, small = false, only }: { text: string; small?: boolean; only?: 0 | 1 }) {
  const sides = sidesOf(text);
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <m.div
        key={text}
        initial={{ opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -14 }}
        transition={{ type: "spring", stiffness: 380, damping: 26 }}
        className={`relative grid gap-2 ${small ? "grid-cols-2" : "flex-1 grid-rows-2 sm:grid-cols-2 sm:grid-rows-1"}`}
      >
        {sides.map((side, i) => (
          <div
            key={i}
            className={`rather-side tone-${SIDES[i].tone} flex min-w-0 items-center justify-center text-center ${
              small ? "min-h-20 px-3 py-3" : "min-h-32 px-5 py-6"
            } ${only !== undefined && only !== i ? "opacity-45" : ""}`}
          >
            <p className={`max-w-full text-balance break-words font-display font-semibold leading-tight tracking-[-0.03em] ${size(side, small)}`}>
              {side}
            </p>
          </div>
        ))}
        <span className={`rather-or ${small ? "rather-or-sm" : ""}`}>or</span>
      </m.div>
    </AnimatePresence>
  );
}

/** Everyone's name in the colour of their side. A tap moves them across. */
export function SideGrid({
  players,
  onPink,
  onTap,
  locked = [],
}: {
  players: { id: string; name: string }[];
  onPink: (id: string) => boolean;
  onTap: (id: string) => void;
  /** Can't be moved, like whoever is arguing for their side. */
  locked?: string[];
}) {
  const crowded = players.length > 8;
  return (
    <ul className={`grid gap-2 ${crowded ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-3"}`}>
      {players.map((p, i) => {
        const side = SIDES[onPink(p.id) ? 0 : 1];
        return (
          <li key={p.id} className="min-w-0">
            <button
              type="button"
              disabled={locked.includes(p.id)}
              aria-label={`${p.name}, ${side.name.toLowerCase()} side`}
              onClick={() => onTap(p.id)}
              className={`rather-name tone-${side.tone} ${crowded ? "gap-1 px-2.5 text-xs sm:text-sm" : "gap-2 px-2 text-sm"}`}
            >
              <Face kind={seatKind(i)} className={`play-face-sm ${crowded ? "max-sm:hidden" : ""}`} />
              <span className="min-w-0 flex-1 truncate text-left">{p.name}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
