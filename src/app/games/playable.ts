import type { ComponentType } from "react";

import BlindGame from "@/app/components/blind/BlindGame";
import BombGame from "@/app/components/bomb/BombGame";
import CategoriesGame from "@/app/components/categories/CategoriesGame";
import CharadesGame from "@/app/components/charades/CharadesGame";
import DumbCharadesGame from "@/app/components/dumb-charades/DumbCharadesGame";
import EmojiGame from "@/app/components/emoji/EmojiGame";
import ForbiddenGame from "@/app/components/forbidden/ForbiddenGame";
import FiveSecondGame from "@/app/components/five-second/FiveSecondGame";
import HiloGame from "@/app/components/hilo/HiloGame";
import HotSeatGame from "@/app/components/hot-seat/HotSeatGame";
import ImposterGame from "@/app/components/imposter/ImposterGame";
import KingsCupGame from "@/app/components/kings-cup/KingsCupGame";
import LikelyGame from "@/app/components/likely/LikelyGame";
import MafiaGame from "@/app/components/mafia/MafiaGame";
import NeverGame from "@/app/components/never/NeverGame";
import OddQuestionGame from "@/app/components/odd-question/OddQuestionGame";
import ParanoiaGame from "@/app/components/paranoia/ParanoiaGame";
import PictionaryGame from "@/app/components/pictionary/PictionaryGame";
import PsychiatristGame from "@/app/components/psychiatrist/PsychiatristGame";
import RankGame from "@/app/components/rank/RankGame";
import RatherGame from "@/app/components/rather/RatherGame";
import SpymasterGame from "@/app/components/spymaster/SpymasterGame";
import SpectrumGame from "@/app/components/spectrum/SpectrumGame";
import TelephoneGame from "@/app/components/telephone/TelephoneGame";
import Top9Game from "@/app/components/top9/Top9Game";
import WeakestGame from "@/app/components/weakest/WeakestGame";
import WhoAmIGame from "@/app/components/whoami/WhoAmIGame";
import {
  isPlayable,
  playableMeta,
  playProps,
  type PlayableGameMeta,
  type PlayableSlug,
} from "./playMeta";

export interface PlayableGame extends PlayableGameMeta {
  Game: ComponentType;
}

const GAME_COMPONENTS: Record<PlayableSlug, ComponentType> = {
  pictionary: PictionaryGame,
  "top-9": Top9Game,
  charades: CharadesGame,
  "dumb-charades": DumbCharadesGame,
  imposter: ImposterGame,
  "mafia-werewolf": MafiaGame,
  "pass-the-bomb": BombGame,
  "hot-seat": HotSeatGame,
  "categories-quickfire": CategoriesGame,
  "five-second-challenge": FiveSecondGame,
  "rank-your-friends": RankGame,
  "weakest-link": WeakestGame,
  spectrum: SpectrumGame,
  "forbidden-words": ForbiddenGame,
  "blind-ranking": BlindGame,
  spymaster: SpymasterGame,
  "never-have-i-ever": NeverGame,
  "most-likely-to": LikelyGame,
  paranoia: ParanoiaGame,
  "higher-or-lower": HiloGame,
  "would-you-rather": RatherGame,
  "guess-the-movie-by-emoji": EmojiGame,
  "who-am-i": WhoAmIGame,
  "drawing-telephone": TelephoneGame,
  "kings-cup": KingsCupGame,
  "odd-question-out": OddQuestionGame,
  psychiatrist: PsychiatristGame,
};

/**
 * Games with a full play mode. Each one follows the same structure: a details
 * page (what you need + how to play + "Play now"), and the game on /play.
 */
export const playableGames: Record<string, PlayableGame> = Object.fromEntries(
  (Object.keys(GAME_COMPONENTS) as PlayableSlug[]).map((slug) => [
    slug,
    { ...playableMeta[slug], Game: GAME_COMPONENTS[slug] },
  ]),
);

export { isPlayable, playProps };
