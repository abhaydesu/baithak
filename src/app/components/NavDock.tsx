"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { GameSearchDialog, GameSearchTrigger, useGameSearch } from "./GameSearch";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import { Bubbly, useHoverState, type BubblyName } from "./landing/Icons";

/**
 * Pages get a current state; the in-page sections on home don't. Each link
 * has its own colour and an icon, the same pair as in the footer.
 */
const links: { href: string; label: string; page: boolean; icon: BubblyName; color: string }[] = [
  { href: "/games", label: "Games", page: true, icon: "play", color: "#1fb57a" },
  { href: "/words", label: "Word lists", page: true, icon: "file", color: "#4f5bd9" },
  { href: "/#how", label: "How it works", page: false, icon: "compass", color: "#6c5ce7" },
  { href: "/tools", label: "Tools", page: true, icon: "bell", color: "#f5a623" },
  { href: "/#faq", label: "FAQ", page: false, icon: "message", color: "#e86a96" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * The desktop links, with one highlight that slides to whichever link is
 * hovered or focused, then back to the current page (or fades away).
 */
function Links({
  current,
  onSelect,
}: {
  current: (href: string) => boolean;
  onSelect: (e: React.MouseEvent, href: string) => void;
}) {
  const [over, setOver] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const target = links.find((l) => l.href === over) ?? links.find((l) => l.page && current(l.href));
  const href = target?.href;
  const color = target?.color;

  useEffect(() => {
    const nav = navRef.current;
    const glow = glowRef.current;
    if (!nav || !glow) return;
    const place = () => {
      const el = href && nav.querySelector<HTMLElement>(`a[href="${href}"]`);
      if (!el || !color) {
        glow.dataset.on = "false";
        return;
      }
      // Coming from nothing, appear in place; otherwise slide across
      if (glow.dataset.on !== "true") {
        glow.style.transition = "none";
        glow.style.translate = `${el.offsetLeft}px 0`;
        glow.style.width = `${el.offsetWidth}px`;
        void glow.offsetWidth;
        glow.style.transition = "";
      }
      glow.style.translate = `${el.offsetLeft}px 0`;
      glow.style.width = `${el.offsetWidth}px`;
      glow.style.setProperty("--seat", color);
      glow.dataset.on = "true";
    };
    place();
    // Link widths change when the display font arrives
    const ro = new ResizeObserver(place);
    ro.observe(nav);
    return () => ro.disconnect();
  }, [href, color]);

  return (
    <nav ref={navRef} aria-label="Main" className="nav-links" onPointerLeave={() => setOver(null)}>
      <span ref={glowRef} aria-hidden="true" data-on="false" className="nav-glow" />
      {links.map(({ href, label, page }) => (
        <Link
          key={href}
          href={href}
          aria-current={page && current(href) ? "page" : undefined}
          onClick={page ? (e) => onSelect(e, href) : undefined}
          onPointerEnter={(e) => e.pointerType === "mouse" && setOver(href)}
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOver(href)}
          onBlur={() => setOver(null)}
          className="nav-link"
        >
          {label}
        </Link>
      ))}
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
  link: (typeof links)[number];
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

          <Links current={current} onSelect={select} />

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
            {links.map((link, i) => (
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
