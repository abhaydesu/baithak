"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { artFor } from "@/lib/gameArt";
import { allGames, GAME_TYPE_LABELS, searchGames } from "@/lib/games";
import GameGlyph from "./GameGlyph";
import { SearchIcon } from "./Icons";
import { fieldFor } from "./landing/scenes";
import "./game-search.css";

const subscribeNoop = () => () => {};
function isMacPlatform() {
  if (typeof navigator === "undefined") return false;
  return /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent);
}

export function useGameSearch(pathname: string, onBeforeOpen?: () => void) {
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const open = openedAt === pathname;

  const openSearch = useCallback(() => {
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    onBeforeOpen?.();
    setOpenedAt(pathname);
  }, [onBeforeOpen, pathname]);

  const closeSearch = useCallback((options?: { restoreFocus?: boolean }) => {
    setOpenedAt(null);
    if (options?.restoreFocus !== false) {
      const opener = openerRef.current;
      openerRef.current = null;
      if (opener && opener.isConnected) {
        queueMicrotask(() => opener.focus());
      }
    } else {
      openerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) {
          closeSearch();
        } else {
          openSearch();
        }
        return;
      }
      if (open && e.key === "Escape") {
        e.preventDefault();
        closeSearch();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, openSearch, closeSearch]);

  return { open, openSearch, closeSearch };
}

export function GameSearchTrigger({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  const mac = useSyncExternalStore(subscribeNoop, isMacPlatform, () => false);
  const shortcut = mac ? "⌘K" : "Ctrl K";

  return (
    <button
      type="button"
      aria-label="Search games"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-keyshortcuts="Control+K Meta+K"
      title={`Search games (${shortcut})`}
      onClick={onOpen}
      className="nav-search"
    >
      <SearchIcon width={16} height={16} className="nav-search-icon" />
      <span aria-hidden="true" className="nav-search-label">
        Search
      </span>
      <kbd aria-hidden="true" className="nav-search-kbd">
        {mac ? (
          <>
            <span>⌘</span>
            <span>K</span>
          </>
        ) : (
          <>
            <span>Ctrl</span>
            <span>K</span>
          </>
        )}
      </kbd>
    </button>
  );
}

export function GameSearchDialog({
  onClose,
}: {
  onClose: (options?: { restoreFocus?: boolean }) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const results = searchGames(allGames, query);
  const safeIndex = results.length === 0 ? -1 : Math.min(activeIndex, results.length - 1);
  const activeOptionId = safeIndex >= 0 ? `gs-opt-${results[safeIndex].slug}` : undefined;

  useEffect(() => {
    inputRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    if (safeIndex < 0) return;
    listRef.current
      ?.querySelector<HTMLElement>('[aria-selected="true"]')
      ?.scrollIntoView?.({ block: "nearest" });
  }, [safeIndex]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      if (results.length === 0) return;
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
      return;
    }
    if (e.key === "ArrowUp") {
      if (results.length === 0) return;
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + results.length) % results.length);
      return;
    }
    if (e.key === "Enter" && safeIndex >= 0) {
      e.preventDefault();
      const chosen = results[safeIndex];
      onClose({ restoreFocus: false });
      router.push(chosen.href);
    }
  };

  return (
    <div
      className="gs-backdrop"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div role="dialog" aria-modal="true" aria-label="Search games" className="gs-panel">
        <div className="gs-head">
          <SearchIcon width={20} height={20} className="gs-icon" />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-label="Search games"
            aria-autocomplete="list"
            aria-expanded={true}
            aria-controls="game-search-list"
            aria-activedescendant={activeOptionId}
            placeholder="Find a game"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            className="gs-input"
          />
          <button
            type="button"
            aria-label="Close search"
            onClick={() => onClose()}
            className="gs-close"
          >
            Esc
          </button>
        </div>

        {results.length === 0 ? (
          <div className="gs-empty">
            <p>No games match &ldquo;{query.trim()}&rdquo;.</p>
            <div className="gs-empty-actions">
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActiveIndex(0);
                  inputRef.current?.focus();
                }}
                className="btn-pill btn-pill-quiet btn-pill-sm"
              >
                Clear search
              </button>
              <Link
                href="/games"
                onClick={() => onClose({ restoreFocus: false })}
                className="btn-pill btn-pill-sm"
              >
                Browse all games
              </Link>
            </div>
          </div>
        ) : (
          <div ref={listRef} id="game-search-list" role="listbox" aria-label="Games" className="gs-list">
            {results.map((game, i) => {
              const field = fieldFor(game.slug);
              const art = artFor(game.slug);
              return (
                <Link
                  key={game.slug}
                  id={`gs-opt-${game.slug}`}
                  href={game.href}
                  role="option"
                  aria-selected={i === safeIndex}
                  onPointerMove={() => {
                    if (activeIndex !== i) setActiveIndex(i);
                  }}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    onClose({ restoreFocus: false });
                  }}
                  className="gs-item"
                  style={{ "--field": field.color, "--on": field.on } as React.CSSProperties}
                >
                  <span aria-hidden="true" className="gs-swatch">
                    <GameGlyph kind={art.glyph} />
                  </span>
                  <span className="gs-body">
                    <span className="gs-title">{game.title}</span>
                    <span className="gs-meta">
                      {game.players} players · {game.duration} · {GAME_TYPE_LABELS[game.type]}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
