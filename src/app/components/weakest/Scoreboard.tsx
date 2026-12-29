"use client";

import { answeringId, useWeakest } from "@/store/weakestStore";
import EndGameButton from "../EndGameButton";
import { Face } from "../play/Cast";
import { seatKind } from "../play/kinds";
import SoundIcon from "../play/SoundIcon";

export default function Scoreboard() {
  const s = useWeakest();
  const active = s.phase === "round" ? answeringId(s) : null;

  return (
    <section aria-label="Players" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="chip tone-white mr-auto">
          {s.phase === "final" ? "Final" : `Round ${s.round}`}
        </span>
        <button
          type="button"
          onClick={s.toggleMuted}
          aria-label={s.muted ? "Turn sound on" : "Mute sound"}
          className="keycap tone-white h-9 w-9 text-sm"
        >
          <SoundIcon muted={s.muted} />
        </button>
        <EndGameButton onEnd={s.endGame} />
      </div>
      {/* Faces only, so the question and every button fit on one screen */}
      <ol className="flex flex-wrap justify-center gap-1">
        {s.players.map((p, i) => {
          // The quizmaster isn't in the running, but keeps their seat and face.
          if (p.id === s.hostId) return null;
          const out = s.out.includes(p.id);
          return (
            <li
              key={p.id}
              title={p.name}
              aria-current={active === p.id ? "true" : undefined}
              className={`rounded-2xl p-1.5 ${active === p.id ? "tone-blue bg-[var(--tone)]" : ""} ${out ? "opacity-25 grayscale" : ""}`}
            >
              <Face kind={seatKind(i)} className="play-face-sm" />
              <span className="sr-only">
                {p.name}
                {out ? ", out" : ""}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
