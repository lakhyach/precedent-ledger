import { NextRequest, NextResponse } from "next/server";
import { queryLedger, LEDGER_QUERIES } from "@/lib/grand";
import { getSession } from "@/lib/session";
export async function GET(req:NextRequest){const q=req.nextUrl.searchParams.get("q")??LEDGER_QUERIES[0];const s=getSession(req.headers.get("cookie"));return NextResponse.json({...queryLedger(s.state.facts,q),examples:LEDGER_QUERIES,note:"Postgres-style query over governed memory (Meko exposes Postgres inside the context layer)."});}
