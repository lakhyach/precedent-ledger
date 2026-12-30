"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { PageHero, Shell } from "@/components/chrome";
import { formatInr, type MemoryState } from "@/lib/domain";
import { useRunState } from "@/components/run-state";
const STATES: ("all"|MemoryState)[] = ["all","private","proposed","approved","shared","superseded","quarantined"];
function Inner(){
 const sp=useSearchParams(); const [query,setQuery]=useState(sp.get("q")??""); const [filter,setFilter]=useState<(typeof STATES)[number]>("all");
 const {state}=useRunState(); const q=query.trim().toLowerCase();
 const facts=state.facts.filter(f=>(filter==="all"||f.state===filter)&&(!q||JSON.stringify(f).toLowerCase().includes(q)));
 return <Shell query={query} setQuery={setQuery}>
  <PageHero photo={36} kicker="Governed memory" title={<>Every fact has a state, a source, <em>an owner.</em></>}
   sub="Private learnings stay private until a human promotes them. Superseded facts are never deleted, and poisoned facts are quarantined — so every agent can prove why it acted."
   cta="Run the Governed Demo" ctaHref="/run"/>
  <section className="page-section"><div className="wrap">
   <div className="chip-row rv">{STATES.map(s=><button key={s} className={`chip ${filter===s?"active":""}`} onClick={()=>setFilter(s)}>{s}</button>)}</div>
   <div className="light-panel rv d1">
    <div className="panel-head"><span>precedent-ledger / memory</span><span>{facts.length} fact(s)</span></div>
    <div className="panel">
     {q&&<p className="filter-note">{facts.length} fact(s) matching “{query}” <button onClick={()=>setQuery("")}>clear</button></p>}
     <div className="table-wrap"><table><thead><tr><th>Subject</th><th>Fact</th><th>Value</th><th>State</th><th>Source</th><th>Learned by</th><th>Confidence</th></tr></thead>
     <tbody>{facts.map(f=><tr key={f.id}><td>{f.subject}</td><td>{f.predicate}</td><td><b>{f.value}</b></td>
      <td><span className={`state ${f.state}`}>{f.state}</span></td><td className="muted">{f.source}</td><td>{f.learnedBy}</td><td>{Math.round(f.confidence*100)}%</td></tr>)}</tbody></table></div>
     {!facts.length&&<p className="empty">No facts match.</p>}
    </div>
   </div>
   <h2 className="page-h2 rv">Invoices under governed memory</h2>
   <div className="card-grid">{state.invoices.map((i,idx)=>
    <article className={`info-card rv d${idx}`} key={i.id}><h3>{i.id} · {formatInr(i.amountInr)}</h3>
     <p>{i.vendor}<br/>Status: <b>{i.status}</b> · bank ending {i.bankLast4}<br/>{i.note}</p>
     <div className="spacer"/><Link className="pill-btn light" href="/run">See it in the run <span className="arr">↗</span></Link></article>)}
   </div>
  </div></section></Shell>;
}
export default function Page(){return <Suspense fallback={<Shell>
  <PageHero kicker="Governed memory" title={<>Every fact has a state, a source, <em>an owner.</em></>}
   sub="Private learnings stay private until a human promotes them. Superseded facts are never deleted, and poisoned facts are quarantined — so every agent can prove why it acted."
   cta="Run the Governed Demo" ctaHref="/run"/></Shell>}><Inner/></Suspense>}
