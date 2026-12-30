import { NextResponse } from "next/server";
import { SEEDED_RUNS, benchmarks } from "@/lib/domain";

export async function GET() {
  return NextResponse.json({
    label: "Seeded demo benchmark — computed from fictional seeded runs, not measured production data.",
    seededRuns: SEEDED_RUNS,
    rows: benchmarks(),
  });
}
