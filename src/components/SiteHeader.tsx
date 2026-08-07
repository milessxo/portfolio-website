"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PixelThemeSwitch } from "./PixelThemeSwitch";
import { useScrollProgress, type ChapterName } from "./ScrollProgressProvider";

const links: Array<{ label: string; chapter: ChapterName }> = [
  { label: "Home", chapter: "home" },
  { label: "About", chapter: "about" },
  { label: "Work", chapter: "projects" },
  { label: "Contact", chapter: "contact" },
];

export function SiteHeader({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const { snapshot } = useScrollProgress();

  useEffect(() => {
    if (!open) return;
    const firstLink = navRef.current?.querySelector<HTMLElement>("a");
    requestAnimationFrame(() => firstLink?.focus());

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        requestAnimationFrame(() => menuButtonRef.current?.focus());
      }
    };
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node) && !menuButtonRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <header className={`site-header ${compact ? "site-header--compact" : ""}`}>
      <Link className="monogram" href="/#home" aria-label="Aw Sheng You, home" onClick={closeMenu}>
        ASY<span>Design + development</span>
      </Link>
      <nav
        ref={navRef}
        id="site-nav"
        className={open ? "nav-open" : ""}
        aria-label="Main navigation"
      >
        {links.map(({ label, chapter }) => (
          <Link
            key={label}
            className={snapshot.activeChapter === chapter ? "nav-active" : ""}
            onClick={closeMenu}
            href={`/#${chapter === "projects" ? "projects" : chapter}`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="header-controls">
        <PixelThemeSwitch />
        <button
          ref={menuButtonRef}
          className="menu-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((current) => !current)}
        >
          <span>{open ? "Close" : "Menu"}</span>
          <span aria-hidden="true" className="menu-toggle__icon">{open ? "×" : "＋"}</span>
        </button>
      </div>
    </header>
  );
}
