"use client";

import { useState } from "react";

const capacity = 10;
const maxBurst = 20;

export default function BurstPreview() {
  const [size, setSize] = useState(14);
  const accepted = Math.min(capacity, size);
  return (
    <div className="min-w-0">
      <h2 className="text-xl font-medium tracking-tight">One burst, ten tokens</h2>
      <div aria-hidden className="mt-6 grid h-24 grid-cols-20 items-end gap-1 md:gap-2">
        {Array.from({ length: maxBurst }, (_, i) => (
          <span
            key={i}
            className={
              i >= size
                ? "h-px bg-muted"
                : i < capacity
                  ? "h-full bg-tech"
                  : "h-full bg-accent text-center text-xs font-semibold text-paper"
            }
          >
            {i >= capacity && i < size && "×"}
          </span>
        ))}
      </div>
      <div aria-hidden className="meta mt-1 flex justify-between">
        <span>01</span>
        <span>10</span>
        <span>20</span>
      </div>
      <div className="mt-5 flex flex-wrap justify-between gap-2">
        <label htmlFor="burst">
          Burst size &nbsp;<strong>{size}</strong>
        </label>
        <output htmlFor="burst" className="meta text-tech">
          {accepted} allowed / {size - accepted} rejected
        </output>
      </div>
      <input
        id="burst"
        type="range"
        min={1}
        max={maxBurst}
        value={size}
        onChange={(event) => setSize(event.currentTarget.valueAsNumber)}
        className="h-11 w-full cursor-pointer"
        aria-describedby="burst-description"
      />
      <p id="burst-description" className="text-sm text-muted">
        Each request uses one token. The whole burst arrives before the bucket can refill.
      </p>
    </div>
  );
}
