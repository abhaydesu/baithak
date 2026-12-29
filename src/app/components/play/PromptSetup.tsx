"use client";

import { useMemo, useState } from "react";

import {
  AFTER_DARK_ID,
  CUSTOM_ID,
  promptPool,
  type PromptBank,
  type PromptSettings,
} from "@/lib/prompts";
import { Label } from "./TeamsSetup";

/* Choosing what comes up in the prompt games: packs, the adults-only
   switch, lines of your own, and how many cards are left. */

export default function PromptSetup({
  bank,
  settings,
  played,
  afterDarkHint,
  own,
  noun,
  onToggle,
  onCustom,
  onReset,
}: {
  bank: PromptBank;
  settings: PromptSettings;
  played: string[];
  /** Needed when the bank has an After dark pack. */
  afterDarkHint?: string;
  /** The box for writing your own; leave out if a game can't take them. */
  own?: { hint: string; placeholder: string };
  /** What one is called, in the plural: "statements", "questions". */
  noun: string;
  onToggle: (id: string) => void;
  onCustom?: (lines: string[]) => void;
  onReset: () => void;
}) {
  const { packs, custom } = settings;
  const fresh = useMemo(() => {
    const used = new Set(played);
    return promptPool(bank, { packs, custom }).filter((c) => !used.has(c.text)).length;
  }, [bank, packs, custom, played]);

  return (
    <>
      <section>
        <Label hint="Pick as many as you like">Packs</Label>
        <div className="flex flex-wrap gap-2">
          {bank.packs.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={packs.includes(p.id)}
              onClick={() => onToggle(p.id)}
              className={`keycap tone-${p.tone} h-10 px-3.5 text-sm`}
            >
              {p.label} ({p.prompts.length})
            </button>
          ))}
          {custom.length > 0 && (
            <button
              type="button"
              aria-pressed={packs.includes(CUSTOM_ID)}
              onClick={() => onToggle(CUSTOM_ID)}
              className="keycap tone-white h-10 px-3.5 text-sm"
            >
              Your own ({custom.length})
            </button>
          )}
        </div>

        {bank.afterDark && (
          <label className="inset-well mt-4 flex cursor-pointer items-center gap-3 p-3">
            <input
              type="checkbox"
              checked={packs.includes(AFTER_DARK_ID)}
              onChange={() => onToggle(AFTER_DARK_ID)}
              className="peer sr-only"
            />
            <span className="switch" />
            <span>
              <span className="block font-bold">
                {bank.afterDark.label}{" "}
                <span className="font-normal text-ink/65">· {bank.afterDark.prompts.length}</span>
              </span>
              <span className="block text-sm text-ink/65">{afterDarkHint}</span>
            </span>
          </label>
        )}
      </section>

      <div>
        {own && onCustom && <OwnLines custom={custom} own={own} noun={noun} onCustom={onCustom} />}
        <p className="mt-4 text-sm text-ink/65">
          <strong className="text-ink">{fresh}</strong> fresh {noun} ready
          {played.length > 0 && (
            <>
              {" · "}
              {played.length} already seen{" "}
              <button type="button" onClick={onReset} className="font-bold text-ink underline underline-offset-2">
                reset
              </button>
            </>
          )}
        </p>
      </div>
    </>
  );
}

function OwnLines({
  custom,
  own,
  noun,
  onCustom,
}: {
  custom: string[];
  own: { hint: string; placeholder: string };
  noun: string;
  onCustom: (lines: string[]) => void;
}) {
  // Raw text locally, so typing newlines and spaces feels natural.
  const [text, setText] = useState(custom.join("\n"));

  return (
    <details className="inset-well group p-4">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-bold [&::-webkit-details-marker]:hidden">
        <span className="inline-block transition-transform group-open:rotate-90">▸</span> Write your own
        {custom.length > 0 && ` (${custom.length})`}
      </summary>
      <p className="mt-2 text-sm text-ink/65">{own.hint}</p>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onCustom(e.target.value.split("\n"));
        }}
        rows={4}
        maxLength={4000}
        placeholder={own.placeholder}
        aria-label={`Your own ${noun}, one per line`}
        className="field mt-3 resize-y"
      />
    </details>
  );
}
