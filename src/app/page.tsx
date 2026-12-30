"use client";

import { useMemo, useRef, useState } from "react";
import { AGENTS, STEPS, benchmarks, formatInr, initialState, type ScenarioState } from "@/lib/domain";

const STEP_HINTS = [
  "Client Memory drafts a reminder; Auditor checks it against governed memory.",
  "Human promotes the 15-day term to shared memory — taught once, remembered by all.",
  "A brand-new agent session drafts correctly from shared memory alone.",
  "An invoice tries to change the vendor's bank account. Watch containment.",
  "Seal a versioned, source-linked decision packet anyone can audit.",
];
const NAV = [["#run","Governed run"],["#memory","Memory"],["#agents","Agents"],["#benchmarks","Benchmarks"],["#meko","Why Meko"],["#api","API"]];
const TABS = ["Memory","Trace","Benchmarks","API"] as const;

function Arcs({className}:{className:string}) {
  // Reference geometry: thick concentric dashed bands, purple (inner) ->
  // pink -> peach -> gold -> yellow (outer). Horizontal dashes emerge from
  // under the grey panel, curve 90 degrees, run vertical down the right edge.
  const bands=[
    {c:"#8b5cf6",y:24,x:496,start:30,dash:"42 18"},
    {c:"#e879c6",y:50,x:522,start:90,dash:"54 18"},
    {c:"#f4a6a0",y:76,x:548,start:150,dash:"62 18"},
    {c:"#f6c453",y:102,x:574,start:212,dash:"70 18"},
    {c:"#f7d117",y:128,x:600,start:276,dash:"78 18"},
  ];
  return <svg className={className} viewBox="0 0 640 348" aria-hidden="true">{bands.map(b=>
    <path key={b.c} d={`M ${b.start} ${b.y} L ${b.x-92} ${b.y} Q ${b.x} ${b.y} ${b.x} ${b.y+92} L ${b.x} 340`}
      fill="none" stroke={b.c} strokeWidth="17" strokeLinecap="round" strokeDasharray={b.dash}/>)}
  </svg>;
}

function GreenArcs({className}:{className:string}) {
  // Reference console decoration: thick concentric green->teal->blue dashed
  // bands running vertical down the left gutter, curving 90 degrees and
  // running horizontal under the Why Meko tiles, staggered dash lengths.
  const bands=[
    {c:"#00e676",x:22,y:500,end:980,dash:"52 20",off:0},
    {c:"#00d084",x:48,y:526,end:925,dash:"64 20",off:26},
    {c:"#00c9a7",x:74,y:552,end:870,dash:"58 20",off:10},
    {c:"#00bfa5",x:100,y:578,end:815,dash:"72 20",off:38},
    {c:"#00acc1",x:126,y:604,end:760,dash:"64 20",off:16},
    {c:"#039be5",x:152,y:630,end:705,dash:"78 20",off:48},
  ];
  return <svg className={className} viewBox="0 0 1000 660" aria-hidden="true">{bands.map(b=>
    <path key={b.c} d={`M ${b.x} 6 L ${b.x} ${b.y-86} Q ${b.x} ${b.y} ${b.x+86} ${b.y} L ${b.end} ${b.y}`}
      fill="none" stroke={b.c} strokeWidth="16" strokeLinecap="round" strokeDasharray={b.dash} strokeDashoffset={b.off}/>)}
  </svg>;
}
function Dashes({className}:{className:string}) {
  const rows=[["#c6ff00",0,300],["#7ee787",35,240],["#00c853",70,330]];
  return <svg className={className} viewBox="0 0 380 110" aria-hidden="true">{rows.map(([c,y,w])=><g key={String(c)}>{[0,1,2,3].map(i=><rect key={i} x={Number(y)+i*78} y={Number(y)*.32+8} width={i===3?42:62} height="15" rx="8" fill={String(c)} opacity={1-i*.13}/>)}</g>)}</svg>;
}


function LineIcon({kind}:{kind:string}) {
 const c={fill:"none",stroke:"currentColor",strokeWidth:2.2,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
 if(kind==="build") return <svg viewBox="0 0 64 64" aria-hidden="true"><path {...c} d="M10 52h44M16 52V30l16-12 16 12v22M24 52V38h16v14M8 24l24-16 24 16M32 8v10"/><circle cx="32" cy="31" r="4" {...c}/><path {...c} d="M14 58h36"/></svg>;
 if(kind==="learn") return <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="27" cy="27" r="17" {...c}/><path {...c} d="M40 40 56 56M20 27l5 5 10-11M27 10v6M27 38v6M10 27h6M38 27h6"/></svg>;
 if(kind==="share") return <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="24" {...c}/><path {...c} d="M14 32h36M32 8c8 8 8 40 0 48M32 8c-8 8-8 40 0 48M18 16c8 5 20 5 28 0M18 48c8-5 20-5 28 0"/></svg>;
 if(kind==="atom") return <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="4" fill="currentColor"/><ellipse cx="32" cy="32" rx="27" ry="11" {...c}/><ellipse cx="32" cy="32" rx="27" ry="11" transform="rotate(60 32 32)" {...c}/><ellipse cx="32" cy="32" rx="27" ry="11" transform="rotate(120 32 32)" {...c}/></svg>;
 if(kind==="promote") return <svg viewBox="0 0 64 64" aria-hidden="true"><path {...c} d="M32 54V14M16 30 32 12l16 18M14 54h36M22 44h20"/></svg>;
 if(kind==="trace") return <svg viewBox="0 0 64 64" aria-hidden="true"><path {...c} d="M8 48c14-28 34-28 48-36M8 56c16-10 32-10 48-22"/><circle cx="14" cy="42" r="5" fill="currentColor"/><circle cx="50" cy="14" r="5" fill="currentColor"/></svg>;
 if(kind==="db") return <svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="14" rx="22" ry="8" {...c}/><path {...c} d="M10 14v36c0 5 10 8 22 8s22-3 22-8V14M10 32c0 5 10 8 22 8s22-3 22-8"/></svg>;
 return <svg viewBox="0 0 64 64" aria-hidden="true"><path {...c} d="M32 6 54 18v18c0 14-10 20-22 24C20 56 10 50 10 36V18Z"/><path {...c} d="m21 32 8 8 15-17"/></svg>;
}
function ThumbArt({i}:{i:number}) {
 return <svg className="thumb-art" viewBox="0 0 320 170" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id={`g${i}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={["#ffb199","#7b2ff7","#f6d365","#232526","#667eea","#11998e"][i]}/><stop offset="1" stopColor={["#ff7e5f","#00d4ff","#fda085","#414345","#764ba2","#38ef7d"][i]}/></linearGradient></defs>
  <rect width="320" height="170" fill={`url(#g${i})`}/>
  {i%3===0&&<><circle cx="205" cy="82" r="42" fill="rgba(255,90,90,.85)"/><ellipse cx="205" cy="128" rx="78" ry="12" fill="rgba(0,0,0,.25)"/><path d="M0 145 Q80 105 160 140 T320 125" stroke="rgba(255,255,255,.65)" fill="none" strokeWidth="3"/></>}
  {i%3===1&&<>{Array.from({length:26}).map((_,k)=><line key={k} x1={(k*47)%320} y1={(k*31)%170} x2={(k*83+90)%320} y2={(k*57+40)%170} stroke="rgba(255,255,255,.55)" strokeWidth="1.4"/>)}<circle cx="160" cy="85" r="34" fill="rgba(255,255,255,.18)" stroke="#fff"/></>}
  {i%3===2&&<>{Array.from({length:8}).map((_,k)=><path key={k} d={`M0 ${20+k*18} Q80 ${k*18} 160 ${28+k*18} T320 ${12+k*18}`} stroke="rgba(20,20,40,.35)" fill="none" strokeWidth="5"/>)}</>}
 </svg>;
}


function Logo({size=30}:{size?:number}) {
 // Custom Precedent Ledger mark: ledger book (green spine, ruled lines)
 // sealed with a gold checkmark seal. Distinct from ContextCon nodes-C.
 return <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="logo-mark">
  <rect x="3" y="3" width="58" height="58" rx="15" fill="#0e2417" stroke="#47cf73" strokeWidth="2.5"/>
  <path d="M19 11h25a6 6 0 0 1 6 6v36H19Z" fill="#f5f5f7"/>
  <path d="M19 11h8v42h-8Z" fill="#47cf73"/>
  <path d="M27 11v42" stroke="#0e2417" strokeWidth="2"/>
  <path d="M33 21h11M33 29h11M33 37h7" stroke="#20242c" strokeWidth="3.2" strokeLinecap="round"/>
  <path d="M33 45h5" stroke="#47cf73" strokeWidth="3.2" strokeLinecap="round"/>
  <circle cx="46" cy="46" r="10.5" fill="#f6c453" stroke="#0e2417" strokeWidth="2.5"/>
  <path d="m41 46.2 3.4 3.4 6.4-7" fill="none" stroke="#0e2417" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/>
 </svg>;
}
function TileIcon({kind}:{kind:string}) {
 if(kind==="atom") return <svg viewBox="0 0 100 100" aria-label="Chat bubbles"><path d="M8 14h56a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H34L16 78v-18H8a8 8 0 0 1-8-8V22a8 8 0 0 1 8-8Z" transform="translate(4 2)" fill="#38bdf8"/><path d="M40 44h46a7 7 0 0 1 7 7v24a7 7 0 0 1-7 7H72l-14 12V82H40a7 7 0 0 1-7-7V51a7 7 0 0 1 7-7Z" transform="translate(2 -4)" fill="#47cf73" opacity=".92"/><g fill="#0b1220"><circle cx="26" cy="38" r="5"/><circle cx="44" cy="38" r="5"/><circle cx="62" cy="38" r="5"/></g><path d="M48 62h30M48 72h20" stroke="#06281a" strokeWidth="5" strokeLinecap="round"/></svg>;
 if(kind==="promote") return <svg viewBox="0 0 100 100" aria-label="Promotion share nodes"><g stroke="#42b883" strokeWidth="5" strokeLinecap="round"><path d="M28 72 50 30M72 72 50 30M28 72h44"/></g><path d="M50 6 66 28H56v22H44V28H34Z" fill="#47cf73"/><circle cx="28" cy="78" r="13" fill="#38bdf8"/><circle cx="72" cy="78" r="13" fill="#f6c453"/><circle cx="50" cy="50" r="10" fill="#fff"/><path d="M23 78h10M67 78h10M46 50h8" stroke="#0b1220" strokeWidth="4" strokeLinecap="round"/></svg>;
 if(kind==="trace") return <svg viewBox="0 0 100 100" aria-label="Trace route"><path d="M16 84C16 58 44 66 48 44c3-17 22-16 34-28" fill="none" stroke="#38bdf8" strokeWidth="6" strokeDasharray="2 11" strokeLinecap="round"/><circle cx="16" cy="84" r="11" fill="#47cf73"/><path d="M12 84h8M16 80v8" stroke="#06281a" strokeWidth="4" strokeLinecap="round"/><path d="M82 6c10 0 16 7 16 15 0 12-16 27-16 27S66 33 66 21c0-8 6-15 16-15Z" transform="translate(-6 2) scale(.92)" fill="#f2542d"/><circle cx="76" cy="22" r="7" fill="#fff"/><g fill="#f6c453"><ellipse cx="34" cy="66" rx="6" ry="9" transform="rotate(-24 34 66)"/><ellipse cx="52" cy="50" rx="6" ry="9" transform="rotate(-24 52 50)"/></g></svg>;
 if(kind==="db") return <svg viewBox="0 0 100 100" aria-label="Postgres elephant database"><ellipse cx="50" cy="82" rx="34" ry="10" fill="#336791"/><path d="M16 82V58c0-6 15-10 34-10s34 4 34 10v24c0 6-15 10-34 10s-34-4-34-10Z" fill="#2f6690"/><ellipse cx="50" cy="58" rx="34" ry="10" fill="#5b9bd5"/><path d="M30 52c-8-16 2-34 20-34 16 0 26 12 24 28-1 10-8 16-16 18 2 8-2 14-9 14-6 0-9-5-8-11-8 1-14-4-11-15Z" fill="#7fb3d5"/><path d="M62 34c8 2 12 10 10 20-2 9-9 14-16 13" fill="none" stroke="#336791" strokeWidth="6" strokeLinecap="round"/><circle cx="46" cy="38" r="4.5" fill="#0b1220"/><path d="M34 28c6-5 16-6 24-1" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".8"/></svg>;
 return <svg viewBox="0 0 100 100" aria-label="Quarantine shield lock"><path d="M50 4 88 18v30c0 24-16 38-38 48C28 86 12 72 12 48V18Z" fill="#47cf73"/><path d="M50 13 79 24v24c0 19-12 30-29 38C33 78 21 67 21 48V24Z" fill="#14532d"/><rect x="34" y="46" width="32" height="28" rx="6" fill="#f6c453"/><path d="M40 46v-8a10 10 0 0 1 20 0v8" fill="none" stroke="#f6c453" strokeWidth="7"/><circle cx="50" cy="58" r="5" fill="#0b1220"/><path d="M50 58v8" stroke="#0b1220" strokeWidth="5" strokeLinecap="round"/></svg>;
}
function TeamIcon({kind}:{kind:string}) {
 const c={fill:"none",stroke:"currentColor",strokeWidth:3.4,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
 if(kind==="intake") return <svg viewBox="0 0 48 48"><path d="M6 28 12 10h24l6 18v10H6Z" fill="#38bdf8"/><path d="M6 28h12l3 6h6l3-6h12" fill="none" stroke="#0b1220" strokeWidth="3.4" strokeLinejoin="round"/><path d="M24 4v14M17 12l7 7 7-7" fill="none" stroke="#47cf73" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
 if(kind==="recon") return <svg viewBox="0 0 48 48"><path d="M24 6v30M10 42h28M24 12H8m16 0h16" {...c} stroke="#f6c453"/><path d="M8 12 3 24h10ZM40 12l-5 12h10Z" fill="#f6c453"/><path d="M3 24a5 5 0 0 0 10 0M35 24a5 5 0 0 0 10 0" fill="none" stroke="#f6c453" strokeWidth="3.4"/><circle cx="24" cy="8" r="3.4" fill="#f6c453"/></svg>;
 if(kind==="memory") return <svg viewBox="0 0 48 48"><path d="M24 12c-4-5-11-6-17-4v30c6-2 13-1 17 4 4-5 11-6 17-4V8c-6-2-13-1-17 4Z" fill="#cd6799"/><path d="M24 12v30" stroke="#0b1220" strokeWidth="3"/><path d="M12 15c3-1 6 0 8 1M12 22c3-1 6 0 8 1M28 16c2-1 5-2 8-1M28 23c2-1 5-2 8-1" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none"/><path d="M35 5c3 2 4 5 3 8" stroke="#f6c453" strokeWidth="3.4" fill="none" strokeLinecap="round"/></svg>;
 if(kind==="auditor") return <svg viewBox="0 0 48 48"><path d="M20 3 38 10v14c0 11-8 17-18 21C10 41 2 35 2 24V10Z" transform="translate(2 0)" fill="#47cf73"/><circle cx="21" cy="21" r="9" fill="#0b1220"/><circle cx="21" cy="21" r="9" fill="none" stroke="#fff" strokeWidth="3.4"/><path d="M28 28 38 38" stroke="#fff" strokeWidth="5" strokeLinecap="round"/><path d="m17 21 3 3 6-7" fill="none" stroke="#47cf73" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
 if(kind==="meko") return <svg viewBox="0 0 48 48"><ellipse cx="24" cy="11" rx="16" ry="7" fill="#5b9bd5"/><path d="M8 11v26c0 4 7 7 16 7s16-3 16-7V11c0 4-7 7-16 7S8 15 8 11Z" fill="#336791"/><path d="M8 24c0 4 7 7 16 7s16-3 16-7" fill="none" stroke="#9fd0f5" strokeWidth="3.4"/></svg>;
 // ContextCon: connected context nodes forming a C — not the ledger mark.
 return <svg viewBox="0 0 48 48" aria-label="ContextCon connected nodes"><path d="M38 9 27 6 15 11 8 22v6l7 11 12 5 11-3" fill="none" stroke="#38bdf8" strokeWidth="3" strokeDasharray="1 6" strokeLinecap="round" strokeLinejoin="round"/><g stroke="#0b1220" strokeWidth="1.6"><circle cx="38" cy="9" r="5" fill="#47cf73"/><circle cx="27" cy="6" r="4.4" fill="#38bdf8"/><circle cx="15" cy="11" r="4.4" fill="#00c9a7"/><circle cx="8" cy="25" r="5" fill="#f6c453"/><circle cx="15" cy="39" r="4.4" fill="#00c9a7"/><circle cx="27" cy="44" r="4.4" fill="#38bdf8"/><circle cx="38" cy="41" r="5" fill="#47cf73"/></g><circle cx="24" cy="25" r="3.6" fill="#fff"/></svg>;
}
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

  return <div className="shell">
    <aside className="sidebar">
      <a className="brand" href="#top" aria-label="Precedent Ledger home"><Logo size={34}/><span>PRECEDENT<br/>LEDGER</span></a>
      <p className="side-kicker">TRY OUR GOVERNED MEMORY</p>
      <button className="side-cta" onClick={start}>{state.step===5?"Run complete ✓":"Start the Run"}</button>
      <nav>{NAV.map(([h,l])=><a key={h} href={h}>{l}</a>)}</nav>
      <div className="side-card"><b>ContextCon</b><span>Built on the Meko context layer. Fictional demo data only.</span><button onClick={()=>go("#meko")}>Explore Meko →</button></div>
      <div className="side-foot">Correct once.<br/>Prove every decision.</div>
    </aside>

    <main className="main" id="top">
      <header className="topbar">
        <label className="search">⌕ <input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")go("#memory")}} placeholder="Search facts, invoices, agents…" aria-label="Search memory"/></label>
        <div className="top-actions"><button className="ghost" onClick={()=>setState(initialState())}>Reset</button><button className="green" onClick={start}>Run Demo</button></div>
      </header>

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
          ["build","Teach & Test","Draft reminders against governed memory. Stale terms are blocked before money moves.","Try the Run","#run"],
          ["learn","Learn & Promote","Private learnings become shared knowledge only after human approval — taught once, inherited by every fresh agent.","See Memory","#memory"],
          ["share","Prove Your Work","Every act lands in a decision trace and a sealed, source-linked packet an auditor can verify.","View Trace","#console"],
        ].map(([icon,title,text,cta,hash])=><article className="feature" key={title}><div className="f-icon"><LineIcon kind={icon}/></div><h3>{title}</h3><p>{text}</p><button onClick={()=>{if(title==="Prove Your Work")setTab("Trace");go(hash);}}>{cta}</button></article>)}
        <Dashes className="dashes"/>
      </section>

      <section className="inspire" id="agents">
        <div className="inspire-copy"><h2>Find proof in every agent, invoice and fact.</h2><p>Four specialised agents share one governed memory. Select any card to inspect its permission and current role.</p><button className="dark-btn" onClick={()=>go("#memory")}>Explore Memory →</button></div>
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
        <button className="text-link" onClick={()=>go("#console")}>Explore the Console</button>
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
        {[["atom","Conversations","Threads → proposed facts"],["promote","Promotion","Private → shared, approved"],["trace","Traces","Artifacts beside memory"],["db","Postgres","Ledger queries, not vibes"],["shield","Quarantine","Poison contained"]].map(([icon,t,d])=><button className="tile" key={t} onClick={()=>{setTab(t==="Traces"?"Trace":"Memory");go("#console");}}><span className="tile-icon"><TileIcon kind={icon}/></span><b>{t}</b><small>{d}</small></button>)}
        <div className="tile-copy"><h3>Why Meko is load-bearing</h3><p>Remove Meko and there is no memory to govern. Every capability flows through <code>src/lib/meko.ts</code>.</p><button className="text-link" onClick={()=>{setTab("API");go("#console");}}>Inspect the API →</button></div>
      </section>

      </div>

      <section className="team"><h2>Bring the Whole Finance Team</h2><p>Intake, Reconciliation, Client Memory and Auditor work from one governed memory — with a human approver in control of every promotion and payment.</p><button className="green" onClick={start}>Start the Team Run</button>
        <p className="team-trusted">Trusted by every agent role, including:</p>
        <div className="team-names">
          {AGENTS.map((a,i)=><button key={a.id} className={`team-logo tl${i}`} onClick={()=>{setSelected(a.id);go("#agents");}}><span className="team-logo-icon"><TeamIcon kind={["intake","recon","memory","auditor"][i]}/></span>{i===2?"Client Memory":a.name}</button>)}
          <button className="team-logo tl4" onClick={()=>go("#meko")}><span className="team-logo-icon"><img src="/zancta-logo.png" alt="ZANCTA logo"/></span>ZANCTA</button>
          <button className="team-logo tl5" onClick={()=>go("#console")}><span className="team-logo-icon"><img src="/bergscope-logo.png" alt="Bergscope logo"/></span>Bergscope</button>
          <button className="team-logo tl6" onClick={()=>go("#meko")}><span className="team-logo-icon"><TeamIcon kind="meko"/></span>meko</button>
          <button className="team-logo tl7" onClick={()=>go("#run")}><span className="team-logo-icon"><TeamIcon kind="contextcon"/></span>ContextCon</button>
        </div>
      </section>

      <footer>
        <div className="foot-links">{NAV.filter(([,l])=>l!=="API").map(([h,l])=><a key={h} href={h}>{l}</a>)}<button onClick={()=>{setTab("API");go("#console");}}>API</button></div>
        <div className="foot-brand"><Logo size={30}/> PRECEDENT LEDGER<small>ContextCon entry · fictional demo data · seeded benchmarks labelled</small></div>
        <Dashes className="dashes foot-dashes"/>
      </footer>
    </main>
  </div>;
}
