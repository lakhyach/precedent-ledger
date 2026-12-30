"use client";
import { useMemo, useState } from "react";
import { PageHero, Shell } from "@/components/chrome";
import { benchmarks, SEEDED_RUNS } from "@/lib/domain";
export default function Page(){
 const rows=useMemo(()=>benchmarks(),[]); const [out,setOut]=useState("");
 const reproduce=async()=>{const r=await fetch("/api/benchmarks");setOut(`GET /api/benchmarks → ${r.status}\n`+(await r.text()).slice(0,1200));};
 return <Shell><PageHero kicker="BENCHMARKS" title="Memory governance, measured on seeded runs." sub={`Computed from ${SEEDED_RUNS.total} fictional seeded runs — directional mechanism evidence, not a production claim. Every number below reproduces from the live API.`} cta="Reproduce via API" ctaHref="/api"/>
 <section className="page-section"><div className="console-main page-panel"><div className="window-bar"><i className="r"/><i className="y"/><i className="g"/><span>precedent-ledger / benchmarks</span></div><div className="panel">
 {rows.map(r=><div className="bar-row" key={r.metric}><div>{r.metric}<small>{r.unit}</small></div><div className="bars"><div className="bar"><i className="without" style={{width:`${r.withoutSharedMemory}%`}}/></div><div className="bar"><i className="with" style={{width:`${Math.max(r.withPrecedentLedger,1.5)}%`}}/></div></div><b>{r.withoutSharedMemory}% → {r.withPrecedentLedger}%</b></div>)}
 <p className="muted">Grey = agents without shared governed memory · Green = with Precedent Ledger.</p>
 <button className="dark-btn" onClick={reproduce}>Reproduce via API</button>{out&&<pre className="api-out">{out}</pre>}
 </div></div></section></Shell>;
}
