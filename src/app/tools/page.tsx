import type { Metadata } from "next";
import Link from "next/link";

import type { Faq as FaqItem } from "@/lib/faq";
import { pageMetadata, toolsJsonLd } from "@/lib/seo";
import { WORDS_BY_DIFFICULTY } from "@/lib/wordBank";
import Faq from "../components/Faq";
import JsonLd from "../components/JsonLd";
import RandomWordGenerator from "../components/RandomWordGenerator";
import Timer from "../components/Timer";
import "../components/landing/base.css";
import "../components/guide.css";

const title = "Game timer and random word generator";
const description =
  "A free online game timer with buzzer and a random word generator for charades, Pictionary or any party game you make up. Works in your phone's browser.";

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: "/tools",
  siteCard: true,
});

const wordCount = Object.values(WORDS_BY_DIFFICULTY).reduce(
  (sum, bucket) => sum + bucket.easy.length + bucket.medium.length + bucket.hard.length,
  0,
);
const categoryCount = Object.keys(WORDS_BY_DIFFICULTY).length;

const toolFaqs: FaqItem[] = [
  {
    question: "What timer lengths work best for party games?",
    answer:
      "Use 30 seconds for fast verbal rounds like Categories, 60 seconds for Pictionary, Charades or Who Am I?, and 90 to 120 seconds for harder drawing prompts or Mafia day debates. You can also tap Custom to set any time from 1 second to 99:59.",
  },
  {
    question: "Does the buzzer sound work on phones?",
    answer:
      "Yes. Tapping Start unlocks browser audio on iPhone and Android so the buzzer sounds when the countdown reaches zero. Make sure your phone isn't on silent if you want the whole room to hear it.",
  },
  {
    question: "Can I add my own words to the random word generator?",
    answer:
      "Yes. Open “Add your own words” inside the word deck to type up to 50 custom entries — inside jokes, family names or custom categories. They save locally in your browser and never repeat once marked as played.",
  },
  {
    question: "Where can I find game-specific word lists?",
    answer:
      "Baithak has dedicated word lists and random pickers for Imposter, Dumb Charades Bollywood movies, Pictionary, Taboo-style cards, Family Feud boards and more.",
    link: { href: "/words", label: "Browse all word lists" },
  },
];

export default function ToolsPage() {
  return (
    <main className="landing lp-wrap">
      <JsonLd data={toolsJsonLd({ title, description, faqs: toolFaqs })} />

      <header className="lp-page-head">
        <h1 className="lp-display lp-h1 lp-in">Bring your own game.</h1>
        <p className="lp-in lp-lead" style={{ "--d": 1 } as React.CSSProperties}>
          A standalone countdown timer with a buzzer and a {wordCount}-word random deck across {categoryCount}{" "}
          categories, ready for any in-person party game. Need a specific list? Browse{" "}
          <Link href="/words" className="underline underline-offset-4">
            all our word lists
          </Link>{" "}
          or{" "}
          <Link href="/games" className="underline underline-offset-4">
            full one-phone games
          </Link>
          .
        </p>
      </header>

      <div className="grid gap-[clamp(0.875rem,1.6vw,1.25rem)] md:grid-cols-2">
        <RandomWordGenerator headingAs="h2" />
        <Timer headingAs="h2" />
      </div>

      <section aria-labelledby="presets-title" className="guide-after">
        <h2 id="presets-title" className="lp-display guide-h2">
          How to use these for popular games
        </h2>
        <div className="guide-tips">
          <div className="guide-tip">
            <h3>Pictionary &amp; sketching</h3>
            <p>
              Set the round timer to 60 seconds and pick Easy or Medium in the word deck. Tap the card to hide the word
              after the artist peeks so nobody beside them sees it.
            </p>
          </div>
          <div className="guide-tip">
            <h3>Charades &amp; acting</h3>
            <p>
              Filter the deck to Movies, Actions or Objects, tap “Use this word” after each round so played words stay
              out of the pile, and use 60s or 90s on the clock.
            </p>
          </div>
          <div className="guide-tip">
            <h3>Custom family or office rounds</h3>
            <p>
              Add inside jokes, colleagues&rsquo; quirks or family memories under “Add your own words”. They mix straight
              into the deck and stay saved in your browser for the evening.
            </p>
          </div>
          <div className="guide-tip">
            <h3>Debates &amp; lightning rounds</h3>
            <p>
              Use the 30-second preset for quickfire shouting games, or set a custom 3-minute countdown for Mafia day
              discussions and tie-breakers.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="tools-faq-title" className="guide-after">
        <h2 id="tools-faq-title" className="lp-display guide-h2">
          Questions about the timer &amp; word deck
        </h2>
        <div className="lp-faq guide-faq">
          <Faq items={toolFaqs} />
        </div>
      </section>
    </main>
  );
}
