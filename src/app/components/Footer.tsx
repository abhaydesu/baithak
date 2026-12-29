import Link from "next/link";

import { allGames } from "@/lib/games";
import { occasionPath, occasions } from "@/lib/occasions";
import type { RegularKind } from "@/lib/regulars";
import { SITE } from "@/lib/site";
import { LogoMark } from "./Logo";
import Crowd from "./landing/Crowd";
import { FooterLink, type BubblyName } from "./landing/Icons";
import { PAINT } from "./landing/palette";
import "./landing/footer.css";

const links: { href: string; label: string; icon: BubblyName; kind: RegularKind }[] = [
  { href: "/games", label: "All games", icon: "play", kind: "chhotu" },
  { href: "/#how", label: "How it works", icon: "compass", kind: "mukhiya" },
  { href: "/words", label: "Word lists", icon: "file", kind: "dhoom" },
  { href: "/tools", label: "Timer & word deck", icon: "bell", kind: "rangu" },
  { href: "/#faq", label: "Questions", icon: "message", kind: "chupa" },
];

/**
 * The site footer: big, quiet and mostly empty, with the links on one side
 * and the regulars wandering about on the other.
 */
export default function Footer() {
  return (
    <footer className="lp-foot">
      <div className="mx-auto grid max-w-6xl gap-16 px-6 pt-4 sm:px-8 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
        <div>
          <Link href="/" aria-label={`${SITE.name} home`} className="inline-block rounded-lg outline-offset-4">
            <LogoMark className="h-11" />
          </Link>

          <nav aria-label={SITE.name} className="mt-10 sm:mt-14">
            <ul className="space-y-2 sm:space-y-3">
              {links.map((l) => (
                <li key={l.href}>
                  <FooterLink href={l.href} icon={l.icon} color={PAINT[l.kind]}>
                    {l.label}
                  </FooterLink>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Games" className="mt-14 sm:mt-20">
            <h2 className="lp-foot-label">Every game</h2>
            <ul className="mt-3 grid max-w-sm grid-cols-2 gap-x-4 sm:mt-5 sm:gap-x-8">
              {allGames.map((game) => (
                <li key={game.slug}>
                  <Link href={game.href} className="lp-foot-small lp-foot-game">
                    {game.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Occasions" className="mt-10 sm:mt-12">
            <h2 className="lp-foot-label">Games for</h2>
            <ul className="mt-3 grid max-w-sm grid-cols-2 gap-x-4 sm:mt-5 sm:gap-x-8">
              {occasions.map((o) => (
                <li key={o.slug}>
                  <Link href={occasionPath(o)} className="lp-foot-small lp-foot-game">
                    {o.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <Crowd />
      </div>

      <div className="mx-auto max-w-6xl px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-16 sm:px-8 sm:pb-16 sm:pt-28">
        <p className="lp-foot-small font-semibold">
          © {new Date().getFullYear()} {SITE.name}
        </p>
        <p className="lp-foot-small mt-2 max-w-sm">
          Party games for friends and family, run from one phone. Made for game nights across India.
        </p>
      </div>
    </footer>
  );
}
