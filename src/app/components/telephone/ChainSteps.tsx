import type { Chain } from "@/store/telephoneStore";
import type { Player } from "@/lib/players";
import { Face } from "../play/Cast";
import { playerKind } from "../play/kinds";
import SketchView from "../play/SketchView";

/** One chain from the first words to the last guess. */
export default function ChainSteps({ chain, players }: { chain: Chain; players: Player[] }) {
  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? "Someone";
  const rows = [{ playerId: chain.starterId, kind: "start" as const, text: chain.phrase }, ...chain.steps];

  return (
    <ol className="flex flex-col gap-3">
      {rows.map((row, i) => (
        <li key={i} className="telephone-step">
          <p className="mb-1.5 flex items-center gap-2 text-sm">
            <Face kind={playerKind(players, row.playerId)} className="play-face-sm" />
            <span className="min-w-0 truncate">
              <strong>{nameOf(row.playerId)}</strong>{" "}
              {row.kind === "start" ? "started with" : row.kind === "draw" ? "drew" : "guessed"}
            </span>
          </p>
          {row.kind === "draw" ? (
            <SketchView sketch={row.sketch} label={`What ${nameOf(row.playerId)} drew`} />
          ) : (
            <p
              className={`inset-well break-words px-5 py-4 text-center font-display ${row.text.length > 45 ? "text-lg" : "text-2xl"} text-balance font-semibold leading-tight tracking-[-0.04em]`}
            >
              {row.text}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
