"use client";
import { useState } from "react";
import Link from "next/link";
import { PageHero, Shell } from "@/components/chrome";
import { auditReplay } from "@/lib/grand";
export default function Page(){
 const snaps=auditReplay(); const [i,setI]=useState(5); const s=snaps[i];
 return <Shell>
  <PageHero photo={40} kicker="Best auditability — Show your work" title={<>Why did the agent <em>do that?</em></>}
   sub="Replay the full decision end to end, across every agent, and resume from any step. Anyone can answer in under two minutes." cta="Run it live" ctaHref="/run"/>
  <section className="page-section"><div className="wrap">
   <div className="light-panel rv"><div className="panel-head"><span>decision replay · step {s.step} of 5</span><span>{s.label}</span></div>
   <div className="panel">
    <input aria-label="Replay step" type="range" min={0} max={5} value={i} onChange={e=>setI(Number(e.target.value))} style={{width:"100%"}}/>
    <div style={{display:"flex",gap:8,flexWrap:"wrap",margin:"14px 0"}}>{snaps.map((x,j)=><button key={x.step} className="pill-btn" onClick={()=>setI(j)} aria-pressed={i===j}>{x.step}. {x.label}</button>)}</div>
    <h2 className="page-h2">{s.why}</h2>
    <div className="table-wrap"><table><thead><tr><th>Fact</th><th>Value</th><th>State</th><th>Source</th></tr></thead>
    <tbody>{s.state.facts.map(f=><tr key={f.id}><td><b>{f.subject}</b> {f.predicate}</td><td>{f.value}</td><td>{f.state}</td><td>{f.source}</td></tr>)}</tbody></table></div>
    <h3 style={{marginTop:24}}>Trace at this step</h3>
    {s.state.trace.map(t=><p key={t.id}><b>{t.actor}</b> — {t.action}. <span className="muted">{t.detail}</span></p>)}
    {s.state.packet&&<p><b>Artifact:</b> {s.state.packet.id} v{s.state.packet.version} · {s.state.packet.digest} · {s.state.packet.decision}</p>}
    <p style={{marginTop:18}}><Link className="pill-btn solid" href="/run">Resume from step {Math.min(5,s.step+1)} <span className="arr">↗</span></Link>{" "}
    <Link className="pill-btn" href="/api">Audit via API <span className="arr">↗</span></Link></p>
   </div></div>
  </div></section></Shell>;
}
