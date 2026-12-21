"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { navigation, SITE } from "@/lib/site";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // Navigating away must dismiss the menu; leaving it open over new content is
  // a classic mobile-nav trap.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Escape closes and returns focus to the trigger — the behaviour users have
  // learned from every other disclosure menu (Jakob's Law).
  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        toggleRef.current?.focus();
      }
    };

    const closeIfOutside = (event: Event) => {
      const target = event.target as Node;
      if (!panelRef.current?.contains(target) && !toggleRef.current?.contains(target)) {
        setMobileOpen(false);
      }
    };

    const desktop = window.matchMedia("(min-width: 48rem)");
    const close = () => setMobileOpen(false);
    desktop.addEventListener("change", close);

    // Locking the body prevents the page scrolling behind the open panel.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", closeIfOutside);
    document.addEventListener("focusin", closeIfOutside);
    return () => {
      desktop.removeEventListener("change", close);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", closeIfOutside);
      document.removeEventListener("focusin", closeIfOutside);
    };
  }, [mobileOpen]);

  const links = navigation.map(({ label, href }) => (
    <Link
      key={href}
      href={href}
      className="nav-link"
      aria-current={isActive(href) ? "page" : undefined}
      onClick={() => setMobileOpen(false)}
    >
      {label}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-50 bg-paper">
      <nav
        aria-label="Main"
        className="frame relative flex h-[var(--nav-height)] items-center gap-2 border-b border-rule md:gap-6"
      >
        <Link
          href="/"
          aria-label="Devansh Dubey — home"
          className="tap-target mr-auto text-accent hover:text-ink"
        >
          <svg
            viewBox="0 0 52 42"
            width="44"
            height="36"
            aria-hidden
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
          >
            <path d="M3 4H13A17 17 0 0 1 13 38H3Z M20 4H30A17 17 0 0 1 30 38H20Z" />
          </svg>
        </Link>
        <div className="hidden items-center gap-6 md:flex lg:gap-8">{links}</div>
        <a
          href={SITE.resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="nav-link gap-0.5 text-accent"
        >
          Résumé <ArrowUpRight aria-hidden size={16} />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <ThemeToggle />
        <button
          type="button"
          ref={toggleRef}
          className="tap-target -mr-2 md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {mobileOpen ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
        <div
          ref={panelRef}
          id="mobile-navigation"
          hidden={!mobileOpen}
          className="absolute inset-x-[-1.25rem] top-full max-h-[calc(100dvh-var(--nav-height))] overflow-auto border-b border-rule bg-paper px-5 py-3 shadow-sm md:hidden"
        >
          <div className="grid">{links}</div>
        </div>
      </nav>
    </header>
  );
}
