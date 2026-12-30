"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
} from "@dnd-kit/core";
import {
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { GripIcon } from "../Icons";
import { Face } from "./Cast";
import { seatKind } from "./kinds";
import { Label } from "./TeamsSetup";

/* The player list for games played one by one. Drag a row by its grip to
   change the seating order; the names stay as they were typed. */

const DEFAULT_NAME = /^Player \d+$/;

interface SetupPlayer {
  id: string;
  name: string;
}

export default function PlayersSetup({
  players,
  min,
  max,
  title = "Players",
  hint,
  sittingOutId,
  onRename,
  onRemove,
  onAdd,
  onMove,
}: {
  players: SetupPlayer[];
  min: number;
  max: number;
  title?: ReactNode;
  hint?: string;
  /** Someone in the list who isn't playing this time. */
  sittingOutId?: string | null;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
  onAdd: () => void;
  onMove: (id: string, overId: string) => void;
}) {
  const dndId = useId();
  const inputRefs = useRef<Map<string, HTMLInputElement>>(new Map());
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const nameOf = (id: unknown) => players.find((p) => p.id === id)?.name || "Player";
  const placeOf = (id: unknown) => players.findIndex((p) => p.id === id) + 1;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${nameOf(active.id)}, number ${placeOf(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${nameOf(active.id)} is over number ${placeOf(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `${nameOf(active.id)} is now number ${placeOf(over.id)}.` : `${nameOf(active.id)} went back.`,
    onDragCancel: ({ active }) => `${nameOf(active.id)} went back.`,
  };

  return (
    <section>
      <Label hint={hint ?? `${players.length} of ${max}`}>{title}</Label>
      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        accessibility={{ announcements }}
        onDragEnd={({ active, over }) => {
          if (over && over.id !== active.id) onMove(String(active.id), String(over.id));
        }}
      >
        <SortableContext items={players} strategy={rectSortingStrategy}>
          <ol className="grid gap-2 sm:grid-cols-2">
            {players.map((player, i) => (
              <PlayerRow
                key={player.id}
                player={player}
                index={i}
                isLast={i === players.length - 1}
                sittingOut={player.id === sittingOutId}
                canRemove={players.length > min}
                inputRef={(el) => {
                  if (el) inputRefs.current.set(player.id, el);
                  else inputRefs.current.delete(player.id);
                }}
                onNext={() => {
                  const next = players[i + 1];
                  if (next) inputRefs.current.get(next.id)?.focus();
                  else inputRefs.current.get(player.id)?.blur();
                }}
                onRename={onRename}
                onRemove={onRemove}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
      {players.length < max && (
        <button type="button" onClick={onAdd} className="keycap tone-white mt-3 h-11 w-full text-sm">
          + Add a player
        </button>
      )}
      <p className="mt-2 text-sm text-ink-soft">
        Someone moved seats? Drag the dots to change the order.
      </p>
    </section>
  );
}

function PlayerRow({
  player,
  index,
  isLast,
  sittingOut,
  canRemove,
  inputRef,
  onNext,
  onRename,
  onRemove,
}: {
  player: SetupPlayer;
  index: number;
  isLast: boolean;
  sittingOut: boolean;
  canRemove: boolean;
  inputRef: (el: HTMLInputElement | null) => void;
  onNext: () => void;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: player.id });
  // Default names ("Player 1", …) render as placeholders so tapping a slot on
  // iOS/iPadOS or desktop lets you type right away without pressing backspace.
  const [editing, setEditing] = useState(false);
  const isDefault = DEFAULT_NAME.test(player.name.trim());
  const displayValue = !editing && isDefault ? "" : player.name;
  const placeholder = isDefault ? player.name.trim() : `Player ${index + 1}`;
  const labelName = player.name.trim() || `Player ${index + 1}`;

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`flex items-center gap-2 ${isDragging ? "relative z-10 rounded-[1.375rem] bg-paper shadow-xl" : ""}`}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Move ${labelName}`}
        className="-mr-1 grid h-11 w-8 shrink-0 cursor-grab touch-none select-none place-items-center rounded-xl text-ink-soft active:cursor-grabbing [-webkit-touch-callout:none]"
      >
        <GripIcon width={20} height={20} />
      </button>
      <Face kind={seatKind(index)} className={sittingOut ? "opacity-30 grayscale" : ""} />
      <input
        ref={inputRef}
        aria-label={`Player ${index + 1} name`}
        value={displayValue}
        placeholder={placeholder}
        maxLength={18}
        autoComplete="off"
        autoCapitalize="words"
        enterKeyHint={isLast ? "done" : "next"}
        onChange={(e) => {
          setEditing(true);
          onRename(player.id, e.target.value);
        }}
        onBlur={() => {
          setEditing(false);
          if (player.name && !player.name.trim()) onRename(player.id, "");
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            onNext();
          }
        }}
        className="field min-w-0 flex-1 font-display font-semibold"
      />
      {canRemove && (
        <button
          type="button"
          aria-label={`Remove ${labelName}`}
          onClick={() => onRemove(player.id)}
          className="keycap tone-white h-10 w-10 shrink-0 text-lg"
        >
          ×
        </button>
      )}
    </li>
  );
}
