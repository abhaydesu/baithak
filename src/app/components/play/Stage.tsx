import type { ReactNode } from "react";

import GameScene from "../landing/GameScene";
import { fieldFor } from "../landing/scenes";

/**
 * Where a game happens. While it's being played the stage is one big block
 * of colour (`tone`); setting up and the final scores happen on the plain
 * page instead.
 */
export default function Stage({
  slug,
  phase,
  tone = "white",
  loading,
  children,
}: {
  slug: string;
  phase?: string;
  tone?: string;
  /** Shown while the saved game is read back. */
  loading?: string;
  children?: ReactNode;
}) {
  const open = !loading && (phase === "setup" || phase === "gameover");
  return (
    <div
      className={`stage ${open ? "" : `stage-live tone-${tone}`}`}
      data-loading={loading ? true : undefined}
      aria-live={loading ? undefined : "polite"}
    >
      {loading && <p className="stage-loading">{loading}</p>}
      {phase === "setup" && !loading && (
        <div className="stage-banner" style={{ background: fieldFor(slug).color }}>
          <GameScene slug={slug} className="stage-banner-scene" />
        </div>
      )}
      {children}
    </div>
  );
}
