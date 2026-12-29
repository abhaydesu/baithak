"use client";

import { useState } from "react";

import type { ListItem } from "@/lib/wordLists";
import { ShuffleIcon } from "./Icons";

interface WordPickerProps {
  /** Each group is a pack: its name, and what's in it. */
  packs: { title: string; items: ListItem[] }[];
  /** "word", "movie", "question"… */
  noun: string;
  detailLabel?: string;
}

/**
 * Picks one thing at random from the list on the page, without repeats until
 * the pack runs out. Any hint or answer stays hidden until asked for.
 */
export default function WordPicker({ packs, noun, detailLabel }: WordPickerProps) {
  const [pack, setPack] = useState(-1);
  const [current, setCurrent] = useState<ListItem | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const [open, setOpen] = useState(false);

  function pick(from = pack) {
    const all = from < 0 ? packs.flatMap((p) => p.items) : packs[from].items;
    const fresh = all.filter((i) => !seen.includes(i.text));
    // Everything has come up: start again, but not with the same one twice running
    const others = all.filter((i) => i.text !== current?.text);
    const pool = fresh.length ? fresh : others.length ? others : all;
    const next = pool[Math.floor(Math.random() * pool.length)];
    setCurrent(next);
    setSeen(fresh.length ? [...seen, next.text] : [next.text]);
    setOpen(false);
  }

  return (
    <div className="picker">
      <div aria-live="polite" className="picker-card">
        <p className="picker-word">{current?.text ?? `Need a ${noun}?`}</p>
        {current?.detail && detailLabel && (
          open ? (
            <p className="picker-detail">
              {detailLabel}: {current.detail}
            </p>
          ) : (
            <button type="button" className="picker-show" onClick={() => setOpen(true)}>
              Show {detailLabel.toLowerCase()}
            </button>
          )
        )}
      </div>
      <div className="picker-row">
        <button type="button" onClick={() => pick()} className="btn-pill">
          <ShuffleIcon width={18} height={18} />
          {current ? `Another ${noun}` : `Pick a ${noun}`}
        </button>
        {packs.length > 1 && (
          <span className="picker-select-wrap">
            <select
              aria-label="Choose a pack"
              value={pack}
              onChange={(e) => {
                const next = Number(e.target.value);
                setPack(next);
                pick(next);
              }}
              className="picker-select"
            >
              <option value={-1}>All packs</option>
              {packs.map((p, i) => (
                <option key={p.title} value={i}>
                  {p.title}
                </option>
              ))}
            </select>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="picker-caret">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        )}
      </div>
    </div>
  );
}
