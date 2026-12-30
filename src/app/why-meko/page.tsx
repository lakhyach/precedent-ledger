"use client";
import Link from "next/link";
import { PageHero, Shell } from "@/components/chrome";
const MAP=[
 ["Conversations","Threads become proposed facts with sources attached.","/memory"],
 ["Promotion","Private → proposed → approved → shared, human-gated.","/run"],
 ["Traces","Every decision keeps its trace beside the memory it used.","/run"],
 ["Postgres ledger","Queryable fact states and approvals, not vibes over chat history.","/api"],
 ["Quarantine","Poisoned facts are contained before they become payments.","/memory"],
 ["Shared knowledge","Approved facts inherited by fresh agent sessions.","/agents"],
] as const;
export default function Page(){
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
  </div></section></Shell>;
}
