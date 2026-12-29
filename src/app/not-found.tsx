import type { Metadata } from "next";
import Link from "next/link";

import "./components/landing/base.css";
import "./components/guide.css";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That page isn't on Baithak. Browse our free one-phone party games, word lists, or standalone timer.",
};

export default function NotFound() {
  return (
    <main className="landing lp-wrap">
      <header className="lp-page-head">
        <h1 className="lp-display guide-title">This page isn&rsquo;t on the table.</h1>
        <p className="lp-lead guide-lead">
          The link might be old or mistyped. Pick a party game, open a word list, or grab the timer instead.
        </p>
        <div className="lp-ctas mt-8">
          <Link href="/games" className="btn-pill">
            Browse all games
          </Link>
          <Link href="/words" className="btn-pill btn-pill-quiet">
            Word lists
          </Link>
          <Link href="/tools" className="btn-pill btn-pill-quiet">
            Timer &amp; word deck
          </Link>
          <Link href="/" className="btn-pill btn-pill-quiet">
            Home
          </Link>
        </div>
      </header>
    </main>
  );
}
