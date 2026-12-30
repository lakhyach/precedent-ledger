"use client";
import { useState } from "react";
import { PageHero, Shell } from "@/components/chrome";
export default function Page(){
 const [out,setOut]=useState("Choose an endpoint — live JSON from this app appears here."); const [busy,setBusy]=useState("");
 const call=async(path:string,init?:RequestInit)=>{setBusy(path);
  try{const r=await fetch(path,init);setOut(`${init?.method??"GET"} ${path} → ${r.status}\n`+(await r.text()).slice(0,1600));}
  catch{setOut(`${path} failed.`)}finally{setBusy("");}};
 return <Shell>
  <PageHero photo={32} kicker="API" title={<>The governed memory, <em>over HTTP.</em></>}
   sub="Live endpoints from this deployment. State, benchmarks and the five-step decision run — the same API the console uses."
   cta="Open the Governed Run" ctaHref="/run"/>
  <section className="page-section"><div className="wrap">
   <div className="light-panel rv">
    <div className="panel-head"><span>precedent-ledger / api</span><span>live endpoints</span></div>
    <div className="panel">
     <div className="api-btns">
      <button disabled={!!busy} onClick={()=>call("/api/state")}>GET /api/state</button>
      <button disabled={!!busy} onClick={()=>call("/api/benchmarks")}>GET /api/benchmarks</button>
      <button disabled={!!busy} onClick={()=>call("/api/reset",{method:"POST"})}>POST /api/reset</button>
      {[1,2,3,4,5].map(n=><button key={n} disabled={!!busy}
        onClick={()=>call("/api/decide",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({step:n})})}>POST /api/decide step {n}</button>)}
     </div>
     <pre className="api-out">{busy?`Calling ${busy}…`:out}</pre>
     <div className="table-wrap" style={{marginTop:26}}><table>
      <thead><tr><th>Endpoint</th><th>Purpose</th></tr></thead><tbody>
      <tr><td><code className="inline">GET /api/state</code></td><td>Agents, your persisted session state (memory + run), benchmarks, Meko adapter status</td></tr>
      <tr><td><code className="inline">GET /api/benchmarks</code></td><td>Seeded benchmark rows with method note</td></tr>
      <tr><td><code className="inline">POST /api/reset</code></td><td>Reset memory + run together to the seeded workspace</td></tr>
      <tr><td><code className="inline">POST /api/decide</code></td><td>Advance the governed run exactly one step, in order (409 if out of order), persisted server-side per session</td></tr>
      </tbody></table></div>
    </div>
   </div>
  </div></section></Shell>;
}
