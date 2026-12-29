import { describe, expect, it } from "vitest";

import { GET as llms } from "@/app/llms.txt/route";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { charadesCategories } from "./charades/words";
import { faqs } from "./faq";
import { gameGuides, guideFor } from "./gameGuides";
import { allGames, GAME_TYPE_LABELS } from "./games";
import { occasions } from "./occasions";
import { gameJsonLd, siteJsonLd, toolsJsonLd } from "./seo";
import { absoluteUrl, SITE } from "./site";
import { wordLists } from "./wordLists";

/** Everything written for search: titles, descriptions, questions, links. */
const pages = [
  ...allGames.map((g) => ({ id: g.slug, ...guideFor(g.slug) })),
  ...wordLists.map((l) => ({ id: l.slug, ...l })),
  ...occasions.map((o) => ({ id: o.slug, ...o })),
];
const slugs = new Set(allGames.map((g) => g.slug));
const TITLE_SUFFIX = ` | ${SITE.name}`;

describe("search copy", () => {
  it("has a guide for every game, and none for games that don't exist", () => {
    expect(Object.keys(gameGuides).sort()).toEqual([...slugs].sort());
    expect(() => guideFor("nope")).toThrow();
  });

  it("gives every page its own title and description, short enough to show in full", () => {
    expect(new Set(pages.map((p) => p.metaTitle)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.metaDescription)).size).toBe(pages.length);
    for (const p of pages) {
      const renderedTitle = `${p.metaTitle}${TITLE_SUFFIX}`;
      expect(renderedTitle.length, renderedTitle).toBeLessThanOrEqual(60);
      expect(renderedTitle.length, renderedTitle).toBeGreaterThanOrEqual(30);
      expect(p.metaDescription.length, p.metaDescription).toBeLessThanOrEqual(160);
      expect(p.metaDescription.length, p.metaDescription).toBeGreaterThanOrEqual(120);
      expect(p.faqs.length, p.id).toBeGreaterThan(0);
    }
  });

  it("only links to pages that exist", () => {
    const live = new Set(sitemap().map((s) => s.url));
    const links = [...faqs, ...pages.flatMap((p) => p.faqs)].flatMap((f) => (f.link ? [f.link.href] : []));
    for (const href of links) {
      expect(live.has(absoluteUrl(href.replace(/\/play$/, "").replace(/#.*$/, ""))), href).toBe(true);
    }
    for (const l of wordLists) for (const g of l.games) expect(slugs.has(g), g).toBe(true);
    for (const o of occasions) for (const p of o.picks) expect(slugs.has(p.game), p.game).toBe(true);
  });

  it("never repeats an item inside a pack, or a section id on a page", () => {
    for (const l of wordLists) {
      expect(new Set(l.sections.map((s) => s.id)).size, l.slug).toBe(l.sections.length);
      for (const s of l.sections) {
        const texts = s.items.map((i) => i.text);
        expect(texts.filter((t, i) => texts.indexOf(t) !== i), `${l.slug}: ${s.title}`).toEqual([]);
      }
    }
  });

  it("keeps each movie in one difficulty", () => {
    const words = charadesCategories.find((c) => c.id === "bollywood")!.words;
    const all = Object.values(words).flat().map((w) => w.toLowerCase());
    expect(all.filter((w, i) => all.indexOf(w) !== i)).toEqual([]);
  });

  it("emits valid, non-deprecated structured data with connected entities", () => {
    const site = siteJsonLd();
    const siteTypes = site["@graph"].map((n) => n["@type"]);
    expect(siteTypes).toContain("Organization");
    expect(siteTypes).toContain("WebSite");

    const sample = allGames[0];
    const game = gameJsonLd({
      title: sample.title,
      description: sample.tagline,
      path: sample.href,
      players: sample.players,
      duration: sample.duration,
      genre: GAME_TYPE_LABELS[sample.type],
      playable: true,
      faqs: guideFor(sample.slug).faqs,
    });
    const gameTypes = game["@graph"].map((n) => n["@type"]);
    expect(gameTypes).not.toContain("HowTo");
    expect(gameTypes).toContain("BreadcrumbList");

    const tools = toolsJsonLd({ title: "Tools", description: "Timer and word deck" });
    expect(tools["@graph"].map((n) => n["@type"])).toContain("WebApplication");
  });

  it("welcomes AI search crawlers while keeping /api/ and /admin/ disallowed in every robots group", () => {
    const cfg = robots();
    const rules = Array.isArray(cfg.rules) ? cfg.rules : [cfg.rules];
    expect(rules.length).toBeGreaterThanOrEqual(2);
    for (const rule of rules) {
      expect(rule.disallow).toEqual(expect.arrayContaining(["/api/", "/admin/"]));
    }
  });

  it("keeps llms.txt valid against llmstxt.org v2 structure (every H2 has links)", async () => {
    const text = await llms().text();
    expect(text.startsWith(`# ${SITE.name}\n\n> `)).toBe(true);
    const sections = text.split(/^## /m).slice(1);
    expect(sections.length).toBeGreaterThanOrEqual(3);
    for (const sec of sections) {
      const heading = sec.split("\n")[0];
      expect(sec, `H2 "${heading}" should contain Markdown links`).toMatch(/^- \[[^\]]+\]\(https?:\/\/[^)]+\):/m);
    }
  });
});
