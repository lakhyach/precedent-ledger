"use client";
import { useState } from "react";
import Link from "next/link";
import { PageHero, Shell } from "@/components/chrome";
import { PricingCards, TIERS } from "@/components/pricing";
const FAQ=[
 ["Is the demo data real?","No. Kaveri Studio, Northbeam Traders and every invoice are fictional, built to demonstrate the governance mechanism honestly."],
 ["Are the benchmarks production numbers?","No — they are computed from 40 fictional seeded runs and labelled as such everywhere, including the API response."],
 ["What does the pilot actually prove?","That one correction, approved once, propagates to every agent — and that stale or poisoned facts are blocked before money moves, in your workflow."],
 ["Do I need Meko to run this?","Precedent Ledger is built on the Meko context layer; the adapter in src/lib/meko.ts connects the ledger to a live Meko workspace."],
] as const;
export default function Page(){
 const [open,setOpen]=useState(0);
 return <Shell>
  <PageHero photo={29} kicker="Pricing" title={<>Start with <em>one</em> workspace.</>}
   sub="Illustrative pilot tiers for the ContextCon demo. The governed run, memory and API on this site are free to explore."
   cta="Run the Free Demo" ctaHref="/run"/>
  <section className="page-section"><div className="wrap">
   <div className="rv" style={{marginBottom:44}}><span className="eyebrow">Offers</span>
    <h2 style={{fontSize:"clamp(34px,3.3vw,48px)"}}>Choose the right plan<br/>for your governed memory.</h2></div>
   <PricingCards href="/contact"/>
   <div className="price-feats">
    {TIERS.map(([tier,,,feats])=><ul key={tier} aria-label={`${tier} features`}>{feats.map(f=><li key={f}>{f}</li>)}</ul>)}
   </div>
   <h2 className="page-h2 rv">Questions, answered plainly</h2>
   <div className="acc rv">
    {FAQ.map(([q,a],i)=>
     <div className={`acc-item ${open===i?"open":""}`} key={q}>
      <button className="acc-head" onClick={()=>setOpen(open===i?-1:i)} aria-expanded={open===i}>
       <span className="n">0{i+1}</span><h3>{q}</h3><span className="plus">+</span></button>
      <div className="acc-body"><div><div className="acc-inner"><span/><p>{a}</p><span/></div></div></div>
     </div>)}
   </div>
  </div></section></Shell>;
}
