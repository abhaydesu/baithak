"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

import { useTrackGame } from "@/lib/analytics/useTrackGame";
import { useScrollToTopOnChange } from "@/lib/useScrollToTop";
import { useWakeLock } from "@/lib/useWakeLock";

export interface PersistedGameStore {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (listener: () => void) => () => void;
    rehydrate: () => unknown;
  };
}

const getServerSnapshot = () => false;

/**
 * Shared client lifecycle for every game screen: rehydrates persisted Zustand
 * state after mount, keeps the phone awake mid-game, reports game_start and
 * game_over analytics, and scrolls back to the top when the phase changes.
 */
export function useGameLifecycle(
  slug: string,
  store: PersistedGameStore,
  phase: string,
) {
  const subscribe = useCallback(
    (cb: () => void) => store.persist.onFinishHydration(cb),
    [store],
  );
  const hydrated = useSyncExternalStore(
    subscribe,
    () => store.persist.hasHydrated(),
    getServerSnapshot,
  );

  useEffect(() => {
    void store.persist.rehydrate();
  }, [store]);

  const inGame = phase !== "setup" && phase !== "gameover";
  useWakeLock(hydrated && inGame);
  useTrackGame(slug, phase, hydrated);
  useScrollToTopOnChange(phase, hydrated);

  return { hydrated, inGame };
}
