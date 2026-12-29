import { cleanup, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/og", () => ({
  ImageResponse: class {
    constructor(public element: unknown, public options?: unknown) {}
  },
}));
vi.mock("next/font/google", () => ({
  Plus_Jakarta_Sans: () => ({ variable: "j", className: "j" }),
  Inter: () => ({ variable: "i", className: "i" }),
  Anek_Devanagari: () => ({ variable: "a", className: "a" }),
}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/games",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  permanentRedirect: (to: string) => {
    throw new Error(`NEXT_REDIRECT:${to}`);
  },
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));
const track = vi.fn();
vi.mock("@/lib/analytics/client", () => ({ track: (...a: unknown[]) => track(...a) }));
vi.mock("@/lib/sfx", () => ({ sfx: new Proxy({}, { get: () => () => {} }) }));

import Layout, { metadata as layoutMeta, viewport } from "./layout";
import Home from "./page";
import NotFound from "./not-found";
import GamesPage from "./games/page";
import OfflineIndex from "./games/offline/page";
import ToolsPage from "./tools/page";
import OfflineGame, {
  generateMetadata as offlineMeta, generateStaticParams as offlineParams,
} from "./games/offline/[slug]/page";
import OfflinePlay, {
  generateMetadata as playMeta, generateStaticParams as playParams,
} from "./games/offline/[slug]/play/page";
import OfflineOg, { generateStaticParams as ogParams } from "./games/offline/[slug]/opengraph-image";
import WordsPage from "./words/page";
import WordListPage, {
  generateMetadata as wordsMeta, generateStaticParams as wordsParams,
} from "./words/[slug]/page";
import OccasionPage, {
  generateMetadata as occasionMeta, generateStaticParams as occasionParams,
} from "./games/for/[slug]/page";
import BombPage from "./games/pass-the-bomb/page";
import BombPlay from "./games/pass-the-bomb/play/page";
import Top9Page from "./games/top-9/page";
import Top9Play from "./games/top-9/play/page";
import BombOg from "./games/pass-the-bomb/opengraph-image";
import Top9Og from "./games/top-9/opengraph-image";
import SiteOg from "./opengraph-image";
import Icon from "./icon";
import AppleIcon from "./apple-icon";
import robots from "./robots";
import sitemap from "./sitemap";
import manifest from "./manifest";
import { GET as llms } from "./llms.txt/route";
import { offlineGames } from "@/lib/offlineGames";
import { allGames } from "@/lib/games";
import { guideFor } from "@/lib/gameGuides";
import { occasions } from "@/lib/occasions";
import { wordLists } from "@/lib/wordLists";
import { playableGames, playProps } from "./games/playable";
import Analytics from "./components/Analytics";

afterEach(cleanup);

async function show(node: ReactElement | Promise<ReactElement>) {
  const { container } = render(await node);
  expect(container.innerHTML.length).toBeGreaterThan(20);
  return container;
}
const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

describe("pages render", () => {
  it("home, games, tools, offline index, not-found", async () => {
    await show(<Home />);
    await show(<GamesPage />);
    await show(<ToolsPage />);
    await show(<NotFound />);
    expect(() => OfflineIndex()).toThrow("NEXT_REDIRECT:/games");
  });
  it("top 9 and bomb detail + play pages", async () => {
    await show(<Top9Page />);
    await show(<BombPage />);
    await show(<Top9Play />);
    await show(<BombPlay />);
  });
  it("root layout wraps children", async () => {
    const { container } = render(Layout({ children: <p>child</p> }) as ReactElement, {
      container: document.createElement("div"),
    });
    expect(container.textContent).toContain("child");
    expect(layoutMeta.title).toBeTruthy();
    expect(viewport).toBeTruthy();
  });
  it("every offline game has a details page and metadata", async () => {
    expect(await offlineParams()).toHaveLength(offlineGames.length);
    for (const g of offlineGames) {
      await show(await OfflineGame(params(g.slug)));
      cleanup();
      expect((await offlineMeta(params(g.slug))).title).toBe(guideFor(g.slug).metaTitle);
    }
    expect(await offlineMeta(params("nope"))).toEqual({});
    await expect(OfflineGame(params("nope"))).rejects.toThrow("NEXT_NOT_FOUND");
  });
  it("every word list has a page that shows all of it", async () => {
    await show(<WordsPage />);
    expect(wordsParams()).toHaveLength(wordLists.length);
    for (const l of wordLists) {
      const page = await show(await WordListPage(params(l.slug)));
      const items = l.sections.flatMap((s) => s.items);
      expect(page.querySelectorAll(".wl-pack li")).toHaveLength(items.length);
      expect((await wordsMeta(params(l.slug))).title).toBe(l.metaTitle);
      cleanup();
    }
    expect(await wordsMeta(params("nope"))).toEqual({});
    await expect(WordListPage(params("nope"))).rejects.toThrow("NEXT_NOT_FOUND");
  });
  it("every occasion has a guide", async () => {
    expect(occasionParams()).toHaveLength(occasions.length);
    for (const o of occasions) {
      await show(await OccasionPage(params(o.slug)));
      expect((await occasionMeta(params(o.slug))).title).toBe(o.metaTitle);
      cleanup();
    }
    expect(await occasionMeta(params("nope"))).toEqual({});
    await expect(OccasionPage(params("nope"))).rejects.toThrow("NEXT_NOT_FOUND");
  });
  it("every playable game has a play page", async () => {
    const slugs = await playParams();
    expect(slugs.length).toBe(Object.keys(playableGames).filter((s) => offlineGames.some((g) => g.slug === s)).length);
    for (const { slug } of slugs) {
      await show(await OfflinePlay(params(slug)));
      cleanup();
      expect(await playMeta(params(slug))).toBeTruthy();
      expect(playProps(slug)).toBeTruthy();
    }
    await expect(OfflinePlay(params("nope"))).rejects.toThrow("NEXT_NOT_FOUND");
  });
});

describe("metadata routes", () => {
  it("builds share images", async () => {
    expect(ogParams()).toHaveLength(offlineGames.length);
    for (const slug of [offlineGames[0].slug, "nope"]) expect(await OfflineOg(params(slug))).toBeTruthy();
    for (const fn of [BombOg, Top9Og, SiteOg, Icon, AppleIcon]) expect(await fn()).toBeTruthy();
  });
  it("builds robots, sitemap, manifest and llms.txt", async () => {
    expect(robots().rules).toBeTruthy();
    expect(sitemap().length).toBe(allGames.length + wordLists.length + occasions.length + 4);
    expect(manifest().name).toBeTruthy();
    const res = llms();
    const text = await res.text();
    for (const heading of ["## Games", "## Word lists", "## Games by occasion"]) expect(text).toContain(heading);
  });
});

describe("analytics beacon", () => {
  it("tracks a pageview", () => {
    render(<Analytics />);
    expect(track).toHaveBeenCalledWith("pageview");
  });
});
