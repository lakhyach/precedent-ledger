"use client";
import { useState } from "react";
import Link from "next/link";
import { PageHero, Shell, ThumbArt } from "@/components/chrome";
import { AGENTS } from "@/lib/domain";
export default function Page(){
 const [selected,setSelected]=useState("auditor"); const agent=AGENTS.find(a=>a.id===selected)??AGENTS[3];
 return <Shell><PageHero kicker="AGENT TEAM" title="Four agents. One governed memory." sub="Each agent gets exactly the permission its job needs — propose, read shared memory, or block and quarantine. No agent can promote its own learning." cta="Watch Them Work" ctaHref="/run"/>
 <section className="page-section"><div className="inspire-grid page-grid">{AGENTS.map((a,i)=><button key={a.id} className={`inspire-card ${i<2?"large":"grey"} ${selected===a.id?"active":""}`} onClick={()=>setSelected(a.id)}>
  <span className={`thumb ${i>=2?"grey-thumb":""}`}><ThumbArt i={i}/></span>
  <span className="card-meta"><i className="avatar" style={{background:a.color}}>{a.name[0]}</i><span><b>{a.name}</b><small>{a.permission}</small></span><em>AGENT</em></span></button>)}</div>
 <div className="agent-detail page-detail"><span className="dot" style={{background:agent.color}}/><b>{agent.name}</b><span>{agent.role}</span><em>{agent.permission}</em></div>
 <div className="card-grid">{[["Propose, never promote","Intake can propose a fact with its source. Only a human approval moves it to shared memory."],["Read shared, not private","Drafting agents read approved shared facts only — stale and private facts cannot leak into a reminder."],["Block before money moves","The Auditor quarantines conflicts like a changed bank account and blocks the dependent payment."]].map(([t,d])=><article className="feature static-card" key={t}><h3>{t}</h3><p>{d}</p></article>)}</div>
 <p className="page-note">See the permission model enforced live in the <Link className="text-link" href="/run">governed run</Link>.</p></section></Shell>;
}
