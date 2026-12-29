import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import Faq from "@/app/components/Faq";
import GameCard from "@/app/components/GameCard";
import { BackIcon } from "@/app/components/Icons";
import JsonLd from "@/app/components/JsonLd";
import "@/app/components/landing/base.css";
import "@/app/components/game-details.css";
import "@/app/components/guide.css";
import { allGames } from "@/lib/games";
import { occasionPath, occasions } from "@/lib/occasions";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return occasions.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const occasion = occasions.find((o) => o.slug === slug);
  if (!occasion) return {};
  return pageMetadata({
    title: occasion.metaTitle,
    description: occasion.metaDescription,
    path: occasionPath(occasion),
    siteCard: true,
  });
}

export default async function OccasionPage({ params }: Props) {
  const { slug } = await params;
  const occasion = occasions.find((o) => o.slug === slug);
  if (!occasion) notFound();

  const picks = occasion.picks.map((p) => ({
    ...p,
    game: allGames.find((g) => g.slug === p.game)!,
  }));

  return (
    <main className="landing lp-wrap">
      <JsonLd
        data={pageJsonLd({
          title: occasion.title,
          description: occasion.metaDescription,
          path: occasionPath(occasion),
          trail: [{ name: "Games", path: "/games" }],
          items: picks.map(({ game }) => ({ name: game.title, path: game.href })),
          faqs: occasion.faqs,
        })}
      />

      <header className="pb-10 sm:pb-14">
        <nav aria-label="Breadcrumb">
          <Link href="/games" className="gd-back">
            <BackIcon width={18} height={18} /> All games
          </Link>
        </nav>
        <h1 className="lp-display guide-title mt-3">{occasion.title}</h1>
        <p className="lp-lead guide-lead">{occasion.lead}</p>
      </header>

      <section aria-labelledby="picks-title" className="guide-section">
        <h2 id="picks-title" className="lp-display guide-h2">
          Best games for {occasion.label.toLowerCase()}
        </h2>
        <ul className="guide-picks">
          {picks.map(({ game, why }) => (
            <li key={game.slug} className="guide-pick">
              <GameCard game={game} wide="always" />
              <p>{why}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="plan-title" className="guide-section">
        <h2 id="plan-title" className="lp-display guide-h2">
          {occasion.plan.title}
        </h2>
        <dl className="guide-plan">
          {occasion.plan.steps.map((s) => (
            <div key={s.time}>
              <dt>{s.time}</dt>
              <dd>{s.what}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="tips-title" className="guide-section">
        <h2 id="tips-title" className="lp-display guide-h2">
          Making it work
        </h2>
        <div className="guide-tips">
          {occasion.tips.map((t) => (
            <div key={t.title} className="guide-tip">
              <h3>{t.title}</h3>
              <p>{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="faq-title">
        <h2 id="faq-title" className="lp-display guide-h2">
          Questions about {occasion.label.toLowerCase()} games
        </h2>
        <div className="lp-faq guide-faq">
          <Faq items={occasion.faqs} />
        </div>
      </section>

      <nav aria-labelledby="more-title" className="guide-after">
        <h2 id="more-title" className="lp-display guide-h2">
          Other occasions
        </h2>
        <ul className="wl-jump">
          {occasions
            .filter((o) => o.slug !== occasion.slug)
            .map((o) => (
              <li key={o.slug}>
                <Link href={occasionPath(o)} className="gd-link">
                  {o.label}
                </Link>
              </li>
            ))}
        </ul>
      </nav>
    </main>
  );
}
