export type Algorithm = "token-bucket" | "leaky-bucket" | "fixed-window";

export type SimulatedRequest = {
  id: number;
  timestamp: number;
  status: "pending" | "allowed" | "denied";
};

type State = {
  algorithm: Algorithm;
  capacity: number;
  tokens: number;
  requestCount: number;
  requests: SimulatedRequest[];
  queued: number;
  generation: number;
};

type Action =
  | { type: "request"; timestamp: number }
  | { type: "tick"; rate: number }
  | { type: "reset"; algorithm?: Algorithm; capacity?: number };

export const initialState: State = {
  algorithm: "token-bucket",
  capacity: 10,
  tokens: 10,
  requestCount: 0,
  requests: [],
  queued: 0,
  generation: 0,
};

// Each arrival sees the capacity left by the previous one, even within a React batch.
export function simulate(state: State, action: Action): State {
  const { algorithm, capacity, tokens, requestCount, requests, queued } = state;
  switch (action.type) {
    case "reset": {
      const limit = action.capacity ?? capacity;
      return {
        ...initialState,
        algorithm: action.algorithm ?? algorithm,
        capacity: limit,
        tokens: limit,
        generation: state.generation + 1,
      };
    }
    case "tick": {
      if (algorithm === "fixed-window") return { ...state, requestCount: 0 };
      if (algorithm === "token-bucket") {
        if (tokens >= capacity) return state;
        // The UI accepts whole tokens per second and ticks every tenth of a second.
        return {
          ...state,
          tokens: Math.min(capacity, (Math.round(tokens * 10) + action.rate) / 10),
        };
      }
      if (!queued) return state;
      const next = requests.findIndex((request) => request.status === "pending");
      const updated = requests.slice();
      updated[next] = { ...requests[next], status: "allowed" };
      return { ...state, requests: updated, queued: queued - 1 };
    }
    case "request": {
      const request: SimulatedRequest = {
        id: requests.length,
        timestamp: action.timestamp,
        status: "denied",
      };
      const result = { ...state, requests: [...requests, request] };
      if (algorithm === "token-bucket" && tokens >= 1) {
        result.tokens--;
        request.status = "allowed";
      } else if (algorithm === "fixed-window" && requestCount < capacity) {
        result.requestCount++;
        request.status = "allowed";
      } else if (algorithm === "leaky-bucket" && queued < capacity) {
        result.queued++;
        request.status = "pending";
      }
      return result;
    }
  }
}
