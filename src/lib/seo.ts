import type { Metadata } from "next";

import type { Faq } from "./faq";
import { absoluteUrl, SITE } from "./site";

const ORG_ID = `${SITE.url}/#organization`;
const WEBSITE_ID = `${SITE.url}/#website`;

/** "3–15" → {min 3, max 15}; "4+" → {min 4}. */
function playerRange(players: string) {
  const [min, max] = players.split(/[–-]/).map((n) => parseInt(n, 10));
  return {
    "@type": "QuantitativeValue",
    minValue: Number.isFinite(min) ? min : undefined,
    maxValue: Number.isFinite(max) ? max : undefined,
  };
}

/** "20–40 min" → "PT20M" (the shortest game). */
function isoMinutes(duration: string) {
  const min = parseInt(duration, 10);
  return Number.isFinite(min) ? `PT${min}M` : undefined;
}

export interface GameSeoInput {
  title: string;
  description: string;
  path: string;
  players: string;
  duration: string;
  /** Game category label (e.g. "Social deduction", "Word games"). */
  genre?: string;
  /** Other everyday names people search for it by. */
  otherNames?: string[];
  /** It can be played on the site, not only read about. */
  playable?: boolean;
  faqs?: Faq[];
}

/** Site-wide Organization + WebSite graph rendered once in the root layout. */
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: SITE.name,
        alternateName: "Baithak party games",
        url: absoluteUrl("/"),
        description: SITE.description,
        logo: {
          "@type": "ImageObject",
          url: absoluteUrl("/apple-icon"),
          width: 180,
          height: 180,
        },
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE.name,
        alternateName: "Baithak party games",
        url: absoluteUrl("/"),
        description: SITE.description,
        inLanguage: SITE.language,
        publisher: { "@id": ORG_ID },
      },
    ],
  };
}

/** Home > … > this page. The last crumb is the page itself. */
export function breadcrumbs(...trail: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

/** Existing FAQPage markup kept for non-Google engines; Google retired FAQ rich results in May 2026. */
export function faqNode(faqs: Faq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

/** Structured data for a page that is a list or a guide, not a game. */
export function pageJsonLd({
  title,
  description,
  path,
  trail,
  items,
  faqs,
}: {
  title: string;
  description: string;
  path: string;
  trail: { name: string; path: string }[];
  /** What the page lists, in order; with a path when each has its own page. */
  items: { name: string; path?: string }[];
  faqs?: Faq[];
}) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#page`,
        name: title,
        description,
        url,
        image: absoluteUrl("/opengraph-image"),
        inLanguage: SITE.language,
        isPartOf: { "@id": WEBSITE_ID },
        publisher: { "@id": ORG_ID },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: items.length,
          itemListElement: items.map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.name,
            ...(item.path && { url: absoluteUrl(item.path) }),
          })),
        },
      },
      ...(faqs?.length ? [faqNode(faqs)] : []),
      breadcrumbs(...trail, { name: title, path }),
    ],
  };
}

/**
 * Structured data for a game's details page: the game itself (plus WebApplication
 * when playable in the browser) and its breadcrumb trail. HowTo is intentionally
 * omitted since Google deprecated HowTo rich results in September 2023.
 */
export function gameJsonLd(game: GameSeoInput) {
  const url = absoluteUrl(game.path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        // Playable games are also a free web app, which is what "play online" means
        "@type": game.playable ? ["Game", "WebApplication"] : "Game",
        "@id": `${url}#game`,
        name: game.title,
        ...(game.otherNames?.length && { alternateName: game.otherNames }),
        description: game.description,
        url,
        image: absoluteUrl(`${game.path}/opengraph-image`),
        numberOfPlayers: playerRange(game.players),
        timeRequired: isoMinutes(game.duration),
        playMode: "MultiPlayer",
        ...(game.genre && { genre: game.genre }),
        inLanguage: SITE.language,
        isPartOf: { "@id": WEBSITE_ID },
        publisher: { "@id": ORG_ID },
        isAccessibleForFree: true,
        ...(game.playable && {
          applicationCategory: "GameApplication",
          operatingSystem: "Any (web browser)",
          browserRequirements: "Requires JavaScript. Works in any modern mobile or desktop browser.",
          offers: { "@type": "Offer", price: 0, priceCurrency: "INR" },
        }),
      },
      ...(game.faqs?.length ? [faqNode(game.faqs)] : []),
      breadcrumbs({ name: "Games", path: "/games" }, { name: game.title, path: game.path }),
    ],
  };
}

/** Structured data for the standalone /tools utility page. */
export function toolsJsonLd({
  title,
  description,
  faqs,
}: {
  title: string;
  description: string;
  faqs?: Faq[];
}) {
  const url = absoluteUrl("/tools");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name: title,
        description,
        url,
        image: absoluteUrl("/opengraph-image"),
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any (web browser)",
        browserRequirements: "Requires JavaScript. Works in any modern mobile or desktop browser.",
        inLanguage: SITE.language,
        isAccessibleForFree: true,
        isPartOf: { "@id": WEBSITE_ID },
        publisher: { "@id": ORG_ID },
        offers: { "@type": "Offer", price: 0, priceCurrency: "INR" },
        featureList: [
          "Countdown game timer with 30s, 60s, 90s, 120s and custom presets",
          "Buzzer sound when time runs out",
          "Random word generator with category and difficulty filters",
          "Custom word list saved locally in the browser",
        ],
      },
      ...(faqs?.length ? [faqNode(faqs)] : []),
      breadcrumbs({ name: "Tools", path: "/tools" }),
    ],
  };
}

/**
 * Title, description, canonical and share-card text for a page.
 */
export function pageMetadata({
  title,
  description,
  path,
  siteCard = false,
}: {
  title: string;
  description: string;
  path: string;
  /**
   * Use the site-wide share card. Leave off for pages with their own
   * opengraph-image file, since setting images here would override it.
   */
  siteCard?: boolean;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE.name,
      locale: SITE.locale,
      type: "website",
      ...(siteCard && { images: ["/opengraph-image"] }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(siteCard && { images: ["/opengraph-image"] }),
    },
  };
}
