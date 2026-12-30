import { NextRequest, NextResponse } from "next/server";
import { auditReplay } from "@/lib/grand";
export async function GET(req:NextRequest){const step=Number(req.nextUrl.searchParams.get("step")??"5");const all=auditReplay();const snap=all[Math.min(5,Math.max(0,step))];return NextResponse.json({replay:all.map(a=>({step:a.step,label:a.label,why:a.why})),snapshot:snap,resume:`Resume from step ${snap.step}: POST /api/decide {step:${snap.step+1}}`});}
