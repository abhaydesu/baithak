"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";

import { WORDS_BY_DIFFICULTY, type Difficulty } from "@/lib/wordBank";
import { ShuffleIcon } from "./Icons";
import Buddy from "./landing/Buddy";
import "./tools.css";

const STORAGE_KEY = "vybrid_custom_words";
const categories = ["random", ...Object.keys(WORDS_BY_DIFFICULTY)];
const difficulties: Difficulty[] = ["easy", "medium", "hard"];

interface Props {
  words?: string[];
  title?: string;
  headingAs?: "h2" | "h3";
}

function getCategoryPool(category: string, difficulty: Difficulty) {
  if (category === "random") {
    return Object.values(WORDS_BY_DIFFICULTY).flatMap((b) => b[difficulty]);
  }
  return WORDS_BY_DIFFICULTY[category]?.[difficulty] ?? [];
}

export default function RandomWordGenerator({
  words,
  title = "Word deck",
  headingAs = "h3",
}: Props) {
  const [current, setCurrent] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  /** Words actually played. Browsing past a word doesn't count. */
  const [used, setUsed] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [category, setCategory] = useState("random");
  const [custom, setCustom] = useState("");
  const [customWords, setCustomWords] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // Loaded after mount so server and client markup match.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setCustomWords(JSON.parse(raw));
    } catch {}
  }, []);

  function saveCustom(next: string[]) {
    setCustomWords(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }

  const allWords = [
    ...new Set([
      ...(words ?? []),
      ...getCategoryPool(category, difficulty),
      ...customWords,
    ]),
  ];
  const pool = allWords.filter((w) => !used.includes(w));
  const isUsed = current !== null && used.includes(current);

  function roll() {
    const options = pool.filter((w) => w !== current);
    if (!options.length) return;
    setCurrent(options[Math.floor(Math.random() * options.length)]);
    setHidden(false);
  }

  function markUsed() {
    if (!current || isUsed) return;
    setUsed((u) => [current, ...u]);
  }

  function addCustom() {
    const trimmed = custom.trim();
    if (!trimmed) return;
    saveCustom(
      [trimmed, ...customWords.filter((x) => x !== trimmed)].slice(0, 50),
    );
    setCustom("");
  }

  const Heading = headingAs;

  return (
    <div className="tool tool-deck">
      <div className="flex items-baseline justify-between gap-3">
        <Heading className="tool-title">{title}</Heading>
        <span className="tool-count">{pool.length} left</span>
      </div>

      <div className="deck">
        <Buddy kind="chupa" bare className="deck-peeker" />
        <span aria-hidden="true" className="deck-back deck-back-2" />
        <span aria-hidden="true" className="deck-back" />
        <button
          type="button"
          onClick={() => (current ? setHidden((h) => !h) : roll())}
          className="deck-card"
          data-hidden={(current && hidden) || undefined}
          aria-label={!current ? "Deal a word" : hidden ? "Reveal word" : "Hide word"}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <m.span
              key={current ?? "empty"}
              initial={{ opacity: 0, y: 24, rotate: -4, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, y: -24, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 380, damping: 22 }}
              className="deck-word"
            >
              {current ?? "Deal a word to start"}
            </m.span>
          </AnimatePresence>
          {current && (
            <span className="deck-hint">{hidden ? "Tap to peek" : "Tap to hide from the room"}</span>
          )}
        </button>
      </div>

      <div className="tool-row">
        {!current ? (
          <button type="button" onClick={roll} className="btn-pill flex-1">
            <ShuffleIcon width={18} height={18} />
            Deal a word
          </button>
        ) : isUsed ? (
          <button type="button" onClick={roll} className="btn-pill flex-1">
            Done, next word
          </button>
        ) : (
          <>
            <button type="button" onClick={markUsed} className="btn-pill flex-1">
              Use this word
            </button>
            <button type="button" onClick={roll} className="btn-pill btn-pill-quiet">
              Skip
            </button>
          </>
        )}
      </div>

      <fieldset>
        <legend className="tool-label">Category</legend>
        <div className="tool-chips">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className="tool-chip capitalize"
            >
              {c}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="tool-label">Difficulty</legend>
        <div className="tool-chips">
          {difficulties.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={difficulty === d}
              onClick={() => setDifficulty(d)}
              className="tool-chip capitalize"
            >
              {d}
            </button>
          ))}
        </div>
      </fieldset>

      <details className="tool-more">
        <summary>
          Add your own words
          {customWords.length > 0 && ` (${customWords.length})`}
        </summary>
        <form
          className="tool-row"
          onSubmit={(e) => {
            e.preventDefault();
            addCustom();
          }}
        >
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="e.g. Aunt Priya's biryani"
            aria-label="Your word"
            className="tool-input min-w-0 flex-1"
          />
          <button type="submit" className="btn-pill btn-pill-quiet">
            Add
          </button>
        </form>
        {customWords.length > 0 && (
          <div className="tool-words">
            {customWords.map((w) => (
              <span key={w}>{w}</span>
            ))}
            <button type="button" onClick={() => saveCustom([])}>
              Clear all
            </button>
          </div>
        )}
      </details>

      {used.length > 0 && (
        <div>
          <p className="tool-label">Played ({used.length})</p>
          <div className="tool-words">
            {used.map((w) => (
              <span key={w} className="line-through">
                {w}
              </span>
            ))}
            <button type="button" onClick={() => setUsed([])}>
              Put them back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
