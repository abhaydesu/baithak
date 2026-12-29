import type { ComponentType } from "react";

import BlindGame from "@/app/components/blind/BlindGame";
import BombGame from "@/app/components/bomb/BombGame";
import CategoriesGame from "@/app/components/categories/CategoriesGame";
import CharadesGame from "@/app/components/charades/CharadesGame";
import DumbCharadesGame from "@/app/components/dumb-charades/DumbCharadesGame";
import ForbiddenGame from "@/app/components/forbidden/ForbiddenGame";
import FiveSecondGame from "@/app/components/five-second/FiveSecondGame";
import HotSeatGame from "@/app/components/hot-seat/HotSeatGame";
import ImposterGame from "@/app/components/imposter/ImposterGame";
import MafiaGame from "@/app/components/mafia/MafiaGame";
import NeverGame from "@/app/components/never/NeverGame";
import PictionaryGame from "@/app/components/pictionary/PictionaryGame";
import RankGame from "@/app/components/rank/RankGame";
import SpymasterGame from "@/app/components/spymaster/SpymasterGame";
import SpectrumGame from "@/app/components/spectrum/SpectrumGame";
import Top9Game from "@/app/components/top9/Top9Game";
import WeakestGame from "@/app/components/weakest/WeakestGame";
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
