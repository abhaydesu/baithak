"use client";

import { sfx } from "@/lib/sfx";
import { askForTilt } from "@/lib/whoami/tilt";
import { guesser, rightIn, scoreOf, totalTurns, useWhoAmI } from "@/store/whoamiStore";
import { Holder } from "../play/Cast";
import { playerKind } from "../play/kinds";
import { ActionBar } from "../play/PromptPieces";

export function Ready() {
  const s = useWhoAmI();
  const player = guesser(s);
  if (!player) return null;
  const best = Math.max(0, ...s.players.map((p) => scoreOf(s.history, p.id)));
  const leaders = s.players.filter((p) => scoreOf(s.history, p.id) === best);

  return (
    <div className="flex min-h-[26rem] flex-col gap-4 text-center">
      <div className="flex justify-center">
        <Holder kind={playerKind(s.players, player.id)} />
      </div>
      <div className="w-full">
        <p className="font-medium text-ink-soft">Pass the phone to</p>
        <h2 className="break-words font-display text-[clamp(2rem,9vw,3rem)] font-semibold leading-tight tracking-[-0.04em]">
          {player.name}
        </h2>
        {best > 0 && (
          <p className="mt-1 text-sm text-ink/75">
            {leaders.length === 1 ? `${leaders[0].name} leads with ${best}` : `${best} is the score to beat`}
          </p>
        )}
      </div>
      <ul className="inset-well mx-auto w-full max-w-sm space-y-1.5 px-5 py-4 text-left text-sm">
        <li>Hold it sideways on your forehead, screen out.</li>
        <li>
          <strong>Got it?</strong> Nod down at the floor.
        </li>
        <li>
          <strong>No idea?</strong> Look up at the ceiling.
        </li>
        <li>Then look straight ahead again.</li>
      </ul>
      <ActionBar
        onMain={() => {
          if (!s.muted) sfx.tap();
          // Has to start inside the tap, or an iPhone won't ask.
          void askForTilt().then(s.begin);
        }}
      >
        It&apos;s on my forehead
      </ActionBar>
    </div>
  );
}

export function Review() {
  const s = useWhoAmI();
  const player = guesser(s);
  const right = rightIn(s.answers);
  const last = s.turn + 1 >= totalTurns(s);
  if (!player) return null;

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      <div className="text-center">
        <p className="font-medium text-ink-soft">Time&apos;s up, {player.name}</p>
        <h2 className="font-display text-5xl font-semibold tracking-[-0.04em]">{right} right</h2>
        <p className="mt-1 text-sm text-ink/75">Something not fair? Tap it to change it.</p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {s.answers.map((a, i) => (
          <li key={i} className="min-w-0">
            <button
              type="button"
              aria-pressed={a.right}
              onClick={() => {
                if (!s.muted) sfx.tap();
                s.toggleAnswer(i);
              }}
              className="inset-well flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left"
            >
              <span
                aria-hidden="true"
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${
                  a.right ? "bg-ink text-paper" : "bg-ink/10 text-ink/60"
                }`}
              >
                {a.right ? "✓" : "–"}
              </span>
              <span className={`min-w-0 flex-1 break-words font-semibold ${a.right ? "" : "text-ink/60"}`}>{a.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <ActionBar
        onMain={() => {
          if (!s.muted) sfx[last ? "fanfare" : "tap"]();
          s.next();
        }}
      >
        {last ? "See the scores" : "Next player"}
      </ActionBar>
    </div>
  );
}
