import type { Metadata } from "next";
import Link from "next/link";

import JsonLd from "../components/JsonLd";
import "../components/guide.css";
import "../components/landing/base.css";
import { pageJsonLd, pageMetadata } from "@/lib/seo";
import { listPath, listSize, wordLists } from "@/lib/wordLists";

const title = "Word lists for party games";
const description =
  "Free word lists and questions for party games: Imposter, dumb charades, Pictionary, Taboo-style, Family Feud-style and more, with Hindi and Bollywood packs.";

export const metadata: Metadata = pageMetadata({ title, description, path: "/words", siteCard: true });

export default function WordsPage() {
  return (
    <main className="landing lp-wrap">
      <JsonLd
        data={pageJsonLd({
          title,
          description,
          path: "/words",
          trail: [],
          items: wordLists.map((l) => ({ name: l.title, path: listPath(l) })),
        })}
      />
      <header className="lp-page-head">
        <h1 className="lp-display guide-title lp-in">Every word, on the table.</h1>
        <p className="lp-in lp-lead" style={{ "--d": 1 } as React.CSSProperties}>
          The words, movies and questions behind our games, free to read or use for your own. Each list has a picker.
        </p>
      </header>
      <ul className="guide-index">
        {wordLists.map((l) => (
          <li key={l.slug}>
            <Link href={listPath(l)}>
              <strong>{l.label}</strong>
              <span>
                {listSize(l)} {l.noun === "category" ? "categories" : `${l.noun}s`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
