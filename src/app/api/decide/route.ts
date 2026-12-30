import { NextRequest, NextResponse } from "next/server";
import { STEPS, initialState, type ScenarioState } from "@/lib/domain";
import { getMekoAdapter } from "@/lib/meko";

/** Advance the governed-memory scenario by one step (stateless: client sends current step). */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { step?: number };
  const target = Math.min(Math.max(body.step ?? 0, 0), STEPS.length);
  let state: ScenarioState = initialState();
  for (let i = 0; i < target; i++) state = STEPS[i].fn(state);

  // Persist the resulting trace/packet through the Meko adapter (load-bearing path).
  const meko = getMekoAdapter();
  for (const ev of state.trace) await meko.appendTrace(ev);
  if (state.packet) await meko.saveArtifact(state.packet);

  return NextResponse.json({ state, mekoAdapter: meko.kind });
}
