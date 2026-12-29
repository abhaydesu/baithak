"use client";

import { useEffect, useRef, useState } from "react";

import { sfx } from "@/lib/sfx";
import { useGameTimer } from "@/lib/useGameTimer";
import { useComputer, useHold } from "@/lib/whoami/hold";
import { nodReader, wordTurn } from "@/lib/whoami/tilt";
import { useWhoAmI } from "@/store/whoamiStore";
import { useCountIn } from "../play/CountIn";

const FLASH_MS = 650;

/**
 * The screen everyone else sees: one huge name, readable across a room. On
 * a forehead it answers to nods, and turns itself if the phone is on its side
 * but locked to portrait. Behind the guesser, a friend uses the keys.
 */
export default function Forehead() {
  const s = useWhoAmI();
  const { muted, answer, finishTurn, go, settings } = s;
  const behind = useHold(settings.hold) === "behind";
  const keys = useComputer();
  const started = s.endsAt !== null;
  const count = useCountIn(!started, muted);
  const { ms, running } = useGameTimer({ endsAt: s.endsAt, remainingMs: settings.seconds * 1000 });
  const [flash, setFlash] = useState<"right" | "pass" | null>(null);
  const [turn, setTurn] = useState<0 | 90 | -90>(0);
  const flashing = useRef(false);
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastTick = useRef(0);
  const seconds = Math.ceil(ms / 1000);

  useEffect(() => {
    if (count === 0) go();
  }, [count, go]);

  useEffect(() => {
    if (!running) return;
    if (ms === 0) {
      if (!muted) sfx.buzzer();
      finishTurn();
    } else if (seconds <= 5 && lastTick.current !== seconds) {
      lastTick.current = seconds;
      if (!muted) sfx.tick();
    }
  }, [ms, seconds, running, muted, finishTurn]);

  // One answer at a time: a nod and a tap together shouldn't use up two names.
  const settle = useRef<(right: boolean) => void>(() => {});
  useEffect(() => {
    settle.current = (right) => {
      if (flashing.current || !running || ms === 0) return;
      flashing.current = true;
      setFlash(right ? "right" : "pass");
      if (!muted) sfx[right ? "success" : "tap"]();
      navigator.vibrate?.(right ? 90 : 40);
      answer(right);
      flashTimer.current = setTimeout(() => {
        flashing.current = false;
        setFlash(null);
      }, FLASH_MS);
    };
  }, [running, ms, muted, answer]);
  useEffect(() => () => clearTimeout(flashTimer.current), []);

  useEffect(() => {
    // A laptop's hinge or a tablet on a stand isn't nodding.
    if (behind) return;
    const read = nodReader();
    const onTilt = (e: DeviceOrientationEvent) => {
      // A screen that turned by itself is already the right way up.
      const locked = window.innerHeight > window.innerWidth;
      const next = locked ? wordTurn(e) : 0;
      if (next !== null) setTurn(next);
      const nod = read(e);
      if (nod) settle.current(nod === "right");
    };
    window.addEventListener("deviceorientation", onTilt);
    return () => window.removeEventListener("deviceorientation", onTilt);
  }, [behind]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Holding it down is one answer, and Alt + ← is the browser's own Back.
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      settle.current(e.key === "ArrowRight");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Nothing behind it should scroll when friends tap.
  useEffect(() => {
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  const name = s.name ?? "";
  const words = name.split(" ");
  const longest = Math.max(...words.map((w) => w.length), 4);

  return (
    <div className="forehead" data-flash={flash ?? undefined}>
      <div className="forehead-turn" data-turned={turn !== 0 || undefined} style={{ rotate: `${turn}deg` }}>
        {count > 0 ? (
          <div className="forehead-word">
            <p key={count} className="play-count" role="status">
              {count}
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <p role="timer" className="font-display text-4xl font-semibold leading-none tabular-nums tracking-[-0.04em]">
                {seconds}
              </p>
              <button type="button" onClick={finishTurn} className="forehead-key px-4 text-sm">
                Stop turn
              </button>
            </div>
            <div className="forehead-word">
              {flash ? (
                <p className="font-display text-[clamp(3rem,26cqmin,7rem)] font-semibold tracking-[-0.04em]">
                  {flash === "right" ? "Got it!" : "Pass"}
                </p>
              ) : (
                <h2
                  className="forehead-name"
                  style={
                    {
                      "--longest": longest,
                      "--length": Math.max(name.length, 6),
                      "--lines": Math.min(words.length, 3),
                    } as React.CSSProperties
                  }
                >
                  {name}
                </h2>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => settle.current(false)} className="forehead-key">
                {keys && <span aria-hidden="true">← </span>}Pass
              </button>
              <button type="button" onClick={() => settle.current(true)} className="forehead-key">
                Got it{keys && <span aria-hidden="true"> →</span>}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
