import assert from "node:assert/strict";
import test from "node:test";
import { initialState, simulate } from "../src/app/demos/rate-limiter/simulation";

const tick = { type: "tick", rate: 1 } as const;
const request = { type: "request", timestamp: 1 } as const;

for (const algorithm of ["token-bucket", "fixed-window", "leaky-bucket"] as const) {
  test(`${algorithm} enforces capacity within a burst and recovers`, () => {
    const empty = simulate(initialState, { type: "reset", capacity: 1, algorithm });
    const burst = Array.from({ length: 5 }, () => request).reduce(simulate, empty);
    assert.deepEqual(
      burst.requests.map((r) => r.status),
      [
        algorithm === "leaky-bucket" ? "pending" : "allowed",
        "denied",
        "denied",
        "denied",
        "denied",
      ],
    );
    const recovered = Array.from(
      { length: algorithm === "token-bucket" ? 10 : 1 },
      () => tick,
    ).reduce(simulate, burst);
    assert.equal(recovered.requests[0].status, "allowed");
    assert.equal(
      simulate(recovered, request).requests[5].status,
      algorithm === "leaky-bucket" ? "pending" : "allowed",
    );
    assert.deepEqual(simulate(burst, { type: "reset" }), {
      ...empty,
      generation: empty.generation + 1,
    });
    assert.equal(empty.requests.length, 0);
  });
}
