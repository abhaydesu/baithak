import { artFor } from "@/lib/gameArt";
import GameGlyph from "../GameGlyph";
import Buddy from "./Buddy";
import { FIELD } from "./palette";
import { sceneFor, type Spot } from "./scenes";

const spot = ([x, y, w, turn = 0]: Spot) =>
  ({ left: `${x}%`, top: `${y}%`, width: `${w}%`, "--turn": `${turn}deg` }) as React.CSSProperties;

/** A game's picture: one of the regulars, mid-game. */
export default function GameScene({ slug, className = "" }: { slug: string; className?: string }) {
  const s = sceneFor(slug);
  const glyph = (
    <span key="glyph" className="scene-item scene-glyph" style={spot(s.glyph)}>
      <GameGlyph kind={artFor(slug).glyph} className="w-full" />
    </span>
  );
  return (
    <div aria-hidden="true" className={`scene ${className}`} style={{ background: FIELD[s.field] }}>
      {s.behind && glyph}
      {s.who.map((w) => (
        <span key={w.kind} className="scene-item scene-buddy" style={spot(w.at)}>
          <Buddy kind={w.kind} pose={w.pose} watch={false} className="w-full" />
        </span>
      ))}
      {!s.behind && glyph}
    </div>
  );
}
