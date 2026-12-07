import type { GlyphKind } from "@/lib/gameArt";
import type { RegularKind } from "@/lib/regulars";
import GameGlyph from "../GameGlyph";
import Buddy from "../landing/Buddy";

/** A small face beside a player's or team's name. */
export function Face({ kind, className = "" }: { kind: RegularKind; className?: string }) {
  return <Buddy kind={kind} bare watch={false} className={`play-face ${className}`} />;
}

/** The regular whose moment it is, with the game's object floating beside them. */
export function Star({
  kind,
  glyph,
  pose = "cheer",
  shaking = false,
  small = false,
}: {
  kind: RegularKind;
  glyph?: GlyphKind;
  pose?: "rest" | "left" | "right" | "cheer";
  shaking?: boolean;
  /** On screens with a lot to read. */
  small?: boolean;
}) {
  return (
    <div aria-hidden="true" className={`play-star ${small ? "play-star-sm" : ""}`} data-shaking={shaking || undefined}>
      <Buddy kind={kind} pose={pose} watch={false} className="play-star-buddy" />
      {glyph && (
        <span className="play-star-glyph">
          <GameGlyph kind={glyph} className="w-full" />
        </span>
      )}
    </div>
  );
}

/** Whoever the phone is going to, holding it up. */
export function Holder({ kind }: { kind: RegularKind }) {
  return (
    <div aria-hidden="true" className="play-holder" data-holding="true" key={kind}>
      <Buddy kind={kind} pose="right" phone="right" watch={false} className="w-full" />
    </div>
  );
}

/** Whoever won, together: one big, or up to three side by side when it's a tie. */
export function Winners({ kinds, glyph }: { kinds: RegularKind[]; glyph?: GlyphKind }) {
  if (kinds.length < 2) return <Star kind={kinds[0] ?? "rangu"} glyph={glyph} pose={kinds.length ? "cheer" : "rest"} />;
  return (
    <div aria-hidden="true" className="play-winners">
      {kinds.slice(0, 3).map((kind, i) => (
        <Buddy
          key={i}
          kind={kind}
          pose="cheer"
          watch={false}
          className="play-star-buddy"
          style={{ animationDelay: `${i * 0.22}s` }}
        />
      ))}
    </div>
  );
}

/** Lives left in a game, as hearts. */
export function Lives({ left }: { left: number }) {
  return (
    <span className="play-lives">
      {left ? (
        Array.from({ length: left }, (_, i) => (
          <svg key={i} aria-hidden="true" viewBox="0 0 24 22" width="15">
            <path d="M12 21C5 15.8 1 12.2 1 7.4 1 3.8 3.7 1 7 1c2 0 3.9 1 5 2.7C13.1 2 15 1 17 1c3.3 0 6 2.8 6 6.4 0 4.8-4 8.4-11 13.6Z" fill="#ff5a36" />
          </svg>
        ))
      ) : (
        "Out"
      )}
      {left > 0 && <span className="sr-only">{left === 1 ? "1 life left" : `${left} lives left`}</span>}
    </span>
  );
}
