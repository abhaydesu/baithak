"use client";

import { useId, type ReactNode } from "react";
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
                sittingOut={player.id === sittingOutId}
                canRemove={players.length > min}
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
  sittingOut,
  canRemove,
  onRename,
  onRemove,
}: {
  player: SetupPlayer;
  index: number;
  sittingOut: boolean;
  canRemove: boolean;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: player.id });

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
        aria-label={`Move ${player.name || `player ${index + 1}`}`}
        className="-mr-1 grid h-11 w-8 shrink-0 cursor-grab touch-none select-none place-items-center rounded-xl text-ink-soft active:cursor-grabbing [-webkit-touch-callout:none]"
      >
        <GripIcon width={20} height={20} />
      </button>
      <Face kind={seatKind(index)} className={sittingOut ? "opacity-30 grayscale" : ""} />
      <input
        aria-label={`Player ${index + 1} name`}
        value={player.name}
        maxLength={18}
        onChange={(e) => onRename(player.id, e.target.value)}
        onFocus={(e) => e.target.select()}
        className="field min-w-0 flex-1 font-display font-semibold"
      />
      {canRemove && (
        <button
          type="button"
          aria-label={`Remove ${player.name}`}
          onClick={() => onRemove(player.id)}
          className="keycap tone-white h-10 w-10 shrink-0 text-lg"
        >
          ×
        </button>
      )}
    </li>
  );
}
