"use client";
import Link from "next/link";
import { PageHero, Shell } from "@/components/chrome";
import { CONVERSATIONS } from "@/lib/grand";
import { useState } from "react";
const MAP=[
 ["Conversations","Threads become proposed facts with sources attached.","/memory"],
 ["Promotion","Private → proposed → approved → shared, human-gated.","/run"],
 ["Traces","Every decision keeps its trace beside the memory it used.","/run"],
 ["Postgres ledger","Queryable fact states and approvals, not vibes over chat history.","/api"],
 ["Quarantine","Poisoned facts are contained before they become payments.","/memory"],
 ["Shared knowledge","Approved facts inherited by fresh agent sessions.","/agents"],
] as const;
export default function Page(){
 const [msg,setMsg]=useState("");
 async function propose(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);
  const r=await fetch("/api/collaborate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(f))});
  const d=await r.json(); setMsg(r.ok?`Proposed ✓ ${d.fact.id} — awaiting human promotion, not yet shared.`:(d.error??"Failed"));}
 return <Shell>
  <PageHero photo={39} kicker="Why Meko" title={<>Remove Meko, and there is <em>no memory</em> to govern.</>}
   sub="Precedent Ledger is built on the Meko context layer: conversations, learnings, shared knowledge, artifacts and traces are load-bearing, not decoration."
   cta="Inspect the API" ctaHref="/api"/>
  <section className="page-section"><div className="wrap">
   <div className="card-grid">
    {MAP.map(([t,d,href],i)=><Link className={`svc rv d${i%3}`} key={t} href={href} style={{minHeight:300}}>
     <span className="num">/ 0{i+1}</span><h3>{t}</h3><p>{d}</p>
     <span className="svc-foot">See it live<span className="arr">↗</span></span></Link>)}
   </div>
   <h2 className="page-h2 rv">Capability mapping</h2>
   <div className="light-panel rv d1">
    <div className="panel-head"><span>meko capability → ledger use</span><span>src/lib/meko.ts</span></div>
    <div className="panel"><div className="table-wrap"><table>
     <thead><tr><th>Meko capability</th><th>How Precedent Ledger uses it</th><th>Where to see it</th></tr></thead>
     <tbody>{[["Conversations","Agent threads propose facts with sources","/memory"],
      ["Learnings","Corrections are learned once, then promoted","/run"],
      ["Shared knowledge","Approved facts inherited by fresh agent sessions","/agents"],
      ["Artifacts","Sealed decision packet beside the trace","/run"],
      ["Traces","Why an agent acted, step by step","/run"],
      ["Postgres ledger","Queryable fact states and approvals","/api"]]
      .map(([a,b,c])=><tr key={a}><td><b>{a}</b></td><td>{b}</td><td><Link href={c} style={{textDecoration:"underline",fontWeight:700}}>{c}</Link></td></tr>)}
     </tbody></table></div>
     <p className="muted" style={{marginTop:20}}>Every capability flows through <code className="inline">src/lib/meko.ts</code> — an adapter interface with an in-memory seeded demo and an HTTP adapter for a live Meko workspace.</p>
    </div>
   </div>
  <h2 className="page-h2 rv">Conversations that became memory</h2>
   <div className="light-panel rv"><div className="panel">{CONVERSATIONS.map(c=><p key={c.id}><b>{c.agent}</b> · {c.thread} — {c.excerpt} <span className="muted">→ {c.proposedFactId}</span></p>)}</div></div>
   <h2 className="page-h2 rv">Collaborate: propose a fact</h2>
   <div className="light-panel rv"><div className="panel">
    <p className="muted">Shared-memory collaboration with due process: proposals enter as <b>proposed</b>, never shared, until a human promotes them.</p>
    <form onSubmit={propose} style={{display:"grid",gap:10,maxWidth:560}}>
     <input name="subject" placeholder="Subject (e.g. Kaveri Studio)" required/>
     <input name="predicate" placeholder="Predicate (e.g. payment term)" required/>
     <input name="value" placeholder="Value (e.g. 15 days)" required/>
     <input name="source" placeholder="Source (document / thread)" required/>
     <button className="pill-btn solid" type="submit">Propose fact <span className="arr">↗</span></button>
     {msg&&<p role="status">{msg}</p>}
    </form>
    <p style={{marginTop:16}}><Link className="pill-btn" href="/audit">Audit replay</Link>{" "}<Link className="pill-btn" href="/metrics">Token metrics</Link>{" "}<Link className="pill-btn" href="/api/ledger">Postgres ledger query</Link></p>
   </div></div>
  </div></section></Shell>;
}
