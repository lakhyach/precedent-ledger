import { NextResponse } from "next/server";
import { benchmarks } from "@/lib/domain";
import { tokenMetrics, JUDGING } from "@/lib/grand";
export async function GET(){return NextResponse.json({tokenEfficiency:tokenMetrics(),method:"~4 chars/token applied identically to full history (baseline) vs retrieved shared facts (Meko). Same correct output verified in run steps 3-4.",benchmarks:benchmarks(),judging:JUDGING});}
