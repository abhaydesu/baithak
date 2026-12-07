import Link from "next/link";
import type { ReactNode } from "react";

import { BackIcon } from "./Icons";
import ThemeToggle from "./ThemeToggle";
import "./landing/base.css";
import "./play/play.css";

/**
 * The /play page every game shares. The site's own header and footer step
 * aside (see play.css), so it's just the game, with a way back to its rules.
 */
export default function GamePlayShell({
  title,
  detailsHref,
  children,
}: {
  title: string;
  detailsHref: string;
  children: ReactNode;
}) {
  return (
    <main className="landing play">
      <div className="play-bar">
        <Link href={detailsHref} aria-label="Back to the rules" className="play-back">
          <BackIcon width={20} height={20} />
        </Link>
        <h1 className="play-title">{title}</h1>
        <ThemeToggle />
      </div>
      {children}
    </main>
  );
}
