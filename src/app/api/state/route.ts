import { NextResponse } from "next/server";
import { AGENTS, benchmarks, initialState } from "@/lib/domain";
import { getMekoAdapter } from "@/lib/meko";

export async function GET() {
  const meko = getMekoAdapter();
  const state = initialState();
  return NextResponse.json({
    agents: AGENTS,
    memoryCount: state.facts.length,
    state,
    benchmarks: benchmarks(),
    meko: { adapter: meko.kind, note: meko.kind === "in-memory" ? "Seeded demo adapter — set MEKO_API_URL/MEKO_API_KEY for a live Meko workspace." : "Live Meko workspace adapter." },
    dataNotice: "All workspace data is fictional seed data. Benchmarks are computed from seeded runs, not production measurements.",
  });
}
