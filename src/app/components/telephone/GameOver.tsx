"use client";

import { useTelephone } from "@/store/telephoneStore";
import { Winners } from "../play/Cast";
import { AgainButtons } from "../play/PromptPieces";
import ChainSteps from "./ChainSteps";

export default function GameOver() {
  const s = useTelephone();
  const { history } = s;
  const survived = history.filter((c) => c.survived).length;
  const all = history.length > 0 && survived === history.length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center text-center">
        <Winners kinds={all ? ["rangu"] : []} glyph="cans" />
        <h2 className="mt-3 max-w-full text-balance font-display text-4xl font-semibold tracking-[-0.04em]">
          {history.length === 0
            ? "Game over"
            : all
              ? "Nothing got lost!"
              : survived === 0
                ? "Completely lost in the post"
                : `${survived} of ${history.length} made it`}
        </h2>
        <p className="mt-2 max-w-md text-balance text-ink/75">
          {history.length === 0
            ? "No chain got all the way round."
            : all
              ? "You draw suspiciously well."
              : "Worth a screenshot before you play again."}
        </p>
      </div>

      {history.map((chain, i) => {
        const end = chain.steps.findLast((step) => step.kind === "guess");
        return (
          <details key={i} open={history.length === 1} className="inset-well group p-4">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
              <span className="inline-block shrink-0 transition-transform group-open:rotate-90">▸</span>
              <span className="min-w-0 break-words">
                <strong>{chain.phrase}</strong>
                {end && (
                  <>
                    {" "}
                    became <strong>{end.text}</strong>
                  </>
                )}
              </span>
            </summary>
            <div className="telephone-gallery mt-4">
              <ChainSteps chain={chain} players={s.players} />
            </div>
          </details>
        );
      })}

      <AgainButtons onAgain={s.rematch} onSetup={s.newSetup} />
    </div>
  );
}
