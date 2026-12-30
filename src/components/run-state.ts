"use client";
import { useCallback, useEffect, useState } from "react";
import { initialState, type ScenarioState } from "@/lib/domain";

/**
 * Client view of the server-side session state. Hydrates from /api/state
 * (so run + memory persist across pages/reloads), advances only through
 * POST /api/decide (server enforces order, 409 on skip/repeat), and resets
 * memory + run together via POST /api/reset.
 */
export function useRunState() {
  const [state, setState] = useState<ScenarioState>(() => initialState());
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let live = true;
    fetch("/api/state")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => { if (live && d?.state) setState(d.state); })
      .catch(() => {});
    return () => { live = false; };
  }, []);

  const advance = useCallback(async (i: number): Promise<string> => {
    try {
      const r = await fetch("/api/decide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: i + 1 }),
      });
      const d = await r.json().catch(() => null);
      if (d?.state) setState(d.state);
      const msg = r.ok
        ? `POST /api/decide {step:${i + 1}} → ${r.status}`
        : `POST /api/decide {step:${i + 1}} → ${r.status} — ${d?.error ?? "rejected"}`;
      setNotice(r.ok ? "" : msg);
      return msg + (d ? "\n" + JSON.stringify(d).slice(0, 900) : "");
    } catch {
      const msg = "API call failed — check connection and retry.";
      setNotice(msg);
      return msg;
    }
  }, []);

  const reset = useCallback(async () => {
    try {
      const r = await fetch("/api/reset", { method: "POST" });
      const d = await r.json().catch(() => null);
      if (d?.state) setState(d.state);
      else setState(initialState());
    } catch {
      setState(initialState());
    }
    setNotice("");
  }, []);

  return { state, setState, advance, reset, notice };
}
