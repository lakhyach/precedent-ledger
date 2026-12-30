import { NextRequest, NextResponse } from "next/server";
import { getSession, resetSession, sessionCookie } from "@/lib/session";

/** Reset memory + run together to the seeded workspace for this session. */
export async function POST(req: NextRequest) {
  const session = getSession(req.headers.get("cookie"));
  const state = resetSession(session.id);
  return NextResponse.json(
    { state, memoryCount: state.facts.length },
    { headers: session.isNew ? { "Set-Cookie": sessionCookie(session.id) } : {} },
  );
}
