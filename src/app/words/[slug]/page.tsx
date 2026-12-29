import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import BrandNote from "@/app/components/BrandNote";
import Faq from "@/app/components/Faq";
import GameCard from "@/app/components/GameCard";
import { BackIcon } from "@/app/components/Icons";
import JsonLd from "@/app/components/JsonLd";
import WordPicker from "@/app/components/WordPicker";
import "@/app/components/landing/base.css";
import "@/app/components/game-details.css";
import "@/app/components/guide.css";
import { allGames } from "@/lib/games";
import { pageJsonLd, pageMetadata } from "@/lib/seo";
import { listPath, wordLists } from "@/lib/wordLists";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return wordLists.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const list = wordLists.find((l) => l.slug === slug);
  if (!list) return {};
  return pageMetadata({
    title: list.metaTitle,
    description: list.metaDescription,
    path: listPath(list),
    siteCard: true,
  });
}

export default async function WordListPage({ params }: Props) {
  const { slug } = await params;
  const list = wordLists.find((l) => l.slug === slug);
  if (!list) notFound();

  const games = list.games.map((g) => allGames.find((game) => game.slug === g)!);

  return (
    <main className="landing lp-wrap">
      <JsonLd
        data={pageJsonLd({
          title: list.title,
          description: list.metaDescription,
          path: listPath(list),
          trail: [{ name: "Word lists", path: "/words" }],
          items: list.sections.map((s) => ({ name: s.title })),
          faqs: list.faqs,
        })}
      />

      <header className="pb-10 sm:pb-14">
        <nav aria-label="Breadcrumb">
          <Link href="/words" className="gd-back">
            <BackIcon width={18} height={18} /> All word lists
          </Link>
        </nav>
        <h1 className="lp-display guide-title mt-3">{list.title}</h1>
        <p className="lp-lead guide-lead">{list.lead}</p>
        <ul className="wl-jump">
          {games.map((game) => (
            <li key={game.slug}>
              <Link href={game.href} className="gd-link">
                Play {game.title} free
              </Link>
            </li>
          ))}
        </ul>
      </header>

      <section aria-label={`Random ${list.noun}`} className="guide-section">
        <WordPicker packs={list.sections} noun={list.noun} detailLabel={list.detailLabel} />
      </section>

      <section aria-labelledby="list-title" className="guide-section">
        <h2 id="list-title" className="lp-display guide-h2">
          The full list
        </h2>
        {list.sections.length > 1 && (
          <nav aria-label="Packs">
            <ul className="wl-jump wl-packs">
              {list.sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="gd-link">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {list.sections.map((s) => (
          <section key={s.id} id={s.id} aria-label={s.title} className="wl-pack">
            <h3>
              {s.title} <span className="wl-count">{s.items.length}</span>
            </h3>
            {s.note && <p className="guide-note">{s.note}</p>}
            <ul className={list.layout === "words" ? "wl-words" : "wl-lines"}>
              {s.items.map((item) => (
                <li key={item.text}>
                  {item.text}
                  {item.detail && (
                    <small>
                      {list.detailLabel}: {item.detail}
                    </small>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>

      <section aria-labelledby="play-title" className="guide-section">
        <h2 id="play-title" className="lp-display guide-h2">
          Let your phone run the game
        </h2>
        <ul className="guide-picks">
          {games.map((game) => (
            <li key={game.slug} className="guide-pick">
              <GameCard game={game} wide="always" />
              <p>
                {game.tagline} Free in your browser, for {game.players} players.
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="tips-title" className="guide-section">
        <h2 id="tips-title" className="lp-display guide-h2">
          Getting the most out of it
        </h2>
        <div className="guide-tips">
          {list.tips.map((t) => (
            <div key={t.title} className="guide-tip">
              <h3>{t.title}</h3>
              <p>{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="faq-title">
        <h2 id="faq-title" className="lp-display guide-h2">
          Questions about {list.label.toLowerCase()}
        </h2>
        <div className="lp-faq guide-faq">
          <Faq items={list.faqs} />
        </div>
        {list.brand && <BrandNote brand={list.brand} />}
      </section>

      <nav aria-labelledby="more-title" className="guide-after">
        <h2 id="more-title" className="lp-display guide-h2">
          More word lists
        </h2>
        <ul className="wl-jump">
          {wordLists
            .filter((l) => l.slug !== list.slug)
            .map((l) => (
              <li key={l.slug}>
                <Link href={listPath(l)} className="gd-link">
                  {l.label}
                </Link>
              </li>
            ))}
        </ul>
      </nav>
    </main>
  );
}
