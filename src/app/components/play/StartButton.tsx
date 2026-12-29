"use client";

import { sfx } from "@/lib/sfx";

/** Starts a game. The tap also lets later, timer-driven sounds play. */
export default function StartButton({ onStart }: { onStart: () => void }) {
  return (
    <button
      type="button"
      onClick={() => {
        sfx.unlock();
        onStart();
      }}
      className="btn tone-game play-go min-h-14 w-full text-lg"
    >
      Start game
    </button>
  );
}
