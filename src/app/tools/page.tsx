import type { Metadata } from "next";
import Link from "next/link";

import { pageMetadata } from "@/lib/seo";
import "../components/landing/base.css";
import RandomWordGenerator from "../components/RandomWordGenerator";
import Timer from "../components/Timer";

export const metadata: Metadata = pageMetadata({
  title: "Game timer and random word generator",
  description:
    "A standalone game timer and random word deck for any party game you make up. Works in your phone's browser, no app needed.",
  path: "/tools",
  siteCard: true,
});

export default function ToolsPage() {
  return (
    <main className="landing lp-wrap">
      <header className="lp-page-head">
        <h1 className="lp-display lp-h1 lp-in">Bring your own game.</h1>
        <p className="lp-in lp-lead" style={{ "--d": 1 } as React.CSSProperties}>
          Playing something that isn&apos;t on the list? Grab a timer or a word deck and make up the rules as you go. For more to choose from, see{" "}
          <Link href="/words" className="underline underline-offset-4">
            all our word lists
          </Link>
          .
        </p>
      </header>
      <div className="grid gap-[clamp(0.875rem,1.6vw,1.25rem)] md:grid-cols-2">
        <RandomWordGenerator />
        <Timer />
      </div>
    </main>
  );
}
