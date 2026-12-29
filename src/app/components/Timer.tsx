"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import { sfx } from "@/lib/sfx";
import "./tools.css";

interface TimerProps {
  initialSeconds?: number;
  presets?: number[];
  title?: string;
  headingAs?: "h2" | "h3";
  onComplete?: () => void;
}

export default function Timer({
  initialSeconds = 60,
  presets = [30, 60, 90, 120],
  title = "Round timer",
  headingAs = "h3",
  onComplete,
}: TimerProps) {
  const [length, setLength] = useState(initialSeconds);
  const [seconds, setSeconds] = useState(initialSeconds);
  const [running, setRunning] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [customMinutes, setCustomMinutes] = useState(String(Math.floor(initialSeconds / 60)));
  const [customSeconds, setCustomSeconds] = useState(String(initialSeconds % 60).padStart(2, "0"));
  const [customError, setCustomError] = useState("");
  const endAtRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setSeconds(left);
      if (left === 0) {
        window.clearInterval(id);
        setRunning(false);
        sfx.buzzer();
        onComplete?.();
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [running, onComplete]);

  function start() {
    sfx.unlock();
    const from = seconds <= 0 ? length : seconds;
    setSeconds(from);
    endAtRef.current = Date.now() + from * 1000;
    setRunning(true);
  }

  function pause() {
    setRunning(false);
  }

  function reset(next = length) {
    setRunning(false);
    setLength(next);
    setSeconds(next);
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const progress = length ? seconds / length : 0;
  const urgent = running && seconds <= 10;
  const done = seconds === 0;

  function applyCustomTime(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const minutes = Number(customMinutes);
    const extraSeconds = Number(customSeconds);
    if (
      !Number.isInteger(minutes) ||
      !Number.isInteger(extraSeconds) ||
      minutes < 0 ||
      minutes > 99 ||
      extraSeconds < 0 ||
      extraSeconds > 59 ||
      minutes * 60 + extraSeconds === 0
    ) {
      setCustomError("Enter a duration from 1 second to 99:59.");
      return;
    }

    reset(minutes * 60 + extraSeconds);
    setCustomError("");
    setCustomOpen(false);
  }

  const label = (p: number) => (p < 60 ? `${p}s` : `${p / 60}m`);
  const Heading = headingAs;

  return (
    <div className="tool tool-timer">
      <Heading className="tool-title">{title}</Heading>

      {/* An alarm clock on two feet: the ring drains, and it shakes at the end */}
      <div className="clock" data-urgent={urgent || undefined} data-done={done || undefined}>
        <svg viewBox="0 0 320 340" aria-hidden="true">
          <path d="M88 284L66 326M232 284L254 326" stroke="#1c1917" strokeWidth="16" strokeLinecap="round" />
          <g className="clock-bells">
            <path d="M160 46V22M146 18H174" stroke="#1c1917" strokeWidth="12" strokeLinecap="round" />
            <path d="M40 92A52 52 0 0 1 118 30Z" fill="#ffbf2f" stroke="#ffbf2f" strokeWidth="10" strokeLinejoin="round" />
            <path d="M280 92A52 52 0 0 0 202 30Z" fill="#ffbf2f" stroke="#ffbf2f" strokeWidth="10" strokeLinejoin="round" />
          </g>
          <circle cx="160" cy="180" r="130" fill="#fffaf0" />
          <circle cx="160" cy="180" r="112" fill="none" stroke="#ece4d4" strokeWidth="14" />
          <circle
            className="clock-left"
            cx="160"
            cy="180"
            r="112"
            fill="none"
            strokeWidth="14"
            strokeLinecap={progress > 0 ? "round" : "butt"}
            pathLength="1"
            strokeDasharray={`${progress} 1`}
            data-progress={progress}
            transform="rotate(-90 160 180)"
          />
        </svg>
        <div role="timer" aria-live={done ? "assertive" : "off"} className="clock-time">
          <span className="sr-only">
            {done ? "Time is up" : `${mm} minutes and ${ss} seconds remaining`}
          </span>
          <span aria-hidden="true" className="inline-flex items-center justify-center">
            {done ? (
              "Time!"
            ) : (
              <>
                <span>{mm}</span>
                <span className="clock-colon">:</span>
                <span>{ss}</span>
              </>
            )}
          </span>
        </div>
      </div>

      <div className="tool-row">
        {running ? (
          <button type="button" onClick={pause} className="btn-pill flex-1">
            Pause
          </button>
        ) : (
          <button type="button" onClick={start} className="btn-pill flex-1">
            {done ? "Again" : seconds < length ? "Resume" : "Start"}
          </button>
        )}
        <button type="button" onClick={() => reset()} className="btn-pill btn-pill-quiet">
          Reset
        </button>
      </div>

      <div className="tool-chips">
        {presets.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={length === p}
            onClick={() => {
              reset(p);
              setCustomOpen(false);
            }}
            className="tool-chip"
          >
            {label(p)}
          </button>
        ))}
        <button
          type="button"
          aria-expanded={customOpen}
          aria-controls="timer-custom-duration"
          onClick={() => {
            setCustomOpen((open) => !open);
            setCustomError("");
          }}
          className="tool-chip"
        >
          Custom
        </button>
      </div>

      {customOpen && (
        <form id="timer-custom-duration" onSubmit={applyCustomTime} className="tool-custom">
          <label>
            Minutes
            <input
              type="number"
              min="0"
              max="99"
              step="1"
              inputMode="numeric"
              value={customMinutes}
              onChange={(event) => setCustomMinutes(event.target.value)}
              className="tool-input"
            />
          </label>
          <label>
            Seconds
            <input
              type="number"
              min="0"
              max="59"
              step="1"
              inputMode="numeric"
              value={customSeconds}
              onChange={(event) => setCustomSeconds(event.target.value)}
              className="tool-input"
            />
          </label>
          <button type="submit" className="btn-pill btn-pill-quiet">
            Set time
          </button>
          {customError && (
            <p role="alert" className="w-full font-medium">
              {customError}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
