import type { Metadata } from "next";

import type { Faq } from "./faq";
import { absoluteUrl, SITE } from "./site";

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

/** Splits "Setup: do the thing" into a step name and text. */
function stepParts(step: string) {
  const match = step.match(/^([^:]{2,28}):\s*(.*)$/);
  return match
    ? { name: match[1], text: match[2] }
    : { name: step.split(/[.!?]/)[0], text: step };
}

export interface GameSeoInput {
  title: string;
  description: string;
  path: string;
  players: string;
  duration: string;
  kit: string[];
  steps: string[];
  /** Other everyday names people search for it by. */
  otherNames?: string[];
  /** It can be played on the site, not only read about. */
  playable?: boolean;
  faqs?: Faq[];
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

/** Google no longer shows FAQ results, but other engines still read this. */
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
        inLanguage: SITE.language,
        isPartOf: { "@id": `${SITE.url}/#website` },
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
 * Structured data for a game's details page: the game itself, how to play it
 * (rules as steps, kit as supplies), and where it sits on the site.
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
        numberOfPlayers: playerRange(game.players),
        timeRequired: isoMinutes(game.duration),
        inLanguage: SITE.language,
        isPartOf: { "@id": `${SITE.url}/#website` },
        isAccessibleForFree: true,
        ...(game.playable && {
          applicationCategory: "GameApplication",
          operatingSystem: "Any (web browser)",
          offers: { "@type": "Offer", price: 0, priceCurrency: "INR" },
        }),
      },
      ...(game.steps.length
        ? [
            {
              "@type": "HowTo",
              "@id": `${url}#how-to-play`,
              name: `How to play ${game.title}`,
              description: game.description,
              totalTime: isoMinutes(game.duration),
              supply: game.kit.map((name) => ({ "@type": "HowToSupply", name })),
              step: game.steps.map((step, i) => ({
                "@type": "HowToStep",
                position: i + 1,
                ...stepParts(step),
              })),
            },
          ]
        : []),
      ...(game.faqs?.length ? [faqNode(game.faqs)] : []),
      breadcrumbs({ name: "Games", path: "/games" }, { name: game.title, path: game.path }),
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
