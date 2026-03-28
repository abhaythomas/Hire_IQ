import { useState } from "react";
import { ScreenResult, ScreenRequest, AppState } from "../types";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export function useScreener() {
  const [state, setState] = useState<AppState>("idle");
  const [result, setResult] = useState<ScreenResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const screen = async (req: ScreenRequest): Promise<void> => {
    setState("loading");
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${API_BASE}/api/screen`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.detail ?? `Server error: ${res.status}`);
      }

      const data: ScreenResult = await res.json();
      setResult(data);
      setState("result");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setState("error");
    }
  };

  const reset = () => {
    setState("idle");
    setResult(null);
    setError(null);
  };

  return { state, result, error, screen, reset };
}
