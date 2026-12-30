"use client";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { PageHero, Shell } from "@/components/chrome";
import { formatInr, runFullScenario, type MemoryState } from "@/lib/domain";
const STATES: ("all"|MemoryState)[] = ["all","private","proposed","approved","shared","superseded","quarantined"];
function Inner(){
 const sp=useSearchParams(); const [query,setQuery]=useState(sp.get("q")??""); const [filter,setFilter]=useState<(typeof STATES)[number]>("all");
 const state=useMemo(()=>runFullScenario(),[]); const q=query.trim().toLowerCase();
 const facts=state.facts.filter(f=>(filter==="all"||f.state===filter)&&(!q||JSON.stringify(f).toLowerCase().includes(q)));
 return <Shell query={query} setQuery={setQuery}>
  <PageHero kicker="GOVERNED MEMORY" title="Every fact has a state, a source, and an owner." sub="Private learnings stay private until a human promotes them. Superseded facts are never deleted, and poisoned facts are quarantined — so every agent can prove why it acted." cta="Run the Governed Demo" ctaHref="/run"/>
  <section className="page-section"><div className="chip-row">{STATES.map(s=><button key={s} className={`chip ${filter===s?"active":""}`} onClick={()=>setFilter(s)}>{s}</button>)}</div>
  <div className="console-main page-panel"><div className="window-bar"><i className="r"/><i className="y"/><i className="g"/><span>precedent-ledger / memory</span></div><div className="panel">
   {q&&<p className="filter-note">{facts.length} fact(s) matching “{query}” <button onClick={()=>setQuery("")}>clear</button></p>}
   <div className="table-wrap"><table><thead><tr><th>Subject</th><th>Fact</th><th>Value</th><th>State</th><th>Source</th><th>Learned by</th><th>Confidence</th></tr></thead>
   <tbody>{facts.map(f=><tr key={f.id}><td>{f.subject}</td><td>{f.predicate}</td><td><b>{f.value}</b></td><td><span className={`state ${f.state}`}>{f.state}</span></td><td className="muted">{f.source}</td><td>{f.learnedBy}</td><td>{Math.round(f.confidence*100)}%</td></tr>)}</tbody></table></div>
   {!facts.length&&<p className="empty">No facts match.</p>}
  </div></div>
  <h2 className="page-h2">Invoices under governed memory</h2>
  <div className="card-grid">{state.invoices.map(i=><article className="feature static-card" key={i.id}><h3>{i.id} · {formatInr(i.amountInr)}</h3><p>{i.vendor}<br/>Status: <b>{i.status}</b> · bank ending {i.bankLast4}<br/>{i.note}</p><Link className="dark-btn page-cta" href="/run">See it in the run</Link></article>)}</div>
  </section></Shell>;
}
export default function Page(){return <Suspense><Inner/></Suspense>}
