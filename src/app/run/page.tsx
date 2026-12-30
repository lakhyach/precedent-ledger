"use client";
import { useState } from "react";
import { GreenArcs, PageHero, Shell } from "@/components/chrome";
import { STEPS, initialState, type ScenarioState } from "@/lib/domain";
const HINTS=["Client Memory drafts a reminder; Auditor checks it against governed memory.","Human promotes the 15-day term to shared memory — taught once, remembered by all.","A brand-new agent session drafts correctly from shared memory alone.","An invoice tries to change the vendor's bank account. Watch containment.","Seal a versioned, source-linked decision packet anyone can audit."];
export default function Page(){
 const [state,setState]=useState<ScenarioState>(()=>initialState()); const [apiOut,setApiOut]=useState("");
 const advance=async(i:number)=>{setState(STEPS[i].fn(state));try{const r=await fetch("/api/decide",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({step:i+1})});setApiOut(`POST /api/decide {step:${i+1}} → ${r.status}`);}catch{setApiOut("API call failed — local run still advanced.");}};
 return <Shell onReset={()=>setState(initialState())} onStart={()=>{if(state.step<5)void advance(state.step);}} startLabel={state.step===5?"Run complete ✓":"Start the Run"}>
 <PageHero kicker="GOVERNED RUN" title="Correct an agent once. Prove every later decision." sub="Five steps: a stale term is blocked, a human approves the correction once, a fresh agent inherits it, a poisoned invoice is quarantined, and the decision is sealed."/>
 <div className="console-tiles page-arcs-wrap"><GreenArcs className="green-arcs"/><section className="console-section page-console">
  <div className="console-wrap"><div className="console-side"><p className="side-kicker">THE GOVERNED-MEMORY RUN</p>
   {STEPS.map((s,i)=><button key={s.label} className={`step ${state.step>i?"done":state.step===i?"next":""}`} disabled={state.step!==i} onClick={()=>advance(i)}><span>{state.step>i?"✓":i+1}. {s.label}</span><small>{HINTS[i]}</small></button>)}
   <button className="reset" onClick={()=>setState(initialState())}>Reset demo</button>
   {state.reminderDraft&&<div className="draft"><b>Reminder draft</b><p>{state.reminderDraft}</p></div>}
   {apiOut&&<p className="muted">{apiOut}</p>}
  </div>
  <div className="console-main"><div className="window-bar"><i className="r"/><i className="y"/><i className="g"/><span>precedent-ledger / trace</span></div>
   <div className="panel trace">{state.trace.map(t=><div className="tevent" key={t.id}><span className="ttime">{t.at}</span><span className={`tdot ${t.outcome}`}/><div><span className="actor">{t.actor}</span><b>{t.action}</b><p>{t.detail}</p></div></div>)}</div>
  </div></div>
 </section></div>
 {state.packet&&<section className="packet"><p className="side-kicker">SEALED DECISION PACKET</p><h2>{state.packet.id} · v{state.packet.version}</h2><p><b>{state.packet.decision}</b></p><ul>{state.packet.rationale.map(r=><li key={r}>{r}</li>)}</ul><p className="muted">Sources: {state.packet.sources.join(" · ")}</p><p className="muted">Approvals: {state.packet.approvals.join(" · ")}</p><code>digest {state.packet.digest} (demo FNV-1a — SHA-256 in production)</code></section>}
 </Shell>;
}
