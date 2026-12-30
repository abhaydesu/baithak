"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { GameSearchDialog, GameSearchTrigger, useGameSearch } from "./GameSearch";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import { Bubbly, useHoverState, type BubblyName } from "./landing/Icons";

interface NavLinkItem {
  href: string;
  label: string;
  hint: string;
  page: boolean;
  icon: BubblyName;
  color: string;
}

interface NavGroupItem {
  id: string;
  label: string;
  color: string;
  items: readonly NavLinkItem[];
}

type NavEntry = ({ kind: "link" } & NavLinkItem) | ({ kind: "group" } & NavGroupItem);

/**
 * Top-level nav: Games stays direct; similar pages group into Tools (Word
 * lists, Timer & word deck) and About (How it works, FAQ) so the floating
 * bar stays calm and centred. Each link keeps its colour and bubbly icon.
 */
const NAV: readonly NavEntry[] = [
  {
    kind: "link",
    href: "/games",
    label: "Games",
    hint: "All one-phone party games",
    page: true,
    icon: "play",
    color: "#1fb57a",
  },
  {
    kind: "group",
    id: "tools",
    label: "Tools",
    color: "#f5a623",
    items: [
      {
        href: "/words",
        label: "Word lists",
        hint: "Words, movies & random pickers",
        page: true,
        icon: "file",
        color: "#4f5bd9",
      },
      {
        href: "/tools",
        label: "Timer & word deck",
        hint: "Countdown buzzer & custom words",
        page: true,
        icon: "bell",
        color: "#f5a623",
      },
    ],
  },
  {
    kind: "group",
    id: "about",
    label: "About",
    color: "#6c5ce7",
    items: [
      {
        href: "/#how",
        label: "How it works",
        hint: "One phone, passed round the room",
        page: false,
        icon: "compass",
        color: "#6c5ce7",
      },
      {
        href: "/#faq",
        label: "FAQ",
        hint: "Common questions, answered",
        page: false,
        icon: "message",
        color: "#e86a96",
      },
    ],
  },
];

const mobileLinks: readonly NavLinkItem[] = NAV.flatMap((entry) =>
  entry.kind === "link" ? [entry] : entry.items,
);

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function PopoverRow({
  item,
  current,
  open,
  onClick,
}: {
  item: NavLinkItem;
  current: boolean;
  open: boolean;
  onClick: (e: React.MouseEvent) => void;
}) {
  const [state, hover] = useHoverState();
  return (
    <Link
      href={item.href}
      aria-current={current ? "page" : undefined}
      tabIndex={open ? undefined : -1}
      onClick={onClick}
      className="nav-menu-item"
      style={{ "--seat": item.color } as React.CSSProperties}
      {...hover}
    >
      <span aria-hidden="true" className="nav-menu-icon">
        <Bubbly name={item.icon} state={state} size={20} style={{ color: item.color }} />
      </span>
      <span className="nav-menu-text">
        <span className="nav-menu-label">{item.label}</span>
        <span className="nav-menu-hint">{item.hint}</span>
      </span>
    </Link>
  );
}

/**
 * The desktop nav, with one highlight that slides to whichever item is
 * hovered, open, or focused, then back to the current page (or fades away).
 */
function Links({
  pathname,
  current,
  onSelect,
}: {
  pathname: string;
  current: (href: string) => boolean;
  onSelect: (e: React.MouseEvent, href: string) => void;
}) {
  const [over, setOver] = useState<string | null>(null);
  const [hoverGroup, setHoverGroup] = useState<string | null>(null);
  const [pinned, setPinned] = useState<{ id: string; at: string } | null>(null);
  const pinnedGroup = pinned && pinned.at === pathname ? pinned.id : null;
  const openGroup = pinnedGroup ?? hoverGroup;

  const navRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);

  const closeGroups = useCallback(() => {
    setPinned(null);
    setHoverGroup(null);
  }, []);

  useEffect(() => {
    if (!openGroup) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const trigger = navRef.current?.querySelector<HTMLButtonElement>(`button[data-nav-key="${openGroup}"]`);
      closeGroups();
      setOver(null);
      if (navRef.current?.contains(document.activeElement)) trigger?.focus();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) {
        closeGroups();
        setOver(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openGroup, closeGroups]);

  // Active key & tint for the sliding pill highlight
  const activeKey =
    over ??
    openGroup ??
    (() => {
      for (const entry of NAV) {
        if (entry.kind === "link" && entry.page && current(entry.href)) return entry.href;
        if (entry.kind === "group" && entry.items.some((i) => i.page && current(i.href))) return entry.id;
      }
      return null;
    })();

  const activeColor = (() => {
    if (!activeKey) return undefined;
    for (const entry of NAV) {
      if (entry.kind === "link" && entry.href === activeKey) return entry.color;
      if (entry.kind === "group" && entry.id === activeKey) {
        return entry.items.find((i) => i.page && current(i.href))?.color ?? entry.color;
      }
    }
    return undefined;
  })();

  useEffect(() => {
    const nav = navRef.current;
    const glow = glowRef.current;
    if (!nav || !glow) return;
    const place = () => {
      const el = activeKey && nav.querySelector<HTMLElement>(`[data-nav-key="${activeKey}"]`);
      if (!el || !activeColor) {
        glow.dataset.on = "false";
        return;
      }
      // Offset relative to nav so nested group triggers line up accurately
      const left = el.getBoundingClientRect().left - nav.getBoundingClientRect().left;
      // Coming from nothing, appear in place; otherwise slide across
      if (glow.dataset.on !== "true") {
        glow.style.transition = "none";
        glow.style.translate = `${left}px 0`;
        glow.style.width = `${el.offsetWidth}px`;
        void glow.offsetWidth;
        glow.style.transition = "";
      }
      glow.style.translate = `${left}px 0`;
      glow.style.width = `${el.offsetWidth}px`;
      glow.style.setProperty("--seat", activeColor);
      glow.dataset.on = "true";
    };
    place();
    // Link widths change when the display font arrives
    const ro = new ResizeObserver(place);
    ro.observe(nav);
    return () => ro.disconnect();
  }, [activeKey, activeColor]);

  return (
    <nav
      ref={navRef}
      aria-label="Main"
      className="nav-links"
      onPointerLeave={() => {
        setOver(null);
        setHoverGroup(null);
      }}
    >
      <span ref={glowRef} aria-hidden="true" data-on="false" className="nav-glow" />
      {NAV.map((entry) => {
        if (entry.kind === "link") {
          return (
            <Link
              key={entry.href}
              href={entry.href}
              data-nav-key={entry.href}
              aria-current={entry.page && current(entry.href) ? "page" : undefined}
              onClick={entry.page ? (e) => onSelect(e, entry.href) : undefined}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                setOver(entry.href);
                setHoverGroup(null);
              }}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOver(entry.href)}
              onBlur={() => setOver(null)}
              className="nav-link"
            >
              {entry.label}
            </Link>
          );
        }

        const isOpen = openGroup === entry.id;
        const groupActive = entry.items.some((i) => i.page && current(i.href));
        const menuId = `nav-menu-${entry.id}`;

        return (
          <div
            key={entry.id}
            className="nav-group"
            onPointerEnter={(e) => {
              if (e.pointerType !== "mouse") return;
              setOver(entry.id);
              setHoverGroup(entry.id);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== "mouse") return;
              setHoverGroup((cur) => (cur === entry.id ? null : cur));
            }}
          >
            <button
              type="button"
              data-nav-key={entry.id}
              data-active={groupActive || undefined}
              aria-expanded={isOpen}
              aria-haspopup="true"
              aria-controls={menuId}
              onClick={() => {
                if (pinnedGroup === entry.id) {
                  closeGroups();
                } else {
                  setPinned({ id: entry.id, at: pathname });
                }
              }}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOver(entry.id)}
              onBlur={() => setOver(null)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setPinned({ id: entry.id, at: pathname });
                  queueMicrotask(() => {
                    navRef.current?.querySelector<HTMLElement>(`#${menuId} a`)?.focus();
                  });
                }
              }}
              className="nav-link nav-trigger"
            >
              {entry.label}
              <svg aria-hidden="true" viewBox="0 0 24 24" className="nav-caret" data-open={isOpen || undefined}>
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <div id={menuId} data-open={isOpen ? "true" : "false"} aria-hidden={!isOpen || undefined} className="nav-popover">
              {entry.items.map((item) => (
                <PopoverRow
                  key={item.href}
                  item={item}
                  open={isOpen}
                  current={item.page && current(item.href)}
                  onClick={(e) => {
                    closeGroups();
                    setOver(null);
                    if (item.page) onSelect(e, item.href);
                  }}
                />
              ))}
            </div>
          </div>
        );
      })}
    </nav>
  );
}

/** One row of the mobile menu: a bubbly icon in its seat colour, then the label. */
function MenuRow({
  link,
  index,
  current,
  onClick,
}: {
  link: NavLinkItem;
  index: number;
  current: boolean;
  onClick: (e: React.MouseEvent) => void;
}) {
  const [state, hover] = useHoverState();
  return (
    <Link
      href={link.href}
      aria-current={current ? "page" : undefined}
      onClick={onClick}
      className="nav-row"
      style={{ "--seat": link.color, "--i": index } as React.CSSProperties}
      {...hover}
    >
      <Bubbly name={link.icon} state={state} size={26} style={{ color: link.color }} />
      {link.label}
    </Link>
  );
}

function PlayLink() {
  const [state, hover] = useHoverState();
  return (
    <Link href="/games" className="btn-pill btn-pill-sm" {...hover}>
      <Bubbly name="play" state={state} size={18} shine={false} />
      Play
    </Link>
  );
}

/**
 * The site header. At the top of a page it's part of the page: no
 * background, in line with the content. Once you scroll, it draws in to a
 * floating pill. On phones the links move into a menu under the bar.
 */
export default function NavDock() {
  const pathname = usePathname();
  const [pending, setPending] = useState<{ href: string; from: string } | null>(null);
  const current = (href: string) =>
    pending && pending.from === pathname ? pending.href === href : isActive(pathname, href);
  const select = (e: React.MouseEvent, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    setPending(pathname === href ? null : { href, from: pathname });
  };

  const [scrolled, setScrolled] = useState(false);
  const [menuOpenedAt, setMenuOpenedAt] = useState<string | null>(null);
  const menuOpen = menuOpenedAt === pathname;
  const headerRef = useRef<HTMLElement>(null);
  const closeMenu = useCallback(() => setMenuOpenedAt(null), []);
  const search = useGameSearch(pathname, closeMenu);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpenedAt(null);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setMenuOpenedAt(null);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!pending) return;
    const delay = pending.from !== pathname ? 0 : 1500;
    const id = window.setTimeout(() => setPending(null), delay);
    return () => window.clearTimeout(id);
  }, [pathname, pending]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        ref={headerRef}
        data-raised={scrolled || menuOpen}
        className="nav-header"
      >
        <div className="nav-bar">
          <Logo size="sm" className="nav-brand" />

          <Links pathname={pathname} current={current} onSelect={select} />

          <div className="nav-actions">
            <GameSearchTrigger open={search.open} onOpen={search.openSearch} />
            <ThemeToggle />
            <PlayLink />
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-menu"
              onClick={() => {
                if (search.open) search.closeSearch({ restoreFocus: false });
                setMenuOpenedAt((cur) => (cur === pathname ? null : pathname));
              }}
              className="icon-btn nav-burger md:hidden"
            >
              <span aria-hidden="true" />
              <span aria-hidden="true" />
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav id="mobile-nav-menu" aria-label="Mobile" className="nav-drawer md:hidden">
            {mobileLinks.map((link, i) => (
              <MenuRow
                key={link.href}
                link={link}
                index={i}
                current={link.page && current(link.href)}
                onClick={(e) => {
                  setMenuOpenedAt(null);
                  if (link.page) select(e, link.href);
                }}
              />
            ))}
          </nav>
        )}
      </header>
      {search.open && <GameSearchDialog onClose={search.closeSearch} />}
    </>
  );
}
