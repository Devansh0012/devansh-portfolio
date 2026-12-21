"use client";

import { useState, useEffect, useRef, useReducer } from "react";
import { Send, RotateCcw, Settings } from "lucide-react";
import { DemoHeader } from "@/components/demos/DemoHeader";

import { initialState, simulate, type Algorithm, type SimulatedRequest } from "./simulation";

export default function RateLimiterSimulator() {
  const [
    { algorithm, capacity: maxTokens, tokens, requests, requestCount, queued, generation },
    dispatch,
  ] = useReducer(simulate, initialState);
  const [refillRate, setRefillRate] = useState(2);
  const pending = useRef(new Set<number>());

  useEffect(() => {
    const interval =
      algorithm === "fixed-window" ? 5000 : algorithm === "leaky-bucket" ? 1000 / refillRate : 100;
    const timer = window.setInterval(() => dispatch({ type: "tick", rate: refillRate }), interval);
    return () => window.clearInterval(timer);
  }, [algorithm, refillRate, generation]);

  useEffect(() => {
    const timers = pending.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, [generation]);

  const sendRequest = () => dispatch({ type: "request", timestamp: Date.now() });
  const sendBurst = () => {
    for (let i = 0; i < 5; i++) {
      const timer = window.setTimeout(() => {
        pending.current.delete(timer);
        sendRequest();
      }, i * 100);
      pending.current.add(timer);
    }
  };

  const getStatusColor = (status: SimulatedRequest["status"]) => {
    switch (status) {
      case "allowed":
        return "bg-positive";
      case "denied":
        return "bg-negative";
      case "pending":
        return "bg-accent";
    }
  };

  const getStatusText = (status: SimulatedRequest["status"]) => {
    switch (status) {
      case "allowed":
        return "✓ Allowed";
      case "denied":
        return "✗ Denied";
      case "pending":
        return "⏳ Pending";
    }
  };

  return (
    <div className="lab bg-paper text-ink">
      <DemoHeader
        title="Rate Limiter Simulator"
        description="Visualize rate limiting algorithms"
        actions={
          <span className="inline-flex items-center gap-2 text-xs text-muted">
            <Settings aria-hidden="true" className="h-4 w-4 text-tech" />
            Changing capacity starts a new run
          </span>
        }
      />

      {/* Controls */}
      <div className="border-b border-rule bg-wash">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Algorithm Selection */}
            <div className="flex flex-wrap gap-2">
              {(["token-bucket", "leaky-bucket", "fixed-window"] as Algorithm[]).map((algo) => (
                <button
                  key={algo}
                  aria-pressed={algorithm === algo}
                  onClick={() => {
                    dispatch({ type: "reset", algorithm: algo });
                  }}
                  className={`px-4 py-2 rounded text-sm font-medium transition-all ${
                    algorithm === algo ? "bg-tech text-paper" : "bg-ink/10 text-ink hover:bg-ink/15"
                  }`}
                >
                  {algo === "token-bucket"
                    ? "Token Bucket"
                    : algo === "leaky-bucket"
                      ? "Leaky Bucket"
                      : "Fixed Window"}
                </button>
              ))}
            </div>

            <div className="hidden sm:block h-6 w-px bg-ink/10" />

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={sendRequest}
                className="flex items-center gap-2 px-4 py-2 bg-ink text-paper hover:bg-tech rounded font-medium transition-all"
              >
                <Send className="h-4 w-4" />
                Send Request
              </button>
              <button
                onClick={sendBurst}
                className="px-4 py-2 bg-ink text-paper hover:bg-tech rounded font-medium transition-all"
              >
                Send Burst (5)
              </button>
              <button
                onClick={() => dispatch({ type: "reset" })}
                className="flex items-center gap-2 px-4 py-2 bg-ink/10 hover:bg-ink/15 text-ink rounded font-medium transition-all"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            </div>
          </div>

          {/* Settings */}
          <div className="flex flex-wrap items-center gap-4 mt-4">
            {/* htmlFor/id pairs these up. Sitting next to an input is enough
                for a sighted user (Law of Proximity) but carries no meaning to
                assistive tech, and it's what makes the label click-to-focus. */}
            <div className="flex items-center gap-2">
              <label htmlFor="rl-max-capacity" className="text-sm text-muted">
                Max Capacity:
              </label>
              <input
                id="rl-max-capacity"
                type="number"
                min={1}
                value={maxTokens}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  if (val > 0 && val !== maxTokens) dispatch({ type: "reset", capacity: val });
                }}
                className="w-24 min-h-[40px] px-3 py-1 bg-paper border border-muted rounded text-ink text-sm"
              />
            </div>
            {algorithm !== "fixed-window" && (
              <div className="flex items-center gap-2">
                <label htmlFor="rl-rate" className="text-sm text-muted">
                  Rate (req/sec):
                </label>
                <input
                  id="rl-rate"
                  type="number"
                  min={1}
                  value={refillRate}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    if (val > 0) setRefillRate(val);
                  }}
                  className="w-24 min-h-[40px] px-3 py-1 bg-paper border border-muted rounded text-ink text-sm"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Visualization */}
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* State Visualization */}
          <div className="lg:col-span-1">
            <div className="bg-wash border border-rule rounded p-6">
              <h2 className="font-semibold text-ink mb-4">Current State</h2>

              {algorithm === "token-bucket" && (
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted">Tokens Available</span>
                      <span className="text-ink font-mono">
                        {Math.floor(tokens)}/{maxTokens}
                      </span>
                    </div>
                    <div className="h-4 bg-ink/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-tech transition-all duration-100"
                        style={{ width: `${(tokens / maxTokens) * 100}%` }}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-muted">Tokens refill at {refillRate} per second</p>
                </div>
              )}

              {algorithm === "leaky-bucket" && (
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted">Queue Size</span>
                      <span className="text-ink font-mono">
                        {queued}/{maxTokens}
                      </span>
                    </div>
                    <div className="h-4 bg-ink/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-accent transition-all duration-100"
                        style={{
                          width: `${(queued / maxTokens) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-muted">Processing {refillRate} requests per second</p>
                </div>
              )}

              {algorithm === "fixed-window" && (
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted">Window Usage</span>
                      <span className="text-ink font-mono">
                        {requestCount}/{maxTokens}
                      </span>
                    </div>
                    <div className="h-4 bg-ink/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-tech transition-all duration-100"
                        style={{
                          width: `${(requestCount / maxTokens) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-muted">Window resets every 5 seconds</p>
                </div>
              )}

              <div className="mt-6 pt-6 border-t border-rule">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Total Requests</span>
                    <span className="text-ink">{requests.length}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-positive">Allowed</span>
                    <span className="text-ink">
                      {requests.filter((r) => r.status === "allowed").length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-negative">Denied</span>
                    <span className="text-ink">
                      {requests.filter((r) => r.status === "denied").length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Request Log */}
          <div className="lg:col-span-2">
            <div className="bg-wash border border-rule rounded p-6">
              <h2 className="font-semibold text-ink mb-4">Request Log</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {requests.length === 0 ? (
                  <p className="text-muted text-sm text-center py-8">
                    No requests yet. Send a request to get started.
                  </p>
                ) : (
                  requests
                    .slice()
                    .reverse()
                    .map((request) => (
                      <div
                        key={request.id}
                        className="flex flex-wrap gap-2 items-center justify-between p-3 bg-wash rounded"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-3 h-3 rounded-full ${getStatusColor(request.status)}`}
                          />
                          <span className="text-sm text-muted">Request #{request.id}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-xs text-muted font-mono">
                            {new Date(request.timestamp).toLocaleTimeString()}
                          </span>
                          <span className="text-sm text-ink">{getStatusText(request.status)}</span>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Info Cards */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-wash border border-rule rounded p-4">
            <h2 className="font-semibold text-ink mb-2">Token Bucket</h2>
            <p className="text-sm text-muted mb-2">Tokens refill continuously</p>
            <p className="text-xs text-muted">
              Allows bursts up to bucket capacity. Good for bursty traffic.
            </p>
          </div>
          <div className="bg-wash border border-rule rounded p-4">
            <h2 className="font-semibold text-ink mb-2">Leaky Bucket</h2>
            <p className="text-sm text-muted mb-2">Processes at fixed rate</p>
            <p className="text-xs text-muted">
              Smooths out bursts. Requests queue and process steadily.
            </p>
          </div>
          <div className="bg-wash border border-rule rounded p-4">
            <h2 className="font-semibold text-ink mb-2">Fixed Window</h2>
            <p className="text-sm text-muted mb-2">Counter per time window</p>
            <p className="text-xs text-muted">
              Simple but can have boundary issues. Resets at intervals.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
