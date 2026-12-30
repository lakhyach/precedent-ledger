"use client";
import { useState } from "react";
import Link from "next/link";
import { PHOTO_META, photoSrcSet, PageHero, Shell } from "@/components/chrome";
import { AGENTS } from "@/lib/domain";
const PEOPLE=[
 ["Lakhyajit Changmai","Founder · Human approver","Approves corrections once, promotes them to shared memory, and owns every sealed decision. Founder of ZANCTA and Bergscope, based in Guwahati.","#C9BBA6","L"],
 ...AGENTS.map((a,i)=>[a.name+" Agent",a.permission,a.role+". Works only from governed memory — private and superseded facts never reach its drafts.",["#b9c4d6","#a8b8a2","#d8c39a","#d6a89a"][i],a.name[0]]),
] as const;
export default function Page(){
 const [sel,setSel]=useState(0);
 return <Shell>
  <PageHero photo={11} kicker="Team" title={<>One approver. <em>Four</em> agents. No drift.</>}
   sub="The team is deliberately small: a human who governs, and four specialised agents who inherit exactly what was approved — nothing more."
   cta="Watch Them Work" ctaHref="/run"/>
  <section className="page-section"><div className="wrap">
   <div className="team-grid">
    {PEOPLE.map(([name,role,bio,color,initial],i)=>
     <button className="member rv d0" key={name} onClick={()=>setSel(i)} aria-pressed={sel===i} style={{textAlign:"left",outline:sel===i?"1px solid var(--gold)":"none"}}>
      <div className="portrait"><img src={PHOTO_META[i+12].src.replace("w=3840","w=960")} srcSet={photoSrcSet(PHOTO_META[i+12].src)} sizes="(max-width:800px) 100vw, 33vw" alt={PHOTO_META[i+12].alt} loading="lazy"/></div>
      <div className="body"><span className="role">{role}</span><h3 style={{marginTop:10}}>{name}</h3><p>{bio}</p></div>
     </button>)}
   </div>
   <div className="agent-detail rv"><b>{PEOPLE[sel][0]}</b><span>{PEOPLE[sel][2]}</span><em>{PEOPLE[sel][1]}</em></div>
   <h2 className="page-h2 rv">How the team divides authority</h2>
   <div className="acc rv">
    {[["01","Agents propose, humans promote","Intake surfaces facts with sources. Only the approver moves a fact into shared memory, so no agent can teach itself a convenient truth."],
      ["02","Drafting reads shared memory only","Reconciliation and Client Memory never see private or superseded facts, which removes whole classes of stale-draft failures."],
      ["03","The Auditor can always say no","Blocking and quarantine sit outside the drafting path. A conflict stops the payment first and asks questions second."]]
     .map(([n,t,d])=><div className="acc-item open" key={n}><div className="acc-head" style={{cursor:"default"}}>
      <span className="n">{n}</span><h3>{t}</h3><span className="plus">↗</span></div>
      <div className="acc-body"><div><div className="acc-inner"><span/><p>{d}</p><span/></div></div></div></div>)}
   </div>
   <p className="page-note rv">Want to join the human side of this team? See <Link href="/careers">careers</Link>.</p>
  </div></section></Shell>;
}
