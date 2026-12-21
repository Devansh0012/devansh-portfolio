"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";

export default function ThemeToggle() {
  useEffect(() => {
    const preference = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      let saved = null;
      try {
        saved = localStorage.getItem("theme");
      } catch {
        /* Storage may be disabled. */
      }
      document.documentElement.classList.toggle(
        "dark",
        saved === "dark" || (!saved && preference.matches),
      );
    };
    preference.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    return () => {
      preference.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      /* Keep the in-page choice. */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="tap-target hover:text-accent"
      title="Switch color theme"
    >
      <Moon aria-hidden size={19} className="dark:hidden" />
      <Sun aria-hidden size={20} className="hidden dark:block" />
      <span className="sr-only">
        <span className="dark:hidden">Switch to dark mode</span>
        <span className="hidden dark:inline">Switch to light mode</span>
      </span>
    </button>
  );
}
