"use client";

import { useState } from "react";
import { Type } from "lucide-react";
import { textToPath } from "@/lib/fourier/textPath";
import type { Point } from "@/lib/fourier/pathSampling";

type Props = {
  onCommit: (points: Point[]) => void;
};

const FONTS = [
  "Arial, sans-serif",
  "Georgia, serif",
  "Courier New, monospace",
  "Times New Roman, serif",
  "Impact, sans-serif",
];

export default function TextInput({ onCommit }: Props) {
  const [text, setText] = useState("DD");
  const [font, setFont] = useState(FONTS[0]);
  const [error, setError] = useState<string | null>(null);

  const generate = () => {
    setError(null);
    try {
      const points = textToPath(text || "DD", {
        fontSize: 220,
        fontFamily: font,
        fontWeight: "bold",
      });
      if (points.length < 8) {
        setError("Couldn't trace this text — try fewer characters or a bolder font.");
        return;
      }
      onCommit(points);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate path");
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <label htmlFor="fourier-text" className="text-xs text-muted mb-1 block">Text</label>
        <input
          type="text" id="fourier-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={6}
          className="w-full rounded-md border border-rule bg-paper px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-tech/50 focus:outline-tech"
          placeholder="Enter up to 6 characters"
        />
        <p className="mt-1 text-[11px] text-muted">
          Short, bold characters work best. Multi-letter words trace the outermost outline.
        </p>
      </div>
      <div>
        <label htmlFor="fourier-font" className="text-xs text-muted mb-1 block">Font</label>
        <select id="fourier-font"
          value={font}
          onChange={(e) => setFont(e.target.value)}
          className="w-full rounded-md border border-rule bg-paper px-3 py-2 text-sm text-ink focus:border-tech/50 focus:outline-tech"
        >
          {FONTS.map((f) => (
            <option key={f} value={f}>
              {f.split(",")[0]}
            </option>
          ))}
        </select>
      </div>
      <button
        type="button"
        onClick={generate}
        className="inline-flex items-center gap-2 rounded-md border border-tech/30 bg-tech/10 px-3 py-2 text-xs font-medium text-tech hover:bg-tech/20 transition-colors"
      >
        <Type className="h-3.5 w-3.5" />
        Generate from text
      </button>
      {error && <p className="text-xs text-negative">{error}</p>}
    </div>
  );
}
