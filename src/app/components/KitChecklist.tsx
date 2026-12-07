"use client";

import { useState } from "react";

import { CheckIcon } from "./Icons";

interface KitChecklistProps {
  items: string[];
  /** Items the site already provides, e.g. "Timer". */
  builtIn?: string[];
}

/** What to gather, as a row of things to tick off. */
export default function KitChecklist({ items, builtIn = [] }: KitChecklistProps) {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const isDone = (item: string) => builtIn.includes(item) || checked.has(item);

  function toggle(item: string) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(item)) next.delete(item);
      else next.add(item);
      return next;
    });
  }

  return (
    <div className="kit">
      <h3 className="kit-title">You need</h3>
      <ul className="kit-list">
        {items.map((item) => {
          const provided = builtIn.includes(item);
          return (
            <li key={item}>
              <button
                type="button"
                disabled={provided}
                aria-pressed={isDone(item)}
                onClick={() => toggle(item)}
                className="kit-item"
              >
                <span className="kit-tick">
                  <CheckIcon width={12} height={12} strokeWidth={3.6} />
                </span>
                {item}
                {provided && <span className="kit-in">built in</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
