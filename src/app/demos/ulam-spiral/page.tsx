"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { Pause, Play, RotateCcw, Grid3x3, Spline, Orbit, Cpu, Code2 } from "lucide-react";
import { DemoHeader } from "@/components/demos/DemoHeader";
import type { SpiralStyle } from "@/lib/ulam/spiral";
import type { TimingInfo } from "./components/UlamScene";
import type { ComputeBackend } from "@/lib/wasm/loader";

const UlamScene = dynamic(
  () => import("./components/UlamScene"),
  { ssr: false, loading: () => (
    <div className="w-full h-[560px] rounded border border-rule bg-[#05070d] flex items-center justify-center text-muted text-sm">
      Loading 3D scene…
    </div>
  )}
);

type StyleOption = {
  id: SpiralStyle;
  label: string;
  blurb: string;
  icon: React.ComponentType<{ className?: string }>;
};

const STYLES: StyleOption[] = [
  { id: "square", label: "Square", blurb: "Classic Ulam grid", icon: Grid3x3 },
  { id: "helix", label: "Helix", blurb: "Numbers wrap a cylinder", icon: Spline },
  { id: "sacks", label: "Sacks", blurb: "Archimedean spiral", icon: Orbit },
];

export default function UlamSpiralPage() {
  const [style, setStyle] = useState<SpiralStyle>("square");
  const [count, setCount] = useState(2500);
  const [speed, setSpeed] = useState(0.5);
  const [buildup, setBuildup] = useState(true);
  const [replaySignal, setReplaySignal] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const [primesShown, setPrimesShown] = useState(0);
  const [backend, setBackend] = useState<ComputeBackend>("wasm");
  const [timing, setTiming] = useState<TimingInfo | null>(null);

  const onProgress = useCallback((r: number, p: number) => {
    setRevealed(r);
    setPrimesShown(p);
  }, []);

  const onTiming = useCallback((info: TimingInfo) => {
    setTiming(info);
  }, []);

  const replay = () => {
    setBuildup(true);
    setReplaySignal((n) => n + 1);
  };

  const showAll = () => {
    setBuildup(false);
    setReplaySignal((n) => n + 1);
  };

  return (
    <div className="lab bg-paper text-ink">
      <DemoHeader
        title="3D Ulam Spiral"
        description="Watch primes arrange themselves in 3D"
      />

      <div className="mx-auto max-w-6xl px-4 py-6 grid lg:grid-cols-[340px_1fr] gap-6">
        <aside className="min-w-0 space-y-4">
          <div className="rounded border border-rule bg-wash overflow-hidden">
            <div className="grid grid-cols-3 border-b border-rule">
              {STYLES.map(({ id, label, icon: Icon }) => {
                const active = style === id;
                return (
                  <button
                    key={id}
                    aria-pressed={active}
                    type="button"
                    onClick={() => {
                      setStyle(id);
                      setReplaySignal((n) => n + 1);
                    }}
                    className={`flex flex-col items-center gap-1 px-2 py-3 text-xs transition-colors ${
                      active
                        ? "bg-tech/10 text-tech border-b-2 border-tech"
                        : "text-muted hover:text-ink hover:bg-wash"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                );
              })}
            </div>
            <div className="p-4 text-xs text-muted">
              {STYLES.find((s) => s.id === style)?.blurb}
            </div>
          </div>

          <div className="rounded border border-rule bg-wash p-4 space-y-4">
            <div>
              <div className="flex justify-between text-xs text-muted mb-1">
                <label htmlFor="ulam-count">Numbers (N)</label>
                <span className="text-ink tabular-nums">{count.toLocaleString()}</span>
              </div>
              <input
                id="ulam-count"
                type="range"
                min={100}
                max={10000}
                step={100}
                value={count}
                onChange={(e) => {
                  setCount(Number(e.target.value));
                  setReplaySignal((n) => n + 1);
                }}
                className="w-full py-2 accent-tech"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-muted mb-1">
                <label htmlFor="ulam-speed">Build speed</label>
                <span className="text-ink tabular-nums">{speed.toFixed(2)}×</span>
              </div>
              <input
                id="ulam-speed"
                type="range"
                min={0.1}
                max={2}
                step={0.05}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full py-2 accent-tech"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={replay}
                className="inline-flex items-center gap-2 rounded-md border border-rule bg-wash px-3 py-2 text-xs text-ink hover:bg-ink/15 transition-colors"
              >
                {buildup ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                Replay build
              </button>
              <button
                type="button"
                onClick={showAll}
                className="inline-flex items-center gap-2 rounded-md border border-rule bg-wash px-3 py-2 text-xs text-ink hover:bg-ink/15 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Show all
              </button>
            </div>
          </div>

          <div className="rounded border border-rule bg-wash overflow-hidden">
            <div className="grid grid-cols-2 border-b border-rule">
              {(["wasm", "js"] as const).map((b) => {
                const active = backend === b;
                const Icon = b === "wasm" ? Cpu : Code2;
                return (
                  <button
                    key={b}
                    aria-pressed={backend === b}
                    type="button"
                    onClick={() => {
                      setBackend(b);
                      setReplaySignal((n) => n + 1);
                    }}
                    className={`flex items-center justify-center gap-2 px-2 py-3 text-xs transition-colors ${
                      active
                        ? "bg-tech/10 text-tech border-b-2 border-tech"
                        : "text-muted hover:text-ink hover:bg-wash"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {b === "wasm" ? "C++ / WASM" : "JavaScript"}
                  </button>
                );
              })}
            </div>
            <div className="p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted">Active backend</span>
                <span className="text-ink tabular-nums">
                  {timing?.backend === "wasm" ? "WASM" : timing?.backend === "js" ? "JS" : "…"}
                  {backend === "wasm" && timing?.backend === "js" && (
                    <span className="text-accent ml-1">(fallback)</span>
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Sieve</span>
                <span className="text-ink tabular-nums">
                  {timing ? `${timing.sieveMs.toFixed(2)} ms` : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Spiral coords</span>
                <span className="text-ink tabular-nums">
                  {timing ? `${timing.spiralMs.toFixed(2)} ms` : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Primes ≤ N</span>
                <span className="text-tech tabular-nums">
                  {timing ? timing.primeCount.toLocaleString() : "—"}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded border border-rule bg-wash p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted">Revealed</span>
              <span className="text-ink tabular-nums">
                {revealed.toLocaleString()} / {count.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Primes shown</span>
              <span className="text-tech tabular-nums">
                {primesShown.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Prime density</span>
              <span className="text-ink tabular-nums">
                {revealed > 0
                  ? `${((primesShown / revealed) * 100).toFixed(1)}%`
                  : "—"}
              </span>
            </div>
          </div>

          <div className="rounded border border-rule bg-wash p-4 text-xs text-muted space-y-2">
            <p className="text-ink font-medium">What you&apos;re seeing</p>
            <p>
              Each integer from 1 to N is placed along the spiral. Primes pop up
              as glowing cyan markers; composites stay flat as dim tiles.
              Surprisingly, primes cluster along diagonals (square),
              concentric rings (helix), and prime-rich rays (Sacks) — visible
              footprints of prime-rich quadratic polynomials.
            </p>
          </div>
        </aside>

        <div className="min-w-0">
          <UlamScene
            style={style}
            count={count}
            buildup={buildup}
            speed={speed}
            replaySignal={replaySignal}
            backend={backend}
            onProgress={onProgress}
            onTiming={onTiming}
          />
        </div>
      </div>
    </div>
  );
}
