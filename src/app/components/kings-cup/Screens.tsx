"use client";

import { useState } from "react";
import { m } from "framer-motion";

import { CATEGORY_IDEAS, RHYME_STARTERS, RULE_IDEAS, ruleFor } from "@/lib/kingsCup/rules";
import { sfx } from "@/lib/sfx";
import { drawer, isFinalCard, upNext, useKingsCup } from "@/store/kingsCupStore";
import { Face } from "../play/Cast";
import { playerKind } from "../play/kinds";
import PlayingCard from "../play/PlayingCard";
import { ActionBar, PlayerGrid } from "../play/PromptPieces";

function useSound() {
  const muted = useKingsCup((s) => s.muted);
  return (name: "tap" | "ding" | "success" | "boom" | "fanfare") => {
    if (!muted) sfx[name]();
  };
}

/** Four crowns showing how close the table is to the 4th King. */
function KingMeter({ count }: { count: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center gap-1.5"
      aria-label={`${count} of 4 Kings drawn`}
    >
      {[0, 1, 2, 3].map((i) => {
        const filled = i < count;
        return (
          <span
            key={i}
            aria-hidden="true"
            className={`inline-flex h-7 w-7 items-center justify-center rounded-full border-2 font-display text-xs font-semibold transition-transform sm:h-8 sm:w-8 sm:text-sm ${
              filled
                ? i === 3
                  ? "scale-110 border-[#f5b82e] bg-[#1c1917] text-[#f5b82e]"
                  : "border-[#1c1917] bg-[#f5b82e] text-[#1c1917]"
                : "border-ink/25 bg-[var(--key)] text-ink/45"
            }`}
          >
            K
          </span>
        );
      })}
    </div>
  );
}

/** Active Question Master, Mates, and House Rules visible during the game. */
function ActiveStatus({ compact = false }: { compact?: boolean }) {
  const s = useKingsCup();
  const qm = s.players.find((p) => p.id === s.questionMasterId);
  const nameOf = (id: string) => s.players.find((p) => p.id === id)?.name ?? "Someone";

  if (!qm && s.rules.length === 0 && s.mates.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {(qm || s.mates.length > 0) && (
        <div className="flex flex-wrap justify-center gap-1.5">
          {qm && (
            <span className="chip tone-yellow gap-1.5 py-1 text-xs">
              <strong>Q Master:</strong> {qm.name}
            </span>
          )}
          {s.mates.map((m) => (
            <span key={`${m.aId}-${m.bId}`} className="chip tone-white gap-1 py-1 text-xs">
              {nameOf(m.aId)} + {nameOf(m.bId)}
            </span>
          ))}
        </div>
      )}
      {s.rules.length > 0 && (
        <details className="inset-well group px-3.5 py-2" open={!compact}>
          <summary className="flex min-h-9 cursor-pointer list-none items-center gap-2 text-sm font-bold [&::-webkit-details-marker]:hidden">
            <span className="inline-block transition-transform group-open:rotate-90">▸</span>
            Active rules ({s.rules.length})
          </summary>
          <ul className="mt-2 flex flex-col gap-1.5 text-sm">
            {s.rules.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-2">
                <span className="min-w-0 break-words">• {r.text}</span>
                <button
                  type="button"
                  onClick={() => s.removeRule(r.id)}
                  aria-label={`Remove rule: ${r.text}`}
                  className="shrink-0 rounded-full px-2 py-1 text-xs font-bold text-ink/60 hover:text-ink"
                >
                  Clear
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

export function DrawScreen() {
  const s = useKingsCup();
  const play = useSound();
  const active = drawer(s);

  const draw = () => {
    s.drawCard();
    const after = useKingsCup.getState();
    if (after.current?.rank === 13 && after.kings.length >= 4) {
      play("boom");
    } else if (after.current?.rank === 13 || after.current?.rank === 11 || after.current?.rank === 12) {
      play("success");
    } else {
      play("ding");
    }
  };

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        {active ? (
          <div className="flex min-w-0 items-center gap-3">
            <Face kind={playerKind(s.players, active.id)} />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink-soft">Up next</p>
              <h2 className="truncate font-display text-3xl font-semibold leading-tight tracking-[-0.04em]">
                {active.name}
              </h2>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-sm font-semibold text-ink-soft">Card {s.drawnCount + 1} of 52</p>
            <h2 className="font-display text-3xl font-semibold leading-tight tracking-[-0.04em]">
              Draw a card
            </h2>
          </div>
        )}
        <KingMeter count={s.kings.length} />
      </div>

      <ActiveStatus compact />

      <div className="my-auto flex flex-col items-center justify-center py-3">
        <button
          type="button"
          onClick={draw}
          aria-label="Draw a card from the deck"
          className="group relative flex h-[clamp(11.5rem,30svh,15.5rem)] w-[clamp(8rem,21svh,10.8rem)] flex-col items-center justify-center gap-2 rounded-[1.4rem] border-[3px] border-[#1c1917] bg-[#1c1917] text-[#faf8f4] shadow-[0_6px_0_0_rgba(28,25,23,0.28)] ring-1 ring-white/15 transition-transform active:translate-y-1 active:scale-[0.98]"
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/25 bg-[#f5b82e] font-display text-2xl font-semibold text-[#1c1917]">
            K
          </span>
          <span className="font-display text-lg font-semibold tracking-[-0.03em]">Tap to draw</span>
          <span className="text-xs text-[#faf8f4]/75">{s.pile.length} cards left</span>
        </button>
      </div>

      <ActionBar onMain={draw}>
        {active ? `${active.name}, draw a card` : "Draw a card"}
      </ActionBar>
    </div>
  );
}

export function CardScreen() {
  const s = useKingsCup();
  const play = useSound();
  const [ruleDraft, setRuleDraft] = useState("");
  const active = drawer(s);
  const nextPlayer = upNext(s);
  const card = s.current;
  const done = isFinalCard(s);

  if (!card) return null;

  const rule = ruleFor(card.rank);
  const copy = rule[s.settings.stake];
  const isKing = card.rank === 13;
  const isFourthKing = isKing && s.kings.length >= 4;
  const isJack = card.rank === 11;
  const isMate = card.rank === 8;
  const isRhyme = card.rank === 9;
  const isCategory = card.rank === 10;

  const starterWord = RHYME_STARTERS[s.ideaIndex % RHYME_STARTERS.length];
  const categoryIdea = CATEGORY_IDEAS[s.ideaIndex % CATEGORY_IDEAS.length];
  const suggestedRules = [
    RULE_IDEAS[s.ideaIndex % RULE_IDEAS.length],
    RULE_IDEAS[(s.ideaIndex + 5) % RULE_IDEAS.length],
    RULE_IDEAS[(s.ideaIndex + 11) % RULE_IDEAS.length],
  ];
  const currentMate = active ? s.mates.find((m) => m.aId === active.id)?.bId : undefined;

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        {active ? (
          <div className="flex min-w-0 items-center gap-2.5">
            <Face kind={playerKind(s.players, active.id)} className="play-face-sm" />
            <span className="truncate font-bold">{active.name} drew</span>
          </div>
        ) : (
          <span className="text-sm font-semibold text-ink-soft">Card {s.drawnCount} of 52</span>
        )}
        <KingMeter count={s.kings.length} />
      </div>

      <div className="flex flex-col items-center gap-3 text-center">
        <m.div
          key={s.drawnCount}
          initial={{ rotateY: 90, scale: 0.92 }}
          animate={{ rotateY: 0, scale: 1 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <PlayingCard card={card} className="w-[clamp(5.8rem,17svh,8.5rem)]" />
        </m.div>

        <div className="inset-well w-full px-4 py-3.5 text-center">
          <p className="text-sm font-semibold text-ink-soft">
            {isFourthKing
              ? "4th King — the King's Cup!"
              : isKing
                ? `King ${s.kings.length} of 4`
                : `${rule.label} · ${copy.summary}`}
          </p>
          <h2 className="mt-1 font-display text-[clamp(1.75rem,7.5vw,2.5rem)] font-semibold leading-tight tracking-[-0.04em]">
            {isFourthKing
              ? active
                ? `${active.name} gets the King's Cup!`
                : "Drink the King's Cup!"
              : copy.title}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ink/80">
            {isFourthKing
              ? s.settings.stake === "sips"
                ? "That's the fourth King. Finish whatever made it into the centre cup!"
                : "That's the fourth King. Time to perform every dare piled into the King's Cup!"
              : copy.detail}
          </p>
        </div>
      </div>

      {/* Inline helpers for interactive cards */}
      {(isRhyme || isCategory) && (
        <div className="inset-well flex items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-ink-soft">
              {isRhyme ? "Starter word idea" : "Category idea"}
            </p>
            <p className="truncate font-display text-xl font-semibold tracking-[-0.03em]">
              {isRhyme ? starterWord : categoryIdea}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              play("tap");
              s.nextIdea();
            }}
            className="keycap tone-white h-10 shrink-0 px-3.5 text-sm"
          >
            Swap idea
          </button>
        </div>
      )}

      {isMate && s.settings.withNames && active && (
        <div className="flex flex-col gap-2">
          <p className="text-center text-sm font-semibold text-ink-soft">
            {s.matePickedForTurn
              ? `Mate locked in! Tap someone else to change.`
              : `Pick ${active.name}'s mate`}
          </p>
          <PlayerGrid
            players={s.players}
            skipId={active.id}
            picked={currentMate ? [currentMate] : []}
            onPick={(id) => {
              play("ding");
              s.pickMate(id);
            }}
          />
        </div>
      )}

      {isJack && !s.ruleAddedForTurn && (
        <div className="inset-well flex flex-col gap-2.5 p-3.5">
          <p className="text-sm font-semibold text-ink-soft">Pin your rule for the rest of the game</p>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!ruleDraft.trim()) return;
              play("ding");
              s.addRule(ruleDraft);
              setRuleDraft("");
            }}
          >
            <input
              type="text"
              value={ruleDraft}
              onChange={(e) => setRuleDraft(e.target.value)}
              maxLength={120}
              placeholder="e.g. No saying 'bhai'"
              aria-label="Write a house rule"
              className="field min-w-0 flex-1"
            />
            <button
              type="submit"
              disabled={!ruleDraft.trim()}
              className="keycap tone-game h-12 shrink-0 px-4 text-sm"
            >
              Pin
            </button>
          </form>
          <div className="flex flex-wrap gap-1.5">
            {suggestedRules.map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => {
                  play("ding");
                  s.addRule(idea);
                }}
                className="keycap tone-white h-9 px-3 text-xs"
              >
                + {idea}
              </button>
            ))}
          </div>
        </div>
      )}

      <ActiveStatus compact={!isJack} />

      <ActionBar
        onMain={() => {
          play(done ? "fanfare" : "tap");
          s.nextTurn();
        }}
      >
        <span className="truncate">
          {done
            ? "Finish game"
            : nextPlayer
              ? `Next — ${nextPlayer.name}`
              : "Next card"}
        </span>
      </ActionBar>
    </div>
  );
}
