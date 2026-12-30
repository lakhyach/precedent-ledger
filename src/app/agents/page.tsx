"use client";
import { useState } from "react";
import Link from "next/link";
import { AgentIcon, PageHero, Shell } from "@/components/chrome";
import { AGENTS } from "@/lib/domain";
export default function Page(){
 const [selected,setSelected]=useState("auditor"); const agent=AGENTS.find(a=>a.id===selected)??AGENTS[3];
 return <Shell>
  <PageHero photo={31} kicker="Agent team" title={<>Four agents. <em>One</em> governed memory.</>}
   sub="Each agent gets exactly the permission its job needs — propose, read shared memory, or block and quarantine. No agent can promote its own learning."
   cta="Watch Them Work" ctaHref="/run"/>
  <section className="page-section"><div className="wrap">
   <div className="svc-grid">
    {AGENTS.map((a,i)=><button key={a.id} className={`svc rv d${i} ${selected===a.id?"active":""}`} onClick={()=>setSelected(a.id)} aria-pressed={selected===a.id}>
     <span className="num">/ 0{i+1}</span><span className="svc-icon"><AgentIcon id={a.id}/></span>
     <h3>{a.name}</h3><p>{a.role}.</p>
     <span className="svc-foot">{a.permission}<span className="arr">↗</span></span></button>)}
   </div>
   <div className="agent-detail rv"><span className="dot" style={{background:agent.color}}/><b>{agent.name}</b><span>{agent.role}</span><em>{agent.permission}</em></div>
   <div className="card-grid">
    {[["Propose, never promote","Intake can propose a fact with its source. Only a human approval moves it to shared memory."],
      ["Read shared, not private","Drafting agents read approved shared facts only — stale and private facts cannot leak into a reminder."],
      ["Block before money moves","The Auditor quarantines conflicts like a changed bank account and blocks the dependent payment."]]
     .map(([t,d],i)=><article className={`info-card rv d${i}`} key={t}><h3>{t}</h3><p>{d}</p></article>)}
   </div>
   <p className="page-note rv">See the permission model enforced live in the <Link href="/run">governed run</Link>.</p>
  </div></section></Shell>;
}
