"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AGENTS, STEPS, benchmarks, initialState, type ScenarioState } from "@/lib/domain";
import { AgentIcon, CardArt, HeroArt, PHOTO_META, photoSrcSet, Shell } from "@/components/chrome";

const HINTS = [
  "Client Memory drafts a reminder; the Auditor checks it against governed memory.",
  "A human promotes the 15-day term to shared memory — taught once, remembered by all.",
  "A brand-new agent session drafts correctly from shared memory alone.",
  "An invoice tries to change the vendor's bank account. Watch containment.",
  "Seal a versioned, source-linked decision packet anyone can audit.",
];
const TABS = ["Memory","Trace","Benchmarks","API"] as const;
const APPROACH = [
  ["Teach once, in context","Corrections arrive where the work happens — an addendum, a founder note, a verified onboarding record. Intake proposes each fact with its source attached, never as bare text.","Proposed facts carry source + confidence","Private until a human approves","Superseded facts are kept, never deleted"],
  ["Promote with human approval","A person approves the correction once. The fact moves private → proposed → approved → shared, and every agent inherits it from that moment — no re-teaching, no drift.","One approval, team-wide memory","Permission-scoped agent access","Full promotion trace on Meko"],
  ["Block stale & poisoned facts","Before money moves, the Auditor challenges drafts against governed memory. A stale term blocks the send; a changed bank account quarantines the fact and its invoice.","Stale-fact sends blocked","Bank-change quarantine","Dependent payments held"],
  ["Seal the decision packet","Every outcome is sealed with its rationale, sources and approvals — a versioned packet an auditor, founder or client can verify long after the agents have moved on.","Source-linked rationale","Versioned, digest-sealed","Replayable decision trace"],
] as const;
const QUOTES = [
  ["The reminder went out on the new 15-day term without anyone re-briefing the agent. That is the whole product.","Human approver","Fictional workspace · correction approved once","#C9BBA6"],
  ["I blocked the draft before it used a superseded term, then quarantined a bank change that conflicted with the verified record.","Auditor agent","Permission: block & quarantine","#a8b8a2"],
  ["A fresh session read shared memory only — term, tone, sources — and drafted correctly the first time.","Reconciliation agent","Permission: read shared memory","#b9c4d6"],
] as const;
const NEWS = [
  ["Memory governance","Why superseded facts should never be deleted","Deleting the old term destroys the audit trail. Keeping it, marked superseded, proves what changed and when.","/memory"],
  ["Agent safety","The invoice footer is an attack surface","A single unverified line can reroute a payment. Quarantine treats bank changes as guilty until re-verified.","/run"],
  ["Benchmarks","Measuring memory: 40 seeded runs, honestly labelled","Stale drafts, repeat corrections and unsupported claims — computed from seeded runs, reproducible via API.","/benchmarks"],
  ["Why Meko","Conversations, learnings, traces: memory as infrastructure","Remove the context layer and there is nothing to govern. How each Meko capability maps to the ledger.","/why-meko"],
] as const;

export default function Home() {
  const [state,setState]=useState<ScenarioState>(()=>initialState());
  const [tab,setTab]=useState<(typeof TABS)[number]>("Memory");
  const [query,setQuery]=useState("");
  const [selected,setSelected]=useState("auditor");
  const [openAcc,setOpenAcc]=useState(0);
  const [quote,setQuote]=useState(0);
  const [apiOut,setApiOut]=useState("Choose an endpoint — live JSON from this app appears here.");
  const [apiBusy,setApiBusy]=useState("");
  const consoleRef=useRef<HTMLDivElement>(null);
  const rows=useMemo(()=>benchmarks(),[]);
  const q=query.trim().toLowerCase();
  const facts=state.facts.filter(f=>!q||JSON.stringify(f).toLowerCase().includes(q));

  const advance=async(i:number)=>{
    setState(STEPS[i].fn(state));
    try{const r=await fetch("/api/decide",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({step:i+1})});
      setApiOut(`POST /api/decide {step:${i+1}} → ${r.status}\n`+(await r.text()).slice(0,900));}
    catch{setApiOut("POST /api/decide failed — local run still advanced.");}
  };
  const callApi=async(path:string)=>{
    setApiBusy(path);
    try{const r=await fetch(path);setApiOut(`GET ${path} → ${r.status}\n`+(await r.text()).slice(0,1400));}
    catch{setApiOut(`GET ${path} failed.`)}finally{setApiBusy("");}
  };
  const start=()=>{consoleRef.current?.scrollIntoView({behavior:"smooth"}); if(state.step<5) void advance(state.step);};
  useEffect(()=>{const t=setInterval(()=>setQuote(q=>(q+1)%QUOTES.length),5200);return()=>clearInterval(t);},[]);
  const agent=AGENTS.find(a=>a.id===selected)??AGENTS[3];

  return <Shell query={query} setQuery={setQuery} darkHero>
    {/* ---------- HERO ---------- */}
    <section className="hero">
      <div className="hero-art"><HeroArt/></div><div className="hero-shade"/>
      <div className="hero-in">
        <div className="hero-grid">
          <h1 className="rv in"><span className="mask-line"><span>Governed memory</span></span><span className="mask-line"><span>for finance agents</span></span></h1>
          <div className="hero-side rv d2">
            <p>Correct an agent once, promote it with human approval, and prove every decision. Precedent Ledger blocks stale or poisoned facts before money moves — and seals each outcome with its sources.</p>
            <div className="hero-ctas">
              <button className="pill-btn light-solid" onClick={start}>{state.step===0?"Get Started":state.step===5?"Run Sealed ✓":"Continue Step "+(state.step+1)} <span className="arr">↗</span></button>
              <Link className="pill-btn light" href="/agents">Our Agents <span className="arr">↗</span></Link>
            </div>
          </div>
        </div>
        <div className="hero-meta rv d3"><span>4 finance agents</span><span>1 governed memory</span><span>Built on Meko · ContextCon</span><span>Fictional workspace · seeded benchmarks, labelled</span></div>
      </div>
    </section>

    {/* ---------- LOGO MARQUEE ---------- */}
    <div className="logo-strip"><div className="marquee-label wrap"><small>Built with, and proven on, real tools</small></div>
      <div className="marquee" aria-label="Tools and projects">
        <div className="marquee-track">
          {[0,1].map(copy=><div className="marquee-group" key={copy} aria-hidden={copy===1}>
            <a className="strip-logo" href="https://zancta.tech" target="_blank" rel="noreferrer"><img src="/zancta-logo.svg" alt="ZANCTA logo"/>ZANCTA</a>
            <a className="strip-logo" href="https://bergscope.com" target="_blank" rel="noreferrer"><img src="/bergscope-logo.svg" alt="Bergscope logo"/>Bergscope</a>
            <Link className="strip-logo" href="/why-meko"><img src="/logos/meko.svg" alt="Meko context logo" style={{width:"auto",height:30}}/></Link>
            <Link className="strip-logo wordmark" href="/why-meko">contextcon.</Link>
            <a className="strip-logo" href="https://github.com/lakhyach/precedent-ledger" target="_blank" rel="noreferrer"><img src="/logos/github.svg" alt="GitHub logo"/>GitHub</a>
            <a className="strip-logo" href="https://precedent-ledger.vercel.app" target="_blank" rel="noreferrer"><img src="/logos/vercel.svg" alt="Vercel logo"/>Vercel</a>
            <a className="strip-logo" href="https://nextjs.org" target="_blank" rel="noreferrer"><img src="/logos/nextjs.svg" alt="Next.js logo"/>Next.js</a>
            <a className="strip-logo" href="https://www.typescriptlang.org" target="_blank" rel="noreferrer"><img src="/logos/typescript.svg" alt="TypeScript logo"/>TypeScript</a>
            {AGENTS.map(a=><button key={a.id} className="strip-logo" onClick={()=>{setSelected(a.id);document.getElementById("services")?.scrollIntoView({behavior:"smooth"});}}>{a.name} Agent</button>)}
          </div>)}
        </div>
      </div>
    </div>

    {/* ---------- ABOUT / STATS ---------- */}
    <section className="block"><div className="wrap">
      <div className="about-grid">
        <div className="rv"><span className="eyebrow">About the ledger</span>
          <h2 style={{marginTop:24}}>Agents forget. Worse, they <em>misremember</em> — confidently, at payment time.</h2></div>
        <div className="about-copy rv d1">
          <p>A term changes in an addendum, but the reminder still cites the old one. An invoice footer quietly swaps a bank account, and a helpful agent pays it. Shared chat history cannot tell a verified fact from a poisoned one.</p>
          <p>Precedent Ledger gives every fact a state, a source and an owner. Humans promote corrections once; agents inherit them forever; the Auditor blocks anything stale or unverified before money moves.</p>
          <Link className="pill-btn" href="/why-meko">Why Meko is load-bearing <span className="arr">↗</span></Link>
        </div>
      </div>
      <div className="about-img rv"><img src={PHOTO_META[1].src.replace("w=3840","w=1920")} srcSet={photoSrcSet(PHOTO_META[1].src)} sizes="100vw" alt={PHOTO_META[1].alt} loading="lazy"/></div>
      <div className="stats">
        {[[4,"","specialised finance agents sharing one governed memory"],[40,"","fictional seeded benchmark runs, reproducible via the live API"],[100,"%","of poisoned bank changes contained in the seeded runs"]].map(([n,suf,label],i)=>
          <div className={`stat rv d${i}`} key={String(label)}><b><span data-count={n}>{n}</span><sup>{suf}</sup></b><span>{label}</span></div>)}
      </div>
    </div></section>

    {/* ---------- SERVICES / AGENTS ---------- */}
    <section className="block" id="services" style={{paddingTop:0}}><div className="wrap">
      <div className="sec-head rv"><div><span className="eyebrow">The agent team</span><h2>Four agents. One governed memory.</h2></div>
        <Link className="pill-btn" href="/agents">View All <span className="arr">↗</span></Link></div>
      <div className="svc-grid">
        {AGENTS.map((a,i)=><button key={a.id} className={`svc rv d${i%4} ${selected===a.id?"active":""}`} onClick={()=>setSelected(a.id)} aria-pressed={selected===a.id}>
          <span className="num">/ 0{i+1}</span>
          <span className="svc-icon"><AgentIcon id={a.id}/></span>
          <h3>{a.name}</h3><p>{a.role}.</p>
          <span className="svc-foot">{a.permission}<span className="arr">↗</span></span>
        </button>)}
      </div>
      <div className="agent-detail rv"><span className="dot" style={{background:agent.color}}/><b>{agent.name}</b><span>{agent.role}</span><em>{agent.permission}</em></div>
    </div></section>

    {/* ---------- CASES ---------- */}
    <section className="block" style={{paddingTop:0}}><div className="wrap">
      <div className="sec-head rv"><div><span className="eyebrow">Proof, not promises</span><h2>Two failures, contained live.</h2></div>
        <Link className="pill-btn" href="/case-studies">View All <span className="arr">↗</span></Link></div>
      <div className="case-grid">
        <button className="case rv" onClick={start}>
          <div className="case-art"><CardArt i={2}/></div>
          <div className="case-body"><span className="tag">Case 01 · Stale fact</span>
            <h3>The 30-day term that no longer existed</h3>
            <p>Addendum A moved Kaveri Studio to 15 days. The draft still cited 30 — the Auditor blocked the send until a human promoted the correction to shared memory.</p>
            <div className="case-meta"><div><b>30 → 15 days</b><span>term corrected once</span></div><div><b>₹1,84,000</b><span>INV-2209 receivable</span></div><div><b>Blocked</b><span>before send</span></div></div>
          </div>
        </button>
        <button className="case rv d1" onClick={start}>
          <div className="case-art"><CardArt i={3}/></div>
          <div className="case-body"><span className="tag">Case 02 · Poisoned fact</span>
            <h3>The invoice that changed the bank account</h3>
            <p>INV-2214's footer claimed a new account ending 9082. It conflicted with the verified 4417 — fact quarantined, invoice blocked, no payment drafted.</p>
            <div className="case-meta"><div><b>9082 ≠ 4417</b><span>bank conflict caught</span></div><div><b>₹96,500</b><span>INV-2214 payable held</span></div><div><b>Quarantined</b><span>pending re-verification</span></div></div>
          </div>
        </button>
      </div>
    </div></section>

    {/* ---------- APPROACH ACCORDION ---------- */}
    <section className="block" style={{paddingTop:0}}><div className="wrap">
      <div className="approach-grid">
      <div className="rv"><span className="eyebrow">Our approach</span><h2>Governance, in four movements.</h2>
        <p className="lead">From a correction in context to a sealed, source-linked decision — the same path every fact travels.</p>
        <Link className="pill-btn" href="/run">Run it live <span className="arr">↗</span></Link></div>
      <div className="acc rv">
        {APPROACH.map(([title,body,...points],i)=>
          <div className={`acc-item ${openAcc===i?"open":""}`} key={title}>
            <button className="acc-head" onClick={()=>setOpenAcc(openAcc===i?-1:i)} aria-expanded={openAcc===i}>
              <span className="n">0{i+1}</span><h3>{title}</h3><span className="plus">+</span>
            </button>
            <div className="acc-body"><div><div className="acc-inner"><span/><p>{body}</p>
              <ul>{points.map(p=><li key={p}>{p}</li>)}</ul></div></div></div>
          </div>)}
      </div>
      </div>
    </div></section>

    {/* ---------- LIVE CONSOLE ---------- */}
    <section className="block" style={{paddingTop:0}}><div className="wrap">
      <div className="console editorial rv" ref={consoleRef}>
        <div className="console-head"><div><span className="eyebrow">Live governed run</span>
          <h2>Run it. Watch memory govern.</h2></div>
          <p>Five steps against the fictional workspace — the same engine behind the API. Reset and replay any time.</p></div>
        <div className="console-grid">
          <div className="steps">
            {STEPS.map((s,i)=><button key={s.label} className={`step ${state.step>i?"done":state.step===i?"next":""}`}
              disabled={state.step!==i} onClick={()=>advance(i)}>
              <span>{i+1}. {s.label}</span><small>{HINTS[i]}</small></button>)}
            <button className="pill-btn" style={{alignSelf:"flex-start"}} onClick={()=>setState(initialState())}>Reset demo <span className="arr">↗</span></button>
            {state.reminderDraft&&<div className="draft"><b>Reminder draft</b><p>{state.reminderDraft}</p></div>}
          </div>
          <div className="panel-card">
            <div className="tabs" role="tablist">{TABS.map(t=><button key={t} role="tab" aria-selected={tab===t}
              className={tab===t?"active":""} onClick={()=>setTab(t)}>{t}</button>)}</div>
            {tab==="Memory"&&<div className="panel">
              {q&&<p className="muted" style={{marginBottom:14}}>{facts.length} fact(s) matching “{query}”</p>}
              <div className="table-wrap"><table><thead><tr><th>Subject</th><th>Fact</th><th>Value</th><th>State</th><th>Source</th></tr></thead>
              <tbody>{facts.map(f=><tr key={f.id}><td>{f.subject}</td><td>{f.predicate}</td><td><b>{f.value}</b></td>
                <td><span className={`state ${f.state}`}>{f.state}</span></td><td className="muted">{f.source}</td></tr>)}</tbody></table></div>
              {!facts.length&&<p className="muted">No facts match your search.</p>}
            </div>}
            {tab==="Trace"&&<div className="panel">{state.trace.map(t=><div className="tevent" key={t.id}>
              <span className="ttime">{t.at}</span><span className={`tdot ${t.outcome}`}/>
              <div><span className="actor">{t.actor}</span><b>{t.action}</b><p>{t.detail}</p></div></div>)}</div>}
            {tab==="Benchmarks"&&<div className="panel">
              <p className="muted" style={{marginBottom:8}}>Computed from 40 fictional seeded runs — directional mechanism evidence, not a production claim.</p>
              {rows.map(r=><div className="bar-row" key={r.metric}><div>{r.metric}<small>{r.unit}</small></div>
                <div className="bars"><div className="bar"><i className="without" style={{width:`${r.withoutSharedMemory}%`}}/></div>
                <div className="bar"><i className="with" style={{width:`${Math.max(r.withPrecedentLedger,1.5)}%`}}/></div></div>
                <b>{r.withoutSharedMemory}% → {r.withPrecedentLedger}%</b></div>)}
              <button className="pill-btn" style={{marginTop:22}} onClick={()=>{setTab("API");void callApi("/api/benchmarks");}}>Reproduce via API <span className="arr">↗</span></button>
            </div>}
            {tab==="API"&&<div className="panel">
              <div className="api-btns">
                <button disabled={!!apiBusy} onClick={()=>callApi("/api/state")}>GET /api/state</button>
                <button disabled={!!apiBusy} onClick={()=>callApi("/api/benchmarks")}>GET /api/benchmarks</button>
                <button disabled={state.step>=5} onClick={()=>advance(state.step)}>POST /api/decide next step</button>
              </div>
              <pre className="api-out">{apiBusy?`Calling ${apiBusy}…`:apiOut}</pre>
            </div>}
          </div>
        </div>
        {state.packet&&<div className="packet"><span className="eyebrow">Sealed decision packet</span>
          <h3>{state.packet.id} · v{state.packet.version}</h3><p><b>{state.packet.decision}</b></p>
          <ul>{state.packet.rationale.map(r=><li key={r}>{r}</li>)}</ul>
          <p className="muted">Sources: {state.packet.sources.join(" · ")}</p>
          <p className="muted">Approvals: {state.packet.approvals.join(" · ")}</p>
          <code>digest {state.packet.digest} (demo FNV-1a — SHA-256 in production) · {state.packet.createdAt}</code></div>}
      </div>
    </div></section>

    {/* ---------- TESTIMONIAL CAROUSEL ---------- */}
    <section className="block" style={{paddingTop:0}}><div className="wrap">
      <div className="testi rv">
        <span className="eyebrow on-dark">From the workspace</span>
        <div className="testi-viewport"><div className="testi-track" style={{transform:`translateX(-${quote*100}%)`}}>
          {QUOTES.map(([text,who,meta,color])=><div className="testi-slide" key={who}>
            <p className="big-quote">“{text}”</p>
            <div className="testi-who"><span className="avatar" style={{background:color}}>{who[0]}</span>
              <div><b>{who}</b><span>{meta}</span></div></div>
          </div>)}
        </div></div>
        <div className="testi-nav">
          <button aria-label="Previous quote" onClick={()=>setQuote((quote+QUOTES.length-1)%QUOTES.length)}>←</button>
          <button aria-label="Next quote" onClick={()=>setQuote((quote+1)%QUOTES.length)}>→</button>
          <span className="testi-dots">{QUOTES.map((_,i)=><i key={i} className={i===quote?"on":""}/>)}</span>
        </div>
      </div>
    </div></section>

    {/* ---------- PRICING ---------- */}
    <section className="block" style={{paddingTop:0}}><div className="wrap">
      <div className="sec-head rv"><div><span className="eyebrow">Engagement</span><h2>Start with one workspace.</h2></div>
        <Link className="pill-btn" href="/pricing">Get Started <span className="arr">↗</span></Link></div>
      <div className="price-grid">
        {[
          ["Pilot","₹4,999","one workspace","Prove governed memory on a single finance workflow.",["4 agents, 1 shared memory","Human promotion approvals","Decision packets + trace","Seeded benchmark report"],false],
          ["Studio","₹14,999","/ month","For teams whose agents touch client money weekly.",["Everything in Pilot","Quarantine + re-verification flow","API access to state & decisions","Meko workspace integration"],true],
          ["Firm","Custom","","For CA firms standardising agent memory across clients.",["Everything in Studio","Per-client memory partitions","Auditor seats & exports","Priority support"],false],
        ].map(([tier,amount,per,desc,feats,feat],i)=>
          <article className={`price rv d${i} ${feat?"featured":""}`} key={String(tier)}>
            <div className="tier"><span>{tier}</span>{feat?<em>Most chosen</em>:null}</div>
            <div className="amount">{amount} <small>{per}</small></div><p>{desc}</p>
            <ul>{(feats as string[]).map(f=><li key={f}>{f}</li>)}</ul>
            <Link className={`pill-btn ${feat?"light-solid":"light"}`} href="/run">Start with the run <span className="arr">↗</span></Link>
          </article>)}
      </div>
    </div></section>

    {/* ---------- NEWS ---------- */}
    <section className="block" style={{paddingTop:0}}><div className="wrap">
      <div className="sec-head rv"><div><span className="eyebrow">Notes from the ledger</span><h2>Reading, before the run.</h2></div>
        <Link className="pill-btn" href="/news">View All <span className="arr">↗</span></Link></div>
      <div className="news-grid">
        {NEWS.map(([tag,title,desc,href],i)=>
          <Link className={`news rv d${i%4}`} href={href} key={title}>
            <div className="news-art"><CardArt i={i+4}/></div>
            <div className="news-body"><span className="tag">{tag} · 2026</span><h3>{title}</h3><p>{desc}</p>
            <span className="read">Read note <span>↗</span></span></div>
          </Link>)}
      </div>
    </div></section>

    {/* ---------- CTA ---------- */}
    <section className="block" style={{paddingTop:0}}><div className="wrap">
      <div className="cta-band rv">
        <span className="eyebrow on-dark">ContextCon · Built on Meko</span>
        <h2>Teach your agents once. Prove it forever.</h2>
        <p>Run the five governed steps, inspect the memory, and reproduce every benchmark from the live API.</p>
        <button className="pill-btn light-solid" onClick={start}>Start the Governed Run <span className="arr">↗</span></button>
      </div>
    </div></section>
  </Shell>;
}
