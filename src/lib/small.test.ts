import { describe, expect, it, vi } from "vitest";

import { fitPromptClass, fitWordClass } from "./fitText";
import { STORAGE_KEYS } from "./storageKeys";
import { artFor, GAME_ART } from "./gameArt";
import { allGames, GAME_TYPE_LABELS, onScreenGames, searchGames } from "./games";
import { offlineGames } from "./offlineGames";
import { faqJsonLd, faqs } from "./faq";
import { gameJsonLd, pageJsonLd, pageMetadata } from "./seo";
import { absoluteUrl, SITE } from "./site";

describe("fitText", () => {
  it("shrinks as text grows", () => {
    const sizes = ["a", "a".repeat(15), "a".repeat(25), "a".repeat(40), "a".repeat(80)].map(fitWordClass);
    expect(new Set(sizes).size).toBe(5);
    const prompts = ["a", "a".repeat(40), "a".repeat(70), "a".repeat(120)].map(fitPromptClass);
    expect(new Set(prompts).size).toBe(4);
  });
});

describe("catalogue data", () => {
  it("has unique storage keys", () => {
    const v = Object.values(STORAGE_KEYS);
    expect(new Set(v).size).toBe(v.length);
  });
  it("has unique game slugs and art for each", () => {
    const slugs = allGames.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(onScreenGames.length).toBeGreaterThan(0);
    expect(offlineGames.length).toBeGreaterThan(0);
    for (const s of Object.keys(GAME_ART)) expect(artFor(s)).toBe(GAME_ART[s]);
    expect(artFor("nope").glyph).toBe("tiles");
  });
  it("has a game type for every game and searches across titles, types, keywords and props", () => {
    for (const g of allGames) {
      expect(GAME_TYPE_LABELS[g.type]).toBeTruthy();
    }
    expect(searchGames(allGames, "")).toEqual(allGames);
    expect(searchGames(allGames, "   ")).toEqual(allGames);
    expect(searchGames(allGames, "charades")[0].slug).toBe("charades");
    expect(searchGames(allGames, "family feud").map((g) => g.slug)).toContain("top-9");
    expect(searchGames(allGames, "bollywood").map((g) => g.slug)).toContain("dumb-charades");
    expect(searchGames(allGames, "social deduction").map((g) => g.slug)).toEqual([
      "mafia-werewolf",
      "imposter",
    ]);
    expect(searchGames(allGames, "whiteboard").map((g) => g.slug)).toEqual(["pictionary"]);
    expect(searchGames(allGames, "no props quiz").map((g) => g.slug)).toContain("top-9");
    expect(searchGames(allGames, "no props quiz").map((g) => g.slug)).not.toContain("weakest-link");
    expect(searchGames(allGames, "zzzz-no-match")).toEqual([]);
  });
  it("builds FAQ structured data", () => {
    const ld = faqJsonLd();
    expect(ld.mainEntity).toHaveLength(faqs.length);
  });
});

describe("site + seo", () => {
  it("builds absolute URLs", () => {
    expect(absoluteUrl("/a")).toBe(`${SITE.url}/a`);
    expect(absoluteUrl("a")).toBe(`${SITE.url}/a`);
    expect(absoluteUrl()).toBe(`${SITE.url}/`);
  });
  it("resolves the site url from the environment", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://x.test/");
    expect((await import("./site")).SITE.url).toBe("https://x.test");
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "p.vercel.app");
    expect((await import("./site")).SITE.url).toBe("https://p.vercel.app");
    vi.resetModules();
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    expect((await import("./site")).SITE.url).toBe("http://localhost:3000");
    vi.unstubAllEnvs();
  });
  const game = {
    title: "Imposter", description: "d", path: "/games/imposter", players: "3–8",
    duration: "20 min", kit: ["Phone"], steps: ["Setup: pick words.", "Play on."],
  };
  it("builds game JSON-LD with and without steps", () => {
    const withSteps = gameJsonLd(game)["@graph"];
    expect(withSteps.map((n) => n["@type"])).toEqual(["Game", "HowTo", "BreadcrumbList"]);
    expect(gameJsonLd({ ...game, steps: [], players: "weird", duration: "soon" })["@graph"]).toHaveLength(2);
    expect(gameJsonLd({ ...game, players: "4", duration: "1 hour" })["@graph"][0]).toBeTruthy();
  });
  it("marks playable games as free web apps, with their other names and questions", () => {
    const graph = gameJsonLd({ ...game, playable: true, otherNames: ["Spy"], faqs: [{ question: "Q?", answer: "A" }] })["@graph"];
    expect(graph[0]).toMatchObject({ "@type": ["Game", "WebApplication"], alternateName: ["Spy"], offers: { price: 0 } });
    expect(graph.map((n) => n["@type"])).toContain("FAQPage");
  });
  it("builds list and guide JSON-LD", () => {
    const graph = pageJsonLd({
      title: "T", description: "D", path: "/words/t", trail: [{ name: "Word lists", path: "/words" }],
      items: [{ name: "Easy" }, { name: "Imposter", path: "/games/imposter" }],
    })["@graph"];
    expect(graph.map((n) => n["@type"])).toEqual(["CollectionPage", "BreadcrumbList"]);
    expect(JSON.stringify(graph)).toContain(`${SITE.url}/games/imposter`);
  });
  it("describes pages", () => {
    const m = pageMetadata({ title: "T", description: "D", path: "/p" });
    expect(m.alternates?.canonical).toBe("/p");
    expect(pageMetadata({ title: "T", description: "D", path: "/p", siteCard: true }).openGraph).toBeTruthy();
  });
});
