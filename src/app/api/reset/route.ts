import { NextRequest, NextResponse } from "next/server";
import { applySessionCookies, getSession, resetSession } from "@/lib/session";

/** Reset memory + run together to the seeded workspace for this session. */
export async function POST(req: NextRequest) {
  const session = getSession(req.headers.get("cookie"));
  const state = resetSession(session.id);
  const headers = new Headers();
  applySessionCookies(headers, session.id, state);
  return NextResponse.json({ state, memoryCount: state.facts.length }, { headers });
}
