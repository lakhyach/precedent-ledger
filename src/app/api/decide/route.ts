import { NextRequest, NextResponse } from "next/server";
import { getMekoAdapter, persistRunToMeko } from "@/lib/meko";
import { advanceState, applySessionCookies, getSession, saveSession } from "@/lib/session";

/**
 * Advance the governed-memory run by exactly one step, in order.
 * State is server-side per session cookie; out-of-order steps get 409.
 * Meko persistence is best-effort: if the Meko write fails, the session
 * still persists and the step succeeds with meko.status="degraded"
 * instead of a 500 after the state already advanced.
 */
export async function POST(req: NextRequest) {
  const session = getSession(req.headers.get("cookie"));
  const body = (await req.json().catch(() => ({}))) as { step?: unknown };
  const result = advanceState(session.state, body.step);

  const headers = new Headers();
  applySessionCookies(headers, session.id, result.ok ? result.state : session.state);

  if (!result.ok) {
    return NextResponse.json(
      {
        error: result.error,
        currentStep: result.currentStep,
        expectedStep: result.expectedStep,
        state: session.state,
      },
      { status: result.status, headers },
    );
  }

  saveSession(session.id, result.state);
  const meko = await persistRunToMeko(getMekoAdapter(), result.state, result.newTraceCount);

  return NextResponse.json(
    { state: result.state, mekoAdapter: meko.adapter, meko, persisted: true },
    { headers },
  );
}
