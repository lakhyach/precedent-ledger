"use client";

import { useMemo, useRef, useState } from "react";
import { AGENTS, STEPS, benchmarks, formatInr, initialState, type ScenarioState } from "@/lib/domain";
import { Arcs, Dashes, GreenArcs, LineIcon, Logo, Shell, TeamIcon, ThumbArt, TileIcon } from "@/components/chrome";
import Link from "next/link";

const STEP_HINTS = [
  "Client Memory drafts a reminder; Auditor checks it against governed memory.",
  "Human promotes the 15-day term to shared memory — taught once, remembered by all.",
  "A brand-new agent session drafts correctly from shared memory alone.",
  "An invoice tries to change the vendor's bank account. Watch containment.",
  "Seal a versioned, source-linked decision packet anyone can audit.",
];
const TABS = ["Memory","Trace","Benchmarks","API"] as const;
export default function Home() {
  const [state,setState]=useState<ScenarioState>(()=>initialState());
  const [tab,setTab]=useState<(typeof TABS)[number]>("Memory");
  const [query,setQuery]=useState("");
  const [selected,setSelected]=useState("auditor");
  const [apiOut,setApiOut]=useState("Choose an endpoint — live JSON from this app appears here.");
  const [apiBusy,setApiBusy]=useState("");
  const [proofPage,setProofPage]=useState(0);
  const runRef=useRef<HTMLElement>(null);
  const rows=useMemo(()=>benchmarks(),[]);
  const q=query.trim().toLowerCase();
  const facts=state.facts.filter(f=>!q||JSON.stringify(f).toLowerCase().includes(q));
  const invoices=state.invoices.filter(i=>!q||JSON.stringify(i).toLowerCase().includes(q));
  const agent=AGENTS.find(a=>a.id===selected)??AGENTS[3];

  const advance=async(index:number)=>{
    setState(STEPS[index].fn(state));
    try{const r=await fetch("/api/decide",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({step:index+1})});setApiOut(`POST /api/decide {step:${index+1}} → ${r.status}\n`+(await r.text()).slice(0,900));}catch{setApiOut("POST /api/decide failed — local run still advanced.");}
  };
  const callApi=async(path:string)=>{
    setApiBusy(path);
    try{const r=await fetch(path);setApiOut(`GET ${path} → ${r.status}\n`+(await r.text()).slice(0,1400));}
    catch{setApiOut(`GET ${path} failed.`)}finally{setApiBusy("");}
  };
  const go=(hash:string)=>document.querySelector(hash)?.scrollIntoView({behavior:"smooth"});
  const start=()=>{go("#run"); if(state.step<5) void advance(state.step);};

  return <Shell query={query} setQuery={setQuery} onReset={()=>setState(initialState())} onStart={start} startLabel={state.step===5?"Run complete ✓":"Start the Run"}>

      <section className="hero">
        <div className="hero-copy">
          <div className="hero-logo"><Logo size={46}/></div>
          <h1>The safest place to teach, test, and prove agent memory.</h1>
          <p>Precedent Ledger is governed collective memory for Indian finance agents. Correct a fact once, promote it with human approval, block stale or poisoned facts, and seal every decision with its sources.</p>
          <button className="green big" onClick={start}>{state.step===0?"Start the 5-Step Run":state.step===5?"Sealed ✓ — Reset to Replay":`Continue Step ${state.step+1}`}</button>
          <span className="hero-note">Fictional workspace · Kaveri Studio · Northbeam Traders</span>
        </div>
        <div className="code-stack" aria-label="Live memory code cards">
          <div className="code-card back"><header>⚙ MEMORY</header><pre>{`{\n  "subject": "Kaveri Studio",\n  "term": "${state.step>=2?"15 days":"30 days"}",\n  "state": "${state.step>=2?"shared":"superseded"}"\n}`}</pre></div>
          <div className="code-card mid"><header>⚙ AUDITOR</header><pre>{`.draft {\n  stale-fact: ${state.step>=1?"blocked":"checking"};\n  bank-change: ${state.step>=4?"quarantined":"watch"};\n}`}</pre></div>
          <div className="code-card front"><header>⚙ TRACE</header><pre>{`const packet = seal({\n  sources, approvals,\n  digest: "${state.packet?.digest??"pending"}"\n});`}</pre></div>
        </div>
        <Arcs className="arcs hero-arcs"/>
      </section>

      <section className="features">
        {[
          ["build","Teach & Test","Draft reminders against governed memory. Stale terms are blocked before money moves.","Try the Run","/run"],
          ["learn","Learn & Promote","Private learnings become shared knowledge only after human approval — taught once, inherited by every fresh agent.","See Memory","/memory"],
          ["share","Prove Your Work","Every act lands in a decision trace and a sealed, source-linked packet an auditor can verify.","View Trace","/run"],
        ].map(([icon,title,text,cta,hash])=><article className="feature" key={title}><div className="f-icon"><LineIcon kind={icon}/></div><h3>{title}</h3><p>{text}</p><button onClick={()=>{window.location.href=hash;}}>{cta}</button></article>)}
        <Dashes className="dashes"/>
      </section>

      <section className="inspire" id="agents">
        <div className="inspire-copy"><h2>Find proof in every agent, invoice and fact.</h2><p>Four specialised agents share one governed memory. Select any card to inspect its permission and current role.</p><Link className="dark-btn page-cta" href="/memory">Explore Memory →</Link></div>
        <div className="inspire-grid">
          {AGENTS.slice(0,2).map((a,i)=><button key={a.id} className={`inspire-card large ${selected===a.id?"active":""}`} onClick={()=>setSelected(a.id)}>
            <span className={`thumb t${i}`}><ThumbArt i={i}/></span>
            <span className="card-meta"><i className="avatar" style={{background:a.color}}>{a.name[0]}</i><span><b>{a.name} — governed memory</b><small>{a.permission}</small></span><em>LIVE</em></span>
          </button>)}
          {AGENTS.slice(2).map((a,i)=><button key={a.id} className={`inspire-card grey ${selected===a.id?"active":""}`} onClick={()=>setSelected(a.id)}>
            <span className="thumb grey-thumb"><ThumbArt i={i+2}/></span>
            <span className="card-meta"><i className="avatar" style={{background:a.color}}>{a.name[0]}</i><span><b>{a.name}</b><small>{a.permission}</small></span><em>AGENT</em></span>
          </button>)}
          {invoices[proofPage%invoices.length]&&<button className="inspire-card grey" onClick={()=>{setQuery(invoices[proofPage%invoices.length].id);go("#memory");}}>
            <span className="thumb grey-thumb"><ThumbArt i={4+proofPage}/></span>
            <span className="card-meta"><i className="avatar inv-avatar">₹</i><span><b>{invoices[proofPage%invoices.length].id} · {formatInr(invoices[proofPage%invoices.length].amountInr)}</b><small>{invoices[proofPage%invoices.length].status} · bank ending {invoices[proofPage%invoices.length].bankLast4}</small></span><em>INV</em></span>
          </button>}
        </div>
        <button className="next-btn" onClick={()=>setProofPage(v=>v+1)}>Next &gt;</button>
        <div className="agent-detail"><span className="dot" style={{background:agent.color}}/><b>{agent.name}</b><span>{agent.role}</span><em>{agent.permission}</em></div>
      </section>

      <div className="console-tiles"><GreenArcs className="green-arcs"/>
      <section className="console-section" id="run">
        <h2>A governed-memory environment made for testing and proving</h2>
        <button className="text-link" onClick={()=>{window.location.href="/run";}}>Explore the Console</button>
        <div className="console-wrap" id="console" ref={runRef as never}>
          <div className="console-side">
            <p className="side-kicker">THE GOVERNED-MEMORY RUN</p>
            {STEPS.map((s,i)=><button key={s.label} className={`step ${state.step>i?"done":state.step===i?"next":""}`} disabled={state.step!==i} onClick={()=>advance(i)}>
              <span>{state.step>i?"✓":i+1}. {s.label}</span><small>{STEP_HINTS[i]}</small></button>)}
            <button className="reset" onClick={()=>setState(initialState())}>Reset demo</button>
            {state.reminderDraft&&<div className="draft"><b>Reminder draft</b><p>{state.reminderDraft}</p></div>}
          </div>
          <div className="console-main">
            <div className="window-bar"><i className="r"/><i className="y"/><i className="g"/><span>precedent-ledger / {tab.toLowerCase()}</span></div>
            <div className="tabs" role="tablist">{TABS.map(t=><button key={t} role="tab" aria-selected={tab===t} className={tab===t?"active":""} onClick={()=>setTab(t)}>{t}</button>)}</div>

            {tab==="Memory"&&<div className="panel" id="memory">
              {q&&<p className="filter-note">{facts.length} fact(s) matching “{query}” <button onClick={()=>setQuery("")}>clear</button></p>}
              <div className="table-wrap"><table><thead><tr><th>Subject</th><th>Fact</th><th>Value</th><th>State</th><th>Source</th><th>By</th></tr></thead>
              <tbody>{facts.map(f=><tr key={f.id}><td>{f.subject}</td><td>{f.predicate}</td><td><b>{f.value}</b></td><td><span className={`state ${f.state}`}>{f.state}</span></td><td className="muted">{f.source}</td><td>{f.learnedBy}</td></tr>)}</tbody></table></div>
              {!facts.length&&<p className="empty">No facts match your search.</p>}
            </div>}

            {tab==="Trace"&&<div className="panel trace">{state.trace.map(t=><div className="tevent" key={t.id}><span className="ttime">{t.at}</span><span className={`tdot ${t.outcome}`}/><div><span className="actor">{t.actor}</span><b>{t.action}</b><p>{t.detail}</p></div></div>)}</div>}

            {tab==="Benchmarks"&&<div className="panel" id="benchmarks">
              <p className="muted">Computed from 40 fictional seeded runs — directional mechanism evidence, not a production claim.</p>
              {rows.map(r=><div className="bar-row" key={r.metric}><div>{r.metric}<small>{r.unit}</small></div><div className="bars"><div className="bar"><i className="without" style={{width:`${r.withoutSharedMemory}%`}}/></div><div className="bar"><i className="with" style={{width:`${Math.max(r.withPrecedentLedger,1.5)}%`}}/></div></div><b>{r.withoutSharedMemory}% → {r.withPrecedentLedger}%</b></div>)}
              <button className="dark-btn" onClick={()=>{setTab("API");void callApi("/api/benchmarks");}}>Reproduce via API</button>
            </div>}

            {tab==="API"&&<div className="panel" id="api">
              <div className="api-btns">
                <button disabled={!!apiBusy} onClick={()=>callApi("/api/state")}>GET /api/state</button>
                <button disabled={!!apiBusy} onClick={()=>callApi("/api/benchmarks")}>GET /api/benchmarks</button>
                <button disabled={state.step>=5} onClick={()=>advance(state.step)}>POST /api/decide next step</button>
              </div>
              <pre className="api-out">{apiBusy?`Calling ${apiBusy}…`:apiOut}</pre>
            </div>}
          </div>
        </div>
      </section>

      {state.packet&&<section className="packet"><p className="side-kicker">SEALED DECISION PACKET</p><h2>{state.packet.id} · v{state.packet.version}</h2><p><b>{state.packet.decision}</b></p><ul>{state.packet.rationale.map(r=><li key={r}>{r}</li>)}</ul><p className="muted">Sources: {state.packet.sources.join(" · ")}</p><p className="muted">Approvals: {state.packet.approvals.join(" · ")}</p><code>digest {state.packet.digest} (demo FNV-1a — SHA-256 in production) · {state.packet.createdAt}</code></section>}

      <section className="tiles" id="meko">
        {[["atom","Conversations","Threads → proposed facts"],["promote","Promotion","Private → shared, approved"],["trace","Traces","Artifacts beside memory"],["db","Postgres","Ledger queries, not vibes"],["shield","Quarantine","Poison contained"]].map(([icon,t,d])=><button className="tile" key={t} onClick={()=>{window.location.href=t==="Traces"?"/run":"/memory";}}><span className="tile-icon"><TileIcon kind={icon}/></span><b>{t}</b><small>{d}</small></button>)}
        <div className="tile-copy"><h3>Why Meko is load-bearing</h3><p>Remove Meko and there is no memory to govern. Every capability flows through <code>src/lib/meko.ts</code>.</p><Link className="text-link" href="/api">Inspect the API →</Link></div>
      </section>

      </div>

      <section className="team"><h2>Bring the Whole Finance Team</h2><p>Intake, Reconciliation, Client Memory and Auditor work from one governed memory — with a human approver in control of every promotion and payment.</p><button className="green" onClick={start}>Start the Team Run</button>
        <p className="team-trusted">Trusted by every agent role, including:</p>
        <div className="team-names">
          {AGENTS.map((a,i)=><button key={a.id} className={`team-logo tl${i}`} onClick={()=>{setSelected(a.id);go("#agents");}}><span className="team-logo-icon"><TeamIcon kind={["intake","recon","memory","auditor"][i]}/></span>{i===2?"Client Memory":a.name}</button>)}
          <button className="team-logo tl4" onClick={()=>{window.location.href="/why-meko";}}><span className="team-logo-icon"><img src="/zancta-logo.png" alt="ZANCTA logo"/></span>ZANCTA</button>
          <button className="team-logo tl5" onClick={()=>{window.location.href="/run";}}><span className="team-logo-icon"><img src="/bergscope-logo.png" alt="Bergscope logo"/></span>Bergscope</button>
          <button className="team-logo tl6" onClick={()=>{window.location.href="/why-meko";}}><span className="team-logo-icon"><TeamIcon kind="meko"/></span>meko</button>
          <button className="team-logo tl7" onClick={()=>{window.location.href="/run";}}><span className="team-logo-icon"><TeamIcon kind="contextcon"/></span>ContextCon</button>
        </div>
      </section>

  </Shell>;
}
