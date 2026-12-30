"use client";
import { useState } from "react";
import { PageHero, Shell } from "@/components/chrome";
import { STEPS, initialState, type ScenarioState } from "@/lib/domain";
const HINTS=["Client Memory drafts a reminder; the Auditor checks it against governed memory.","A human promotes the 15-day term to shared memory — taught once, remembered by all.","A brand-new agent session drafts correctly from shared memory alone.","An invoice tries to change the vendor's bank account. Watch containment.","Seal a versioned, source-linked decision packet anyone can audit."];
export default function Page(){
 const [state,setState]=useState<ScenarioState>(()=>initialState()); const [apiOut,setApiOut]=useState("");
 const advance=async(i:number)=>{setState(STEPS[i].fn(state));
  try{const r=await fetch("/api/decide",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({step:i+1})});
   setApiOut(`POST /api/decide {step:${i+1}} → ${r.status}`);}
  catch{setApiOut("API call failed — local run still advanced.");}};
 return <Shell>
  <PageHero kicker="Governed run" title={<>Correct an agent once. <em>Prove</em> every later decision.</>}
   sub="Five steps: a stale term is blocked, a human approves the correction once, a fresh agent inherits it, a poisoned invoice is quarantined, and the decision is sealed."/>
  <section className="page-section"><div className="wrap">
   <div className="console rv">
    <div className="console-head"><div><span className="eyebrow on-dark">Live console</span><h2>The governed-memory run</h2></div>
     <p>Step {Math.min(state.step+1,5)} of 5{state.step===5?" — sealed ✓":""}. Every step also posts to the live API.</p></div>
    <div className="console-grid">
     <div className="steps">
      {STEPS.map((s,i)=><button key={s.label} className={`step ${state.step>i?"done":state.step===i?"next":""}`}
        disabled={state.step!==i} onClick={()=>advance(i)}><span>{i+1}. {s.label}</span><small>{HINTS[i]}</small></button>)}
      <button className="pill-btn light" style={{alignSelf:"flex-start"}} onClick={()=>setState(initialState())}>Reset demo <span className="arr">↗</span></button>
      {state.reminderDraft&&<div className="draft"><b>Reminder draft</b><p>{state.reminderDraft}</p></div>}
      {apiOut&&<p className="muted">{apiOut}</p>}
     </div>
     <div className="panel-card">
      <div className="tabs"><button className="active">Decision trace</button></div>
      <div className="panel">{state.trace.map(t=><div className="tevent" key={t.id}>
       <span className="ttime">{t.at}</span><span className={`tdot ${t.outcome}`}/>
       <div><span className="actor">{t.actor}</span><b>{t.action}</b><p>{t.detail}</p></div></div>)}</div>
     </div>
    </div>
    {state.packet&&<div className="packet"><span className="eyebrow on-dark">Sealed decision packet</span>
     <h3>{state.packet.id} · v{state.packet.version}</h3><p><b>{state.packet.decision}</b></p>
     <ul>{state.packet.rationale.map(r=><li key={r}>{r}</li>)}</ul>
     <p className="muted">Sources: {state.packet.sources.join(" · ")}</p>
     <p className="muted">Approvals: {state.packet.approvals.join(" · ")}</p>
     <code>digest {state.packet.digest} (demo FNV-1a — SHA-256 in production)</code></div>}
   </div>
  </div></section></Shell>;
}
