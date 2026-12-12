"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { CheckIcon } from "./Icons";

export interface MenuOption<T extends string> {
  id: T;
  label: string;
  /** A second, quieter line under the label. */
  hint?: string;
  count: number;
  /** Something to sit at the start of the row: a face, a dot, an icon. */
  mark?: ReactNode;
  /** The row's own colour when it's highlighted or picked. */
  paint?: string;
}

/**
 * A pill that opens a sheet of choices, in place of a native <select>: same
 * paper and type as the rest of the site, a count on every row, and rows that
 * light up in their own colour. Works with arrows, Enter, Esc and Tab.
 */
export default function FilterMenu<T extends string>({
  label,
  value,
  options,
  onChange,
  idle,
  icon,
}: {
  /** Accessible name, e.g. "Game type". */
  label: string;
  value: T;
  options: readonly MenuOption<T>[];
  onChange: (id: T) => void;
  /** The option that means "no filter"; the pill stays quiet on it. */
  idle: T;
  /** Shown in the pill when nothing's picked. */
  icon?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState<{ top: number; left: number; minWidth: number } | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLUListElement>(null);
  const listId = useId();

  const current = options.find((o) => o.id === value) ?? options[0];
  const picked = value !== idle;
  const usable = (i: number) => options[i].count > 0 || options[i].id === value;

  /* Sit just under the pill, kept inside the screen. Fixed, so the sideways
     scroll of the filter row on phones can't clip it. */
  const place = () => {
    const r = button.current?.getBoundingClientRect();
    if (!r) return;
    const width = sheet.current?.offsetWidth ?? r.width;
    const left = Math.min(r.left, window.innerWidth - width - 12);
    setPos({ top: r.bottom + 8, left: Math.max(12, left), minWidth: r.width });
  };

  const show = () => {
    place();
    setActive(Math.max(0, options.findIndex((o) => o.id === value)));
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };
  const choose = (i: number) => {
    if (!usable(i)) return;
    onChange(options[i].id);
    close();
  };

  /* Once the sheet is on screen its real width is known: nudge it back
     inside the edge if it needs it, then hand it the keys. */
  useLayoutEffect(() => {
    if (!open) return;
    place();
    sheet.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!sheet.current?.contains(t) && !button.current?.contains(t)) close(false);
    };
    const shut = () => close(false);
    document.addEventListener("pointerdown", away);
    window.addEventListener("resize", shut);
    window.addEventListener("scroll", place, true);
    return () => {
      document.removeEventListener("pointerdown", away);
      window.removeEventListener("resize", shut);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  const step = (from: number, dir: 1 | -1) => {
    for (let n = 1; n <= options.length; n++) {
      const i = (from + dir * n + options.length) % options.length;
      if (usable(i)) return i;
    }
    return from;
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") setActive((a) => step(a, 1));
    else if (e.key === "ArrowUp") setActive((a) => step(a, -1));
    else if (e.key === "Home") setActive(step(-1, 1));
    else if (e.key === "End") setActive(step(options.length, -1));
    else if (e.key === "Enter" || e.key === " ") choose(active);
    else if (e.key === "Escape") close();
    else if (e.key === "Tab") return close(false);
    else return;
    e.preventDefault();
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label={`${label}: ${current.label}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        data-active={picked || undefined}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            show();
          }
        }}
        className="cat-select"
        style={picked && current.paint ? ({ "--dot": current.paint } as React.CSSProperties) : undefined}
      >
        <span aria-hidden="true" className="cat-select-mark">
          {picked ? current.mark ?? <i className="cat-dot" /> : icon}
        </span>
        {current.label}
        <svg aria-hidden="true" viewBox="0 0 24 24" className="cat-caret" data-open={open || undefined}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && pos && (
        <ul
          ref={sheet}
          id={listId}
          role="listbox"
          aria-label={label}
          aria-activedescendant={`${listId}-${active}`}
          tabIndex={-1}
          onKeyDown={onKey}
          className="cat-menu"
          style={{ top: pos.top, left: pos.left, minWidth: pos.minWidth }}
        >
          {options.map((o, i) => (
            <li
              key={o.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={o.id === value}
              aria-disabled={!usable(i) || undefined}
              data-active={i === active || undefined}
              onPointerMove={() => usable(i) && setActive(i)}
              onClick={() => choose(i)}
              className="cat-option"
              style={o.paint ? ({ "--row": o.paint } as React.CSSProperties) : undefined}
            >
              <span aria-hidden="true" className="cat-option-mark">
                {o.mark}
              </span>
              <span className="cat-option-body">
                <span className="cat-option-label">{o.label}</span>
                {o.hint && <span className="cat-option-hint">{o.hint}</span>}
              </span>
              <span className="cat-count">{o.count}</span>
              <span aria-hidden="true" className="cat-option-check">
                <CheckIcon />
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
