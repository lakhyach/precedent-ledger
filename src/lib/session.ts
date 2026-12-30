/**
 * Server-side session state for the governed-memory run.
 *
 * Each visitor gets an httpOnly `pl_session` cookie; their ScenarioState
 * (memory facts, invoices, trace, packet, step) lives server-side in a
 * process-local store keyed by that id. Steps can only advance in order:
 * requesting any step other than current+1 is a 409 conflict, so the API
 * itself enforces the governance sequence — a client cannot skip the
 * human-approval step by jumping straight to sealing a packet.
 *
 * Honest limit: the store is per server instance (in-memory). On a
 * multi-instance deployment a session could land on an instance that has
 * not seen it and restart from seed; production would back this with
 * Meko/Postgres. For the single-instance demo deployment it persists
 * across requests, pages and reloads.
 */
import { STEPS, initialState, type ScenarioState } from "./domain";

export const SESSION_COOKIE = "pl_session";
export const STEP_COOKIE = "pl_step";
const TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

interface Entry { state: ScenarioState; touchedAt: number }

const globalStore = globalThis as typeof globalThis & {
  __plSessions?: Map<string, Entry>;
};
const store: Map<string, Entry> = (globalStore.__plSessions ??= new Map());

function prune(now: number) {
  for (const [id, e] of store) if (now - e.touchedAt > TTL_MS) store.delete(id);
}

export interface Session {
  id: string;
  state: ScenarioState;
  isNew: boolean;
}

/** Deterministic state at a step: replay the seeded scenario 1..n. */
export function stateAtStep(step: number): ScenarioState {
  const n = Math.min(STEPS.length, Math.max(0, Math.floor(step) || 0));
  return STEPS.slice(0, n).reduce((s, st) => st.fn(s), initialState());
}

function cookieValue(cookieHeader: string | null, name: string): string | undefined {
  return cookieHeader?.match(new RegExp(`(?:^|;\\s*)${name}=([A-Za-z0-9-]+)`))?.[1];
}

/**
 * Resolve (or create) the session for a request's cookie header.
 * Serverless instances don't share the in-memory store, so the step is
 * also carried in a `pl_step` cookie: on a store miss (or a stale lower
 * step from another instance) the deterministic scenario is replayed to
 * that step, keeping the same session id. Persistence therefore holds
 * across instances, pages and reloads.
 */
export function getSession(cookieHeader: string | null): Session {
  const now = Date.now();
  prune(now);
  const existingId = cookieValue(cookieHeader, SESSION_COOKIE);
  const cookieStep = Number(cookieValue(cookieHeader, STEP_COOKIE) ?? "0");
  if (existingId) {
    const entry = store.get(existingId);
    if (entry && entry.state.step >= cookieStep) {
      entry.touchedAt = now;
      return { id: existingId, state: entry.state, isNew: false };
    }
    const state = stateAtStep(cookieStep);
    store.set(existingId, { state, touchedAt: now });
    return { id: existingId, state, isNew: false };
  }
  const id = globalThis.crypto.randomUUID();
  const state = initialState();
  store.set(id, { state, touchedAt: now });
  return { id, state, isNew: true };
}

export function saveSession(id: string, state: ScenarioState): void {
  store.set(id, { state, touchedAt: Date.now() });
}

/** Reset memory + run together back to the seeded workspace. */
export function resetSession(id: string): ScenarioState {
  const state = initialState();
  saveSession(id, state);
  return state;
}

export type AdvanceResult =
  | { ok: true; state: ScenarioState; newTraceCount: number }
  | { ok: false; status: 400 | 409; error: string; expectedStep: number | null; currentStep: number };

/**
 * Pure step-sequencing rule, unit-tested: only current+1 may run.
 * Anything else (skip, repeat, past the end) is a 409; a non-integer or
 * out-of-range step is a 400.
 */
export function advanceState(state: ScenarioState, step: unknown): AdvanceResult {
  if (typeof step !== "number" || !Number.isInteger(step) || step < 1 || step > STEPS.length) {
    return {
      ok: false, status: 400,
      error: `step must be an integer between 1 and ${STEPS.length}`,
      expectedStep: state.step < STEPS.length ? state.step + 1 : null,
      currentStep: state.step,
    };
  }
  const expected = state.step + 1;
  if (step !== expected) {
    return {
      ok: false, status: 409,
      error: state.step >= STEPS.length
        ? "Run already sealed at step 5 — POST /api/reset to start again"
        : `Out of order: step ${step} requested but the governed run is at step ${state.step}; next step is ${expected} (${STEPS[expected - 1].label})`,
      expectedStep: state.step < STEPS.length ? expected : null,
      currentStep: state.step,
    };
  }
  const before = state.trace.length;
  const next = STEPS[step - 1].fn(state);
  return { ok: true, state: next, newTraceCount: next.trace.length - before };
}

/** Set-Cookie value for a fresh session (httpOnly, same-site). */
export function sessionCookie(id: string): string {
  return `${SESSION_COOKIE}=${id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${TTL_MS / 1000}`;
}

export function stepCookie(step: number): string {
  return `${STEP_COOKIE}=${step}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${TTL_MS / 1000}`;
}

/** Always refresh both cookies so step persistence survives instance hops. */
export function applySessionCookies(headers: Headers, id: string, state: ScenarioState): void {
  headers.append("Set-Cookie", sessionCookie(id));
  headers.append("Set-Cookie", stepCookie(state.step));
}
