"use client";
import { useState } from "react";
import Link from "next/link";
import { CardArt, PageHero, Shell } from "@/components/chrome";
const POSTS=[
 ["Memory governance","Why superseded facts should never be deleted","Deleting the old term destroys the audit trail. Keeping it, marked superseded, proves what changed, when, and on whose approval — the difference between memory and rumour.","/memory"],
 ["Agent safety","The invoice footer is an attack surface","A single unverified line can reroute a payment. Quarantine treats bank changes as guilty until re-verified against the onboarded record.","/run"],
 ["Benchmarks","Measuring memory: 40 seeded runs, honestly labelled","Stale drafts, repeat corrections and unsupported claims — computed from seeded runs and reproducible from the live API, with the method stated plainly.","/benchmarks"],
 ["Why Meko","Conversations, learnings, traces: memory as infrastructure","Remove the context layer and there is nothing to govern. How each Meko capability maps onto the ledger's states and packets.","/why-meko"],
 ["Approach","Propose, promote, block, seal","The four movements every fact travels, and why separating proposal from promotion removes whole classes of agent failure.","/about"],
 ["API","Governed memory over HTTP","State, benchmarks and the five-step decision run as live endpoints — the same API the console uses, open for inspection.","/api"],
] as const;
const CATS=["All",...Array.from(new Set(POSTS.map(p=>p[0])))];
export default function Page(){
 const [cat,setCat]=useState("All");
 const posts=POSTS.filter(p=>cat==="All"||p[0]===cat);
 return <Shell>
  <PageHero photo={21} kicker="News & insights" title={<>Notes from <em>the ledger.</em></>}
   sub="Short, practical writing on governed agent memory — every note links to the live surface it describes."
   cta="Read the Benchmarks" ctaHref="/benchmarks"/>
  <section className="page-section"><div className="wrap">
   <div className="chip-row rv">{CATS.map(c=><button key={c} className={`chip ${cat===c?"active":""}`} onClick={()=>setCat(c)}>{c}</button>)}</div>
   <div className="card-grid">
    {posts.map(([tag,title,desc,href],i)=>
     <Link className={`news rv d${i%3}`} href={href} key={title}>
      <div className="news-art"><CardArt i={POSTS.findIndex(x=>x[1]===title)+22}/></div>
      <div className="news-body"><span className="tag">{tag}</span><h3>{title}</h3><p>{desc}</p>
      <span className="read">Read note <span>↗</span></span></div></Link>)}
   </div>
   {!posts.length&&<p className="empty">No notes in this category yet.</p>}
  </div></section></Shell>;
}
