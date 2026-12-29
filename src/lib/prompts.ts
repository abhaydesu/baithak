import type { Tone } from "@/lib/games";
import { shuffle } from "@/lib/words/deck";

/* Packs of prompts for the party games: Never Have I Ever, Most Likely To,
   Paranoia, Would You Rather, Guess the Movie. Each game brings its own bank; picking packs,
   adding your own lines and dealing without repeats work the same in all. */

export interface PromptPack {
  id: string;
  label: string;
  tone: Tone;
  prompts: string[];
}

export interface PromptCard {
  text: string;
  packId: string;
}

export interface PromptBank {
  packs: PromptPack[];
  /** Adults only: off until someone switches it on, and never in `packs`. */
  afterDark?: PromptPack;
  /** Tidies a line someone typed in. Return "" to leave it out. */
  clean: (line: string) => string;
}

export interface PromptSettings {
  packs: string[];
  custom: string[];
}

export const AFTER_DARK_ID = "after-dark";
export const CUSTOM_ID = "custom";
const MAX_CUSTOM = 100;

export const promptCount = (bank: PromptBank) => bank.packs.reduce((n, p) => n + p.prompts.length, 0);

export const defaultPrompts = (bank: PromptBank): PromptSettings => ({
  packs: bank.packs.map((p) => p.id),
  custom: [],
});

/** Every card in the chosen packs, without duplicates. */
export function promptPool(bank: PromptBank, { packs, custom }: PromptSettings): PromptCard[] {
  const seen = new Set<string>();
  const out: PromptCard[] = [];
  const add = (packId: string, prompts: string[]) => {
    if (!packs.includes(packId)) return;
    for (const text of prompts) {
      const key = text.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ text, packId });
    }
  };
  for (const pack of bank.afterDark ? [...bank.packs, bank.afterDark] : bank.packs) add(pack.id, pack.prompts);
  add(CUSTOM_ID, custom);
  return out;
}

/** Deals a card nobody has seen, reshuffling when the packs run out. */
export function drawPrompt(bank: PromptBank, settings: PromptSettings, played: string[]) {
  const pool = promptPool(bank, settings);
  const used = new Set(played);
  let fresh = pool.filter((c) => !used.has(c.text));
  let base = played;
  let notice: string | null = null;
  if (fresh.length === 0 && pool.length > 0) {
    const keys = new Set(pool.map((c) => c.text));
    const last = played.at(-1);
    base = played.filter((t) => !keys.has(t));
    // Not the same card twice in a row, unless it's the only one.
    fresh = pool.length > 1 ? pool.filter((c) => c.text !== last) : pool;
    notice = "You've seen every card in these packs, so they've been reshuffled.";
  }
  const card = shuffle(fresh)[0] ?? null;
  return { card, played: card ? [...base, card.text] : base, notice };
}

/** Always leaves at least one pack on. */
export function togglePack<S extends PromptSettings>(settings: S, id: string): S {
  const on = settings.packs.includes(id);
  const packs = on ? settings.packs.filter((p) => p !== id) : [...settings.packs, id];
  return packs.length === 0 ? settings : { ...settings, packs };
}

export function withCustom<S extends PromptSettings>(bank: PromptBank, settings: S, lines: string[]): S {
  // The same line twice counts once, whatever the capitals.
  const byKey = new Map<string, string>();
  for (const line of lines) {
    const text = bank.clean(line);
    const key = text.toLowerCase();
    if (text && !byKey.has(key)) byKey.set(key, text);
  }
  const custom = [...byKey.values()].slice(0, MAX_CUSTOM);
  const others = settings.packs.filter((p) => p !== CUSTOM_ID);
  // The first line switches the pack on; after that it stays as it was set.
  const on = custom.length > 0 && (settings.custom.length === 0 || settings.packs.includes(CUSTOM_ID));
  const packs = on ? [...others, CUSTOM_ID] : others.length ? others : defaultPrompts(bank).packs;
  return { ...settings, custom, packs };
}
