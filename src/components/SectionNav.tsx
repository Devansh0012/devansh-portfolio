"use client";

import { useEffect, useState } from "react";

type Section = { id: string; label: string };

export function SectionNav({ sections }: { sections: readonly Section[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const nodes = sections.map(({ id }) => document.getElementById(id));
    let frame = 0;
    function update() {
      frame = 0;
      const threshold = Math.max(160, Math.min(200, innerHeight * 0.25));
      let current = 0;
      nodes.forEach((node, index) => {
        if (node && node.getBoundingClientRect().top <= threshold) current = index;
      });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 1)
        current = sections.length - 1;
      setActive(current);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);

  return (
    <nav
      aria-label="Page sections"
      className="sticky top-[var(--nav-height)] z-30 min-w-0 border-b border-rule bg-paper md:top-24 md:border-0"
    >
      <label className="flex h-13 items-center justify-between gap-3 md:hidden">
        <span className="meta">
          Section {active + 1} / {sections.length}
        </span>
        <select
          aria-label="Jump to section"
          className="h-11 max-w-[58%] bg-paper text-base text-accent"
          value={sections[active].id}
          onChange={(event) => {
            window.location.hash = event.target.value;
          }}
        >
          {sections.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <ul className="hidden md:block">
        {sections.map(({ id, label }, index) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={index === active ? "location" : undefined}
              className="nav-link whitespace-nowrap focus-visible:-outline-offset-2"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
      <p className="meta mt-4 hidden md:block">
        {active + 1} / {sections.length}
      </p>
    </nav>
  );
}
