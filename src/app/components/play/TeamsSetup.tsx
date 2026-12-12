"use client";

import { useState, type ReactNode } from "react";

import type { Tone } from "@/lib/games";
import { Face } from "./Cast";
import { toneKind } from "./kinds";

/* Setup pieces shared by the team games: section labels, a row of
   one-of-many keycaps, and the team list with optional player order. */

export function Label({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="mb-3.5 flex items-baseline justify-between gap-2">
      <h3 className="play-label">{children}</h3>
      {hint && <span className="text-sm text-ink-soft">{hint}</span>}
    </div>
  );
}

export function Choices<T extends string | number | boolean | null>({
  options,
  value,
  onChange,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button
          key={o.label}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className="keycap tone-white h-10 text-sm"
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

interface SetupTeam {
  id: string;
  name: string;
  tone: Tone;
  players: string[];
}

export function TeamsSetup({
  teams,
  max,
  playersPlaceholder,
  playersLabel,
  onRename,
  onPlayers,
  onRemove,
  onAdd,
}: {
  teams: SetupTeam[];
  max: number;
  playersPlaceholder: string;
  playersLabel: string;
  onRename: (id: string, name: string) => void;
  onPlayers: (id: string, players: string[]) => void;
  onRemove: (id: string) => void;
  onAdd: () => void;
}) {
  return (
    <section>
      <Label hint={`${teams.length} of ${max}`}>Teams</Label>
      <ul className="flex flex-col gap-3">
        {teams.map((team, i) => (
          <li key={team.id} className={`brick brick-flat tone-${team.tone} p-3`}>
            <div className="flex items-center gap-2">
              <Face kind={toneKind(team.tone)} />
              <input
                aria-label={`Team ${i + 1} name`}
                value={team.name}
                maxLength={20}
                onChange={(e) => onRename(team.id, e.target.value)}
                className="field min-w-0 flex-1 font-display font-semibold"
              />
              {teams.length > 2 && (
                <button
                  type="button"
                  aria-label={`Remove ${team.name}`}
                  onClick={() => onRemove(team.id)}
                  className="keycap tone-white h-10 w-10 shrink-0 text-lg"
                >
                  ×
                </button>
              )}
            </div>
            <PlayersInput
              players={team.players}
              placeholder={playersPlaceholder}
              label={playersLabel}
              onChange={(players) => onPlayers(team.id, players)}
            />
          </li>
        ))}
      </ul>
      {teams.length < max && (
        <button type="button" onClick={onAdd} className="keycap tone-white mt-3 h-11 w-full text-sm">
          + Add a team
        </button>
      )}
    </section>
  );
}

function PlayersInput({
  players,
  placeholder,
  label,
  onChange,
}: {
  players: string[];
  placeholder: string;
  label: string;
  onChange: (players: string[]) => void;
}) {
  // Keep the raw text locally so typing commas and spaces feels natural.
  const [text, setText] = useState(players.join(", "));
  return (
    <input
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split(",").map((p) => p.trim()).filter(Boolean));
      }}
      placeholder={placeholder}
      aria-label={label}
      className="field mt-2 min-h-10 text-sm"
    />
  );
}
