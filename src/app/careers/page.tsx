"use client";
import { useState } from "react";
import Link from "next/link";
import { PageHero, Shell } from "@/components/chrome";
const JOBS=[
 ["Context Engineer","Remote · India","Full-time","Own the Meko adapter and memory-state engine: promotion flows, quarantine rules, trace integrity. You think in states and sources."],
 ["Finance Workflow Designer","Guwahati / Remote","Full-time","Turn CA-firm and freelancer workflows into governed agent playbooks — terms, tones, approvals, packets."],
 ["Design Engineer","Remote · India","Contract","Satoshi-light headlines, hairlines, pill buttons, motion with restraint. You ship the design system you draw."],
 ["Benchmarks & Evals","Remote","Part-time","Grow the seeded benchmark suite into measured production evals without ever overstating what the numbers prove."],
] as const;
export default function Page(){
 const [open,setOpen]=useState(0); const [applied,setApplied]=useState("");
 return <Shell>
  <PageHero photo={28} kicker="Careers" title={<>Govern the memory. <em>Join</em> the ledger.</>}
   sub="A small team with an outsized standard: correct once, prove everything, and never ship a claim the data cannot carry."
   cta="Meet the Team" ctaHref="/team"/>
  <section className="page-section"><div className="wrap">
   <div className="card-grid" style={{marginBottom:70}}>
    {[["Proof over polish","We would rather show a trace than a testimonial. Work here is evidence-shaped."],
      ["Small team, real authority","The approver model applies to us too: propose boldly, promote deliberately."],
      ["Honest numbers","Seeded is labelled seeded. You will never be asked to inflate a metric."]]
     .map(([t,d],i)=><article className={`info-card rv d${i}`} key={t}><h3>{t}</h3><p>{d}</p></article>)}
   </div>
   <h2 className="page-h2 rv" style={{marginTop:0}}>Open roles</h2>
   <div className="acc rv">
    {JOBS.map(([title,loc,type,desc],i)=>
     <div className={`acc-item ${open===i?"open":""}`} key={title}>
      <button className="acc-head" onClick={()=>setOpen(open===i?-1:i)} aria-expanded={open===i}>
       <span className="n">0{i+1}</span><h3>{title}</h3><span className="plus">+</span></button>
      <div className="acc-body"><div><div className="acc-inner"><span/>
       <p>{desc}<br/><br/><b>{loc}</b> · {type}</p>
       <div>{applied===title
         ?<p><b>Interest noted ✓</b><br/>This demo records nothing — reach us via the contact page to apply for real.</p>
         :<button className="pill-btn solid" onClick={()=>setApplied(title)}>Express interest <span className="arr">↗</span></button>}
       </div></div></div></div>
     </div>)}
   </div>
   <p className="page-note rv">No role that fits? <Link href="/contact">Write to us</Link> with the correction you would teach an agent first.</p>
  </div></section></Shell>;
}
