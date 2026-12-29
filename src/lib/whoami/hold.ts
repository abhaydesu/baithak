import { useSyncExternalStore } from "react";

/**
 * Where the screen goes: on the guesser's forehead, or on a table behind
 * them. Nobody lifts a laptop to their head.
 */
export type Hold = "forehead" | "behind";

const COMPUTER = "(hover: hover) and (pointer: fine)";

const query = () => (typeof window === "undefined" ? undefined : window.matchMedia?.(COMPUTER));

function subscribe(onChange: () => void) {
  const mq = query();
  mq?.addEventListener?.("change", onChange);
  return () => mq?.removeEventListener?.("change", onChange);
}

/** A mouse or trackpad is the main way in, so there's a keyboard too. */
export const useComputer = () => useSyncExternalStore(subscribe, () => query()?.matches ?? false, () => false);

/** What they picked, or whatever suits this device. */
export function useHold(picked: Hold | null | undefined): Hold {
  const computer = useComputer();
  return picked ?? (computer ? "behind" : "forehead");
}
