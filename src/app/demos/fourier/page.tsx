"use client";

import { useCallback, useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Pencil, Type, FileImage, Image as ImageIcon, Cpu, Code2 } from "lucide-react";
import { DemoHeader } from "@/components/demos/DemoHeader";
import DrawPad from "./components/DrawPad";
import TextInput from "./components/TextInput";
import SvgUpload from "./components/SvgUpload";
import ImageUpload from "./components/ImageUpload";
import FourierCanvas from "./components/FourierCanvas";
import CoefficientPanel from "./components/CoefficientPanel";
import MathSummary from "./components/MathSummary";
import { computeDFT, type FourierCoefficient } from "@/lib/fourier/dft";
import { wasmComputeDFT } from "@/lib/wasm/fourier";
import type { ComputeBackend } from "@/lib/wasm/loader";
import {
  normalizeForCanvas,
  pointsToComplex,
  resamplePath,
  type Point,
} from "@/lib/fourier/pathSampling";

type DftTiming = {
  backend: ComputeBackend;
  ms: number;
  coefficients: number;
};

type Tab = "draw" | "text" | "svg" | "image";

const CANVAS_W = 720;
const CANVAS_H = 480;
const SAMPLE_COUNT = 400;

const TABS: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "draw", label: "Draw", icon: Pencil },
  { id: "text", label: "Text", icon: Type },
  { id: "svg", label: "SVG", icon: FileImage },
  { id: "image", label: "Image", icon: ImageIcon },
];

export default function FourierVisualizer() {
  const [tab, setTab] = useState<Tab>("draw");
  const [normalizedPath, setNormalizedPath] = useState<Point[]>([]);
  const [numEpicycles, setNumEpicycles] = useState(60);
  const [speed, setSpeed] = useState(0.25);
  const [playing, setPlaying] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const [tickInfo, setTickInfo] = useState({ t: 0, activeIndex: 0 });
  const [completed, setCompleted] = useState(false);
  const [backend, setBackend] = useState<ComputeBackend>("wasm");
  const [coefficients, setCoefficients] = useState<FourierCoefficient[]>([]);
  const [timing, setTiming] = useState<DftTiming | null>(null);

  useEffect(() => {
    if (normalizedPath.length < 4) {
      setCoefficients([]);
      setTiming(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const samples = pointsToComplex(normalizedPath);
      let coeffs: FourierCoefficient[];
      let actual: ComputeBackend = backend;
      let ms = 0;
      if (backend === "wasm") {
        try {
          const t0 = performance.now();
          coeffs = await wasmComputeDFT(samples);
          ms = performance.now() - t0;
        } catch (err) {
          console.warn("[fourier] WASM failed, falling back to JS:", err);
          actual = "js";
          const t0 = performance.now();
          coeffs = computeDFT(samples);
          ms = performance.now() - t0;
        }
      } else {
        const t0 = performance.now();
        coeffs = computeDFT(samples);
        ms = performance.now() - t0;
      }
      if (cancelled) return;
      setCoefficients(coeffs);
      setTiming({ backend: actual, ms, coefficients: coeffs.length });
    })();
    return () => {
      cancelled = true;
    };
  }, [normalizedPath, backend]);

  const handleCommit = (rawPoints: Point[]) => {
    if (rawPoints.length < 4) return;
    const resampled = resamplePath(rawPoints, SAMPLE_COUNT);
    const normalized = normalizeForCanvas(resampled, CANVAS_W, CANVAS_H, 110);
    setNormalizedPath(normalized);
    setResetSignal((n) => n + 1);
    setCompleted(false);
  };

  const reset = () => {
    setResetSignal((n) => n + 1);
    setCompleted(false);
    setPlaying(true);
  };

  const handleComplete = useCallback(() => setCompleted(true), []);

  return (
    <div className="lab bg-paper text-ink">
      <DemoHeader
        title="Fourier Series Visualizer"
        description="Decompose any shape into rotating epicycles"
      />

      <div className="mx-auto max-w-6xl px-4 py-6 grid lg:grid-cols-[360px_1fr] gap-6">
        <aside className="min-w-0 space-y-4">
          <div className="rounded border border-rule bg-wash overflow-hidden">
            <div className="grid grid-cols-4 border-b border-rule">
              {TABS.map(({ id, label, icon: Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    aria-pressed={active}
                    type="button"
                    onClick={() => setTab(id)}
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
            <div className="p-4">
              {tab === "draw" && <DrawPad onCommit={handleCommit} />}
              {tab === "text" && <TextInput onCommit={handleCommit} />}
              {tab === "svg" && <SvgUpload onCommit={handleCommit} />}
              {tab === "image" && <ImageUpload onCommit={handleCommit} />}
            </div>
          </div>

          <div className="rounded border border-rule bg-wash p-4 space-y-4">
            <div>
              <div className="flex justify-between text-xs text-muted mb-1">
                <label htmlFor="fourier-epicycles">Epicycles</label>
                <span className="text-ink tabular-nums">{numEpicycles}</span>
              </div>
              <input
                id="fourier-epicycles"
                type="range"
                min={1}
                max={Math.max(1, coefficients.length || 200)}
                value={numEpicycles}
                onChange={(e) => setNumEpicycles(Number(e.target.value))}
                className="w-full py-2 accent-tech"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-muted mb-1">
                <label htmlFor="fourier-speed">Speed</label>
                <span className="text-ink tabular-nums">
                  {speed.toFixed(2)}×
                </span>
              </div>
              <input
                id="fourier-speed"
                type="range"
                min={0.05}
                max={1.5}
                step={0.05}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full py-2 accent-tech"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-2 rounded-md border border-rule bg-wash px-3 py-2 text-xs text-ink hover:bg-ink/15 transition-colors"
              >
                {playing ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                {playing ? "Pause" : "Play"}
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-2 rounded-md border border-rule bg-wash px-3 py-2 text-xs text-ink hover:bg-ink/15 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {completed ? "Replay" : "Reset trace"}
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
                    onClick={() => setBackend(b)}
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
                <span className="text-muted">DFT time</span>
                <span className="text-ink tabular-nums">
                  {timing ? `${timing.ms.toFixed(2)} ms` : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Coefficients</span>
                <span className="text-tech tabular-nums">
                  {timing ? timing.coefficients.toLocaleString() : "—"}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded border border-rule bg-wash p-4 text-xs text-muted space-y-2">
            <p className="text-ink font-medium">How it works</p>
            <p>
              The shape is sampled into {SAMPLE_COUNT} complex points and run
              through a Discrete Fourier Transform. Each coefficient becomes a
              rotating circle with its own radius (amplitude), frequency, and
              starting angle (phase). Adding them head-to-tail traces the
              original curve.
            </p>
          </div>
        </aside>

        <div className="min-w-0 space-y-4">
          <div className="rounded border border-rule bg-[#0a0a0a] p-4 flex items-center justify-center">
            <FourierCanvas
              coefficients={coefficients}
              ghostPath={normalizedPath}
              numEpicycles={Math.min(numEpicycles, coefficients.length || 1)}
              speed={speed}
              playing={playing}
              resetSignal={resetSignal}
              centerX={CANVAS_W / 2}
              centerY={CANVAS_H / 2}
              width={CANVAS_W}
              height={CANVAS_H}
              onTick={setTickInfo}
              onComplete={handleComplete}
            />
          </div>
          <CoefficientPanel
            coefficients={coefficients}
            numEpicycles={Math.min(numEpicycles, coefficients.length || 1)}
            activeIndex={tickInfo.activeIndex}
            t={tickInfo.t}
          />
          {completed && (
            <MathSummary
              coefficients={coefficients}
              numEpicycles={Math.min(numEpicycles, coefficients.length || 1)}
              sampleCount={SAMPLE_COUNT}
            />
          )}
        </div>
      </div>
    </div>
  );
}
