"use client";
import { useMemo, useState } from "react";
import { PageHero, Shell } from "@/components/chrome";
import { benchmarks, SEEDED_RUNS } from "@/lib/domain";
export default function Page(){
 const rows=useMemo(()=>benchmarks(),[]); const [out,setOut]=useState("");
 const reproduce=async()=>{const r=await fetch("/api/benchmarks");setOut(`GET /api/benchmarks → ${r.status}\n`+(await r.text()).slice(0,1200));};
 return <Shell>
  <PageHero photo={33} kicker="Benchmarks" title={<>Memory governance, <em>measured</em> on seeded runs.</>}
   sub={`Computed from ${SEEDED_RUNS.total} fictional seeded runs — directional mechanism evidence, not a production claim. Every number below reproduces from the live API.`}
   cta="Reproduce via API" ctaHref="/api"/>
  <section className="page-section"><div className="wrap">
   <div className="light-panel bench-light rv">
    <div className="panel-head"><span>precedent-ledger / benchmarks</span><span>{SEEDED_RUNS.total} seeded runs</span></div>
    <div className="panel">
     {rows.map(r=><div className="bar-row" key={r.metric}><div>{r.metric}<small>{r.unit}</small></div>
      <div className="bars"><div className="bar"><i className="without" style={{width:`${r.withoutSharedMemory}%`}}/></div>
      <div className="bar"><i className="with" style={{width:`${Math.max(r.withPrecedentLedger,1.5)}%`}}/></div></div>
      <b>{r.withoutSharedMemory}% → {r.withPrecedentLedger}%</b></div>)}
     <p className="muted" style={{margin:"18px 0 24px"}}>Grey = agents without shared governed memory · Gold = with Precedent Ledger.</p>
     <button className="pill-btn solid" onClick={reproduce}>Reproduce via API <span className="arr">↗</span></button>
     {out&&<pre className="api-out" style={{marginTop:22}}>{out}</pre>}
    </div>
   </div>
   <div className="stats">
    {[[40,"","fictional seeded runs behind every row"],[42.5,"%","stale drafts without governed memory"],[2.5,"%","stale drafts with Precedent Ledger"],[100,"%","poisoned bank changes contained"]].map(([n,suf,label],i)=>
     <div className={`stat rv d${i}`} key={String(label)}><b><span data-count={n}>{n}</span><sup>{suf}</sup></b><span>{label}</span></div>)}
   </div>
  </div></section></Shell>;
}
