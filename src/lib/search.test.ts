import { describe, expect, it } from "vitest";

import sitemap from "@/app/sitemap";
import { charadesCategories } from "./charades/words";
import { faqs } from "./faq";
import { gameGuides, guideFor } from "./gameGuides";
import { allGames } from "./games";
import { occasions } from "./occasions";
import { absoluteUrl } from "./site";
import { wordLists } from "./wordLists";

/** Everything written for search: titles, descriptions, questions, links. */
const pages = [
  ...allGames.map((g) => ({ id: g.slug, ...guideFor(g.slug) })),
  ...wordLists.map((l) => ({ id: l.slug, ...l })),
  ...occasions.map((o) => ({ id: o.slug, ...o })),
];
const slugs = new Set(allGames.map((g) => g.slug));

describe("search copy", () => {
  it("has a guide for every game, and none for games that don't exist", () => {
    expect(Object.keys(gameGuides).sort()).toEqual([...slugs].sort());
    expect(() => guideFor("nope")).toThrow();
  });

  it("gives every page its own title and description, short enough to show in full", () => {
    expect(new Set(pages.map((p) => p.metaTitle)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.metaDescription)).size).toBe(pages.length);
    for (const p of pages) {
      expect(p.metaTitle.length, p.metaTitle).toBeLessThanOrEqual(60);
      expect(p.metaDescription.length, p.metaDescription).toBeLessThanOrEqual(160);
      expect(p.metaDescription.length, p.metaDescription).toBeGreaterThan(70);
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
});
