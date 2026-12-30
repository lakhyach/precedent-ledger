"use client";
import Link from "next/link";
import { GreenArcs, PageHero, Shell, TileIcon } from "@/components/chrome";
const MAP=[["Conversations","Threads become proposed facts with sources attached.","atom"],["Promotion","Private → proposed → approved → shared, human-gated.","promote"],["Traces","Every decision keeps its trace beside the memory it used.","trace"],["Postgres","Ledger queries over facts, not vibes over chat history.","db"],["Quarantine","Poisoned facts are contained before they become payments.","shield"]];
export default function Page(){
 return <Shell><PageHero kicker="WHY MEKO" title="Remove Meko, and there is no memory to govern." sub="Precedent Ledger is built on the Meko context layer: conversations, learnings, shared knowledge, artifacts and traces are load-bearing, not decoration." cta="Inspect the API" ctaHref="/api"/>
 <div className="console-tiles page-arcs-wrap"><GreenArcs className="green-arcs"/><section className="tiles page-tiles">
 {MAP.map(([t,d,icon])=><Link className="tile" key={t} href={t==="Traces"?"/run":"/memory"}><span className="tile-icon"><TileIcon kind={icon}/></span><b>{t}</b><small>{d}</small></Link>)}
 <div className="tile-copy"><h3>Why Meko is load-bearing</h3><p>Every capability flows through <code>src/lib/meko.ts</code> — an adapter interface with an in-memory seeded demo and an HTTP adapter for a live Meko workspace.</p><Link className="text-link" href="/api">Inspect the API →</Link></div>
 </section></div>
 <section className="page-section"><h2 className="page-h2">Capability mapping</h2><div className="console-main page-panel"><div className="panel"><div className="table-wrap"><table><thead><tr><th>Meko capability</th><th>How Precedent Ledger uses it</th><th>Where to see it</th></tr></thead>
 <tbody>{[["Conversations","Agent threads propose facts with sources","/memory"],["Learnings","Corrections are learned once, then promoted","/run"],["Shared knowledge","Approved facts inherited by fresh agent sessions","/agents"],["Artifacts","Sealed decision packet beside the trace","/run"],["Traces","Why an agent acted, step by step","/run"],["Postgres ledger","Queryable fact states and approvals","/api"]].map(([a,b,c])=><tr key={a}><td><b>{a}</b></td><td>{b}</td><td><Link className="text-link" href={c}>{c}</Link></td></tr>)}</tbody></table></div></div></div></section>
 </Shell>;
}
