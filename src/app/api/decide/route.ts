import { NextRequest, NextResponse } from "next/server";
import { getMekoAdapter } from "@/lib/meko";
import { advanceState, getSession, saveSession, sessionCookie } from "@/lib/session";

/**
 * Advance the governed-memory run by exactly one step, in order.
 * State is server-side per session cookie; out-of-order steps get 409.
 */
export async function POST(req: NextRequest) {
  const session = getSession(req.headers.get("cookie"));
  const body = (await req.json().catch(() => ({}))) as { step?: unknown };
  const result = advanceState(session.state, body.step);

  const headers: Record<string, string> = {};
  if (session.isNew) headers["Set-Cookie"] = sessionCookie(session.id);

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

  // Persist only the new trace events (and packet, when sealed) via Meko.
  const meko = getMekoAdapter();
  for (const ev of result.state.trace.slice(-result.newTraceCount)) await meko.appendTrace(ev);
  if (result.state.packet && result.state.step === 5) await meko.saveArtifact(result.state.packet);

  return NextResponse.json({ state: result.state, mekoAdapter: meko.kind }, { headers });
}
