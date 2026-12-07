"use client";

import { useRouter } from "next/navigation";

import { allGames } from "@/lib/games";
import { Bubbly, useHoverState } from "./Icons";

/* On its own, not in Icons.tsx: the site header uses those icons, and
   shouldn't pull the game catalogue into every page. */

/** "Surprise me": jumps to a random game, with sparkles that jiggle on hover. */
export default function SurpriseCta({ className, label = "Surprise me" }: { className?: string; label?: string }) {
  const router = useRouter();
  const [state, hover] = useHoverState();
  return (
    <button
      type="button"
      className={className}
      onClick={() => router.push(allGames[Math.floor(Math.random() * allGames.length)].href)}
      {...hover}
    >
      <Bubbly name="sparkles" state={state} size={22} />
      {label}
    </button>
  );
}
