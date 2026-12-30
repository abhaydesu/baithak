import { act, cleanup, render } from "@testing-library/react";
import type { ComponentType } from "react";

import { monkey } from "@/test/monkey";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import BlindGame from "./blind/BlindGame";
import BombGame from "./bomb/BombGame";
import CategoriesGame from "./categories/CategoriesGame";
import CharadesGame from "./charades/CharadesGame";
import DumbCharadesGame from "./dumb-charades/DumbCharadesGame";
import FiveSecondGame from "./five-second/FiveSecondGame";
import ForbiddenGame from "./forbidden/ForbiddenGame";
import HotSeatGame from "./hot-seat/HotSeatGame";
import ImposterGame from "./imposter/ImposterGame";
import MafiaGame from "./mafia/MafiaGame";
import EmojiGame from "./emoji/EmojiGame";
import HiloGame from "./hilo/HiloGame";
import LikelyGame from "./likely/LikelyGame";
import NeverGame from "./never/NeverGame";
import PictionaryGame from "./pictionary/PictionaryGame";
import RankGame from "./rank/RankGame";
import SpectrumGame from "./spectrum/SpectrumGame";
import SpymasterGame from "./spymaster/SpymasterGame";
import Top9Game from "./top9/Top9Game";
import WeakestGame from "./weakest/WeakestGame";
import { useBlind } from "@/store/blindStore";
import { useBomb } from "@/store/bombStore";
import { useCategories } from "@/store/categoriesStore";
import { useCharades } from "@/store/charadesStore";
import { useDumbCharades } from "@/store/dumbCharadesStore";
import { useFiveSecond } from "@/store/fiveSecondStore";
import { useForbidden } from "@/store/forbiddenStore";
import { useHotSeat } from "@/store/hotSeatStore";
import { useImposter } from "@/store/imposterStore";
import { useMafia } from "@/store/mafiaStore";
import { useHilo } from "@/store/hiloStore";
import { useLikely } from "@/store/likelyStore";
import { useNever } from "@/store/neverStore";
import { useParanoia } from "@/store/paranoiaStore";
import ParanoiaGame from "./paranoia/ParanoiaGame";
import PsychiatristGame from "./psychiatrist/PsychiatristGame";
import RatherGame from "./rather/RatherGame";
import TelephoneGame from "./telephone/TelephoneGame";
import WhoAmIGame from "./whoami/WhoAmIGame";
import KingsCupGame from "./kings-cup/KingsCupGame";
import OddQuestionGame from "./odd-question/OddQuestionGame";
import { useKingsCup } from "@/store/kingsCupStore";
import { useOddQuestion } from "@/store/oddQuestionStore";
import { usePsychiatrist } from "@/store/psychiatristStore";
import { useTelephone } from "@/store/telephoneStore";
import { useWhoAmI } from "@/store/whoamiStore";
import { useEmoji } from "@/store/emojiStore";
import { useRather } from "@/store/ratherStore";
import { usePictionary } from "@/store/pictionaryStore";
import { useRank } from "@/store/rankStore";
import { useSpectrum } from "@/store/spectrumStore";
import { useSpymaster } from "@/store/spymasterStore";
import { useTop9 } from "@/store/top9Store";
import { useWeakest } from "@/store/weakestStore";

vi.mock("@/lib/analytics/client", () => ({ track: () => {} }));

vi.mock("@/lib/sfx", () => ({
  sfx: new Proxy({}, { get: () => () => {} }),
}));

const games: [string, ComponentType, { getState: () => Record<string, unknown>; setState: (s: never, r?: boolean) => void; persist: { rehydrate: () => unknown } }][] = [
  ["bomb", BombGame, useBomb as never],
  ["categories", CategoriesGame, useCategories as never],
  ["charades", CharadesGame, useCharades as never],
  ["dumb charades", DumbCharadesGame, useDumbCharades as never],
  ["five second", FiveSecondGame, useFiveSecond as never],
  ["hot seat", HotSeatGame, useHotSeat as never],
  ["imposter", ImposterGame, useImposter as never],
  ["mafia", MafiaGame, useMafia as never],
  ["pictionary", PictionaryGame, usePictionary as never],
  ["rank", RankGame, useRank as never],
  ["top9", Top9Game, useTop9 as never],
  ["weakest", WeakestGame, useWeakest as never],
  ["spectrum", SpectrumGame, useSpectrum as never],
  ["forbidden", ForbiddenGame, useForbidden as never],
  ["blind ranking", BlindGame, useBlind as never],
  ["spymaster", SpymasterGame, useSpymaster as never],
  ["never have i ever", NeverGame, useNever as never],
  ["most likely to", LikelyGame, useLikely as never],
  ["paranoia", ParanoiaGame, useParanoia as never],
  ["higher or lower", HiloGame, useHilo as never],
  ["would you rather", RatherGame, useRather as never],
  ["emoji movies", EmojiGame, useEmoji as never],
  ["who am i", WhoAmIGame, useWhoAmI as never],
  ["drawing telephone", TelephoneGame, useTelephone as never],
  ["kings cup", KingsCupGame, useKingsCup as never],
  ["odd question out", OddQuestionGame, useOddQuestion as never],
  ["psychiatrist", PsychiatristGame, usePsychiatrist as never],
];

describe.each(games)("%s UI", (_name, Game, store) => {
  const initial = store.getState();
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    localStorage.clear();
    store.setState(initial as never, true);
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("renders setup", async () => {
    render(<Game />);
    await act(async () => { await store.persist.rehydrate(); });
    expect(document.body.textContent).toBeTruthy();
  });

  it.each([1, 2, 3, 4, 5])("survives random taps (seed %i)", async (seed) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Game />);
    await act(async () => { await store.persist.rehydrate(); });
    const seen = monkey(600, seed);
    expect(seen.size).toBeGreaterThan(1);
    expect(document.body.textContent).toBeTruthy();
  });
});
