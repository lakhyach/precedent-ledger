import { NextRequest, NextResponse } from "next/server";
import { applySessionCookies, getSession, saveSession } from "@/lib/session";
/** Shared-memory collaboration: any agent/human proposes a fact; it enters
 *  as proposed (never shared) until a human promotes it. */
export async function POST(req:NextRequest){
 const b=await req.json().catch(()=>({}));
 const {subject,predicate,value,source,proposedBy}=b??{};
 if(!subject||!predicate||!value||!source) return NextResponse.json({error:"subject, predicate, value, source required"},{status:422});
 const s=getSession(req.headers.get("cookie"));
 const fact={id:`fact-${Date.now().toString(36)}`,subject:String(subject).slice(0,80),predicate:String(predicate).slice(0,80),value:String(value).slice(0,120),state:"proposed" as const,source:String(source).slice(0,160),learnedBy:"human" as const,learnedAt:new Date().toISOString().slice(0,10),confidence:0.8};
 s.state.facts.push(fact);
 s.state.trace.push({id:`t${s.state.trace.length}`,at:new Date().toISOString(),actor:"human",action:"Fact proposed via collaboration",detail:`${proposedBy??"collaborator"} proposed ${subject} ${predicate}: ${value} — awaiting human promotion, not yet shared.`,outcome:"info"});
 saveSession(s.id,s.state);
 const headers=new Headers(); applySessionCookies(headers,s.id,s.state); return NextResponse.json({fact,state:s.state,next:"Human promotion required before any agent can use this fact."},{status:201,headers});
}
