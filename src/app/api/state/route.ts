import { NextRequest, NextResponse } from "next/server";
import { AGENTS, benchmarks } from "@/lib/domain";
import { getMekoAdapter } from "@/lib/meko";
import { applySessionCookies, getSession } from "@/lib/session";

/** The visitor's persisted server-side session state (memory + run together). */
export async function GET(req: NextRequest) {
  const meko = getMekoAdapter();
  const session = getSession(req.headers.get("cookie"));
  const state = session.state;
  const headers = new Headers();
  applySessionCookies(headers, session.id, state);
  return NextResponse.json(
    {
      agents: AGENTS,
      memoryCount: state.facts.length,
      state,
      benchmarks: benchmarks(),
      meko: { adapter: meko.kind, note: meko.kind === "in-memory" ? "Seeded demo adapter — set MEKO_API_URL/MEKO_API_KEY for a live Meko workspace." : "Live Meko workspace adapter." },
      dataNotice: "All workspace data is fictional seed data. Benchmarks are computed from seeded runs, not production measurements.",
    },
    { headers },
  );
}
