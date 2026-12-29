"use client";

import { shortNames } from "@/lib/joinNames";
import { taken, useHilo } from "@/store/hiloStore";
import { Face, Winners } from "../play/Cast";
import { playerKind } from "../play/kinds";
import { AgainButtons } from "../play/PromptPieces";
import { amountOf } from "./stake";

export default function GameOver() {
  const s = useHilo();
  const { stake } = s.settings;
  const table = s.players
    .map((p) => ({ ...p, total: taken(s.busts, p.id) }))
    .sort((a, b) => a.total - b.total);
  const fewest = table[0]?.total ?? 0;
  const top = table.filter((p) => p.total === fewest);
  const tie = top.length === table.length;
  const played = s.busts.length > 0 && !tie;
  const names = shortNames(top.map((p) => p.name));
  const runner = s.players.find((p) => p.id === s.best?.playerId);
  const biggest = s.busts.reduce((a, b) => (b.amount > a.amount ? b : a), { playerId: "", amount: 0 });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center text-center">
        <Winners kinds={played ? top.map((p) => playerKind(s.players, p.id)) : []} glyph="hilo" />
        <h2 className="mt-3 max-w-full text-balance break-words font-display text-4xl font-semibold tracking-[-0.04em]">
          {s.busts.length === 0 ? "Game over" : tie ? "It's a tie!" : `${names} ${top.length === 1 ? "wins!" : "win!"}`}
        </h2>
        {s.busts.length > 0 && (
          <p className="mt-2 max-w-md text-balance text-ink/75">
            {fewest === 0 ? "Not a single wrong guess." : `Only ${amountOf(fewest, stake)}, the fewest of anyone.`}
          </p>
        )}
      </div>

      <ol className="flex flex-col gap-2">
        {table.map((p) => (
          <li
            key={p.id}
            className={`brick brick-flat ${played && p.total === fewest ? "tone-yellow" : "tone-white"} flex items-center gap-3 px-4 py-2.5`}
          >
            <Face kind={playerKind(s.players, p.id)} className="play-face-sm" />
            <span className="min-w-0 flex-1 truncate font-bold">{p.name}</span>
            <span className="shrink-0 font-display text-xl font-semibold tabular-nums">{p.total}</span>
          </li>
        ))}
      </ol>

      {(runner || biggest.amount > 1) && (
        <ul className="grid gap-2 sm:grid-cols-2">
          {runner && s.best && (
            <li className="inset-well px-4 py-3">
              <p className="text-sm text-ink/65">Best run</p>
              <p className="font-bold">
                {runner.name}, {s.best.streak} right in a row
              </p>
            </li>
          )}
          {biggest.amount > 1 && (
            <li className="inset-well px-4 py-3">
              <p className="text-sm text-ink/65">Biggest crash</p>
              <p className="font-bold">
                {s.players.find((p) => p.id === biggest.playerId)?.name}, {amountOf(biggest.amount, stake)} at once
              </p>
            </li>
          )}
        </ul>
      )}

      <AgainButtons onAgain={s.rematch} onSetup={s.newSetup} />
    </div>
  );
}
