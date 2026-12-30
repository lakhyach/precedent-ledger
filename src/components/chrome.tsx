"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Marquee } from "./motion";

export const NAV = [["/run","Governed run"],["/memory","Memory"],["/agents","Agents"],["/benchmarks","Benchmarks"],["/why-meko","Why Meko"],["/api","API"]] as const;

export function Arcs({className}:{className:string}) {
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

export function GreenArcs({className}:{className:string}) {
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
export function Dashes({className}:{className:string}) {
  const rows=[["#c6ff00",0,300],["#7ee787",35,240],["#00c853",70,330]];
  return <svg className={className} viewBox="0 0 380 110" aria-hidden="true">{rows.map(([c,y,w])=><g key={String(c)}>{[0,1,2,3].map(i=><rect key={i} x={Number(y)+i*78} y={Number(y)*.32+8} width={i===3?42:62} height="15" rx="8" fill={String(c)} opacity={1-i*.13}/>)}</g>)}</svg>;
}


export function LineIcon({kind}:{kind:string}) {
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
export function ThumbArt({i}:{i:number}) {
 return <svg className="thumb-art" viewBox="0 0 320 170" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id={`g${i}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={["#ffb199","#7b2ff7","#f6d365","#232526","#667eea","#11998e"][i]}/><stop offset="1" stopColor={["#ff7e5f","#00d4ff","#fda085","#414345","#764ba2","#38ef7d"][i]}/></linearGradient></defs>
  <rect width="320" height="170" fill={`url(#g${i})`}/>
  {i%3===0&&<><circle cx="205" cy="82" r="42" fill="rgba(255,90,90,.85)"/><ellipse cx="205" cy="128" rx="78" ry="12" fill="rgba(0,0,0,.25)"/><path d="M0 145 Q80 105 160 140 T320 125" stroke="rgba(255,255,255,.65)" fill="none" strokeWidth="3"/></>}
  {i%3===1&&<>{Array.from({length:26}).map((_,k)=><line key={k} x1={(k*47)%320} y1={(k*31)%170} x2={(k*83+90)%320} y2={(k*57+40)%170} stroke="rgba(255,255,255,.55)" strokeWidth="1.4"/>)}<circle cx="160" cy="85" r="34" fill="rgba(255,255,255,.18)" stroke="#fff"/></>}
  {i%3===2&&<>{Array.from({length:8}).map((_,k)=><path key={k} d={`M0 ${20+k*18} Q80 ${k*18} 160 ${28+k*18} T320 ${12+k*18}`} stroke="rgba(20,20,40,.35)" fill="none" strokeWidth="5"/>)}</>}
 </svg>;
}


export function Logo({size=30}:{size?:number}) {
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
export function TileIcon({kind}:{kind:string}) {
 if(kind==="atom") return <svg viewBox="0 0 100 100" aria-label="Chat bubbles"><path d="M8 14h56a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H34L16 78v-18H8a8 8 0 0 1-8-8V22a8 8 0 0 1 8-8Z" transform="translate(4 2)" fill="#38bdf8"/><path d="M40 44h46a7 7 0 0 1 7 7v24a7 7 0 0 1-7 7H72l-14 12V82H40a7 7 0 0 1-7-7V51a7 7 0 0 1 7-7Z" transform="translate(2 -4)" fill="#47cf73" opacity=".92"/><g fill="#0b1220"><circle cx="26" cy="38" r="5"/><circle cx="44" cy="38" r="5"/><circle cx="62" cy="38" r="5"/></g><path d="M48 62h30M48 72h20" stroke="#06281a" strokeWidth="5" strokeLinecap="round"/></svg>;
 if(kind==="promote") return <svg viewBox="0 0 100 100" aria-label="Promotion share nodes"><g stroke="#42b883" strokeWidth="5" strokeLinecap="round"><path d="M28 72 50 30M72 72 50 30M28 72h44"/></g><path d="M50 6 66 28H56v22H44V28H34Z" fill="#47cf73"/><circle cx="28" cy="78" r="13" fill="#38bdf8"/><circle cx="72" cy="78" r="13" fill="#f6c453"/><circle cx="50" cy="50" r="10" fill="#fff"/><path d="M23 78h10M67 78h10M46 50h8" stroke="#0b1220" strokeWidth="4" strokeLinecap="round"/></svg>;
 if(kind==="trace") return <svg viewBox="0 0 100 100" aria-label="Trace route"><path d="M16 84C16 58 44 66 48 44c3-17 22-16 34-28" fill="none" stroke="#38bdf8" strokeWidth="6" strokeDasharray="2 11" strokeLinecap="round"/><circle cx="16" cy="84" r="11" fill="#47cf73"/><path d="M12 84h8M16 80v8" stroke="#06281a" strokeWidth="4" strokeLinecap="round"/><path d="M82 6c10 0 16 7 16 15 0 12-16 27-16 27S66 33 66 21c0-8 6-15 16-15Z" transform="translate(-6 2) scale(.92)" fill="#f2542d"/><circle cx="76" cy="22" r="7" fill="#fff"/><g fill="#f6c453"><ellipse cx="34" cy="66" rx="6" ry="9" transform="rotate(-24 34 66)"/><ellipse cx="52" cy="50" rx="6" ry="9" transform="rotate(-24 52 50)"/></g></svg>;
 if(kind==="db") return <svg viewBox="0 0 100 100" aria-label="Postgres elephant database"><ellipse cx="50" cy="82" rx="34" ry="10" fill="#336791"/><path d="M16 82V58c0-6 15-10 34-10s34 4 34 10v24c0 6-15 10-34 10s-34-4-34-10Z" fill="#2f6690"/><ellipse cx="50" cy="58" rx="34" ry="10" fill="#5b9bd5"/><path d="M30 52c-8-16 2-34 20-34 16 0 26 12 24 28-1 10-8 16-16 18 2 8-2 14-9 14-6 0-9-5-8-11-8 1-14-4-11-15Z" fill="#7fb3d5"/><path d="M62 34c8 2 12 10 10 20-2 9-9 14-16 13" fill="none" stroke="#336791" strokeWidth="6" strokeLinecap="round"/><circle cx="46" cy="38" r="4.5" fill="#0b1220"/><path d="M34 28c6-5 16-6 24-1" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".8"/></svg>;
 return <svg viewBox="0 0 100 100" aria-label="Quarantine shield lock"><path d="M50 4 88 18v30c0 24-16 38-38 48C28 86 12 72 12 48V18Z" fill="#47cf73"/><path d="M50 13 79 24v24c0 19-12 30-29 38C33 78 21 67 21 48V24Z" fill="#14532d"/><rect x="34" y="46" width="32" height="28" rx="6" fill="#f6c453"/><path d="M40 46v-8a10 10 0 0 1 20 0v8" fill="none" stroke="#f6c453" strokeWidth="7"/><circle cx="50" cy="58" r="5" fill="#0b1220"/><path d="M50 58v8" stroke="#0b1220" strokeWidth="5" strokeLinecap="round"/></svg>;
}
export function TeamIcon({kind}:{kind:string}) {
 const c={fill:"none",stroke:"currentColor",strokeWidth:3.4,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
 if(kind==="intake") return <svg viewBox="0 0 48 48"><path d="M6 28 12 10h24l6 18v10H6Z" fill="#38bdf8"/><path d="M6 28h12l3 6h6l3-6h12" fill="none" stroke="#0b1220" strokeWidth="3.4" strokeLinejoin="round"/><path d="M24 4v14M17 12l7 7 7-7" fill="none" stroke="#47cf73" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
 if(kind==="recon") return <svg viewBox="0 0 48 48"><path d="M24 6v30M10 42h28M24 12H8m16 0h16" {...c} stroke="#f6c453"/><path d="M8 12 3 24h10ZM40 12l-5 12h10Z" fill="#f6c453"/><path d="M3 24a5 5 0 0 0 10 0M35 24a5 5 0 0 0 10 0" fill="none" stroke="#f6c453" strokeWidth="3.4"/><circle cx="24" cy="8" r="3.4" fill="#f6c453"/></svg>;
 if(kind==="memory") return <svg viewBox="0 0 48 48"><path d="M24 12c-4-5-11-6-17-4v30c6-2 13-1 17 4 4-5 11-6 17-4V8c-6-2-13-1-17 4Z" fill="#cd6799"/><path d="M24 12v30" stroke="#0b1220" strokeWidth="3"/><path d="M12 15c3-1 6 0 8 1M12 22c3-1 6 0 8 1M28 16c2-1 5-2 8-1M28 23c2-1 5-2 8-1" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none"/><path d="M35 5c3 2 4 5 3 8" stroke="#f6c453" strokeWidth="3.4" fill="none" strokeLinecap="round"/></svg>;
 if(kind==="auditor") return <svg viewBox="0 0 48 48"><path d="M20 3 38 10v14c0 11-8 17-18 21C10 41 2 35 2 24V10Z" transform="translate(2 0)" fill="#47cf73"/><circle cx="21" cy="21" r="9" fill="#0b1220"/><circle cx="21" cy="21" r="9" fill="none" stroke="#fff" strokeWidth="3.4"/><path d="M28 28 38 38" stroke="#fff" strokeWidth="5" strokeLinecap="round"/><path d="m17 21 3 3 6-7" fill="none" stroke="#47cf73" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
 if(kind==="meko") return <svg viewBox="0 0 48 48"><ellipse cx="24" cy="11" rx="16" ry="7" fill="#5b9bd5"/><path d="M8 11v26c0 4 7 7 16 7s16-3 16-7V11c0 4-7 7-16 7S8 15 8 11Z" fill="#336791"/><path d="M8 24c0 4 7 7 16 7s16-3 16-7" fill="none" stroke="#9fd0f5" strokeWidth="3.4"/></svg>;
 // ContextCon: connected context nodes forming a C — not the ledger mark.
 return <svg viewBox="0 0 48 48" aria-label="ContextCon connected nodes"><path d="M38 9 27 6 15 11 8 22v6l7 11 12 5 11-3" fill="none" stroke="#38bdf8" strokeWidth="3" strokeDasharray="1 6" strokeLinecap="round" strokeLinejoin="round"/><g stroke="#0b1220" strokeWidth="1.6"><circle cx="38" cy="9" r="5" fill="#47cf73"/><circle cx="27" cy="6" r="4.4" fill="#38bdf8"/><circle cx="15" cy="11" r="4.4" fill="#00c9a7"/><circle cx="8" cy="25" r="5" fill="#f6c453"/><circle cx="15" cy="39" r="4.4" fill="#00c9a7"/><circle cx="27" cy="44" r="4.4" fill="#38bdf8"/><circle cx="38" cy="41" r="5" fill="#47cf73"/></g><circle cx="24" cy="25" r="3.6" fill="#fff"/></svg>;
}

export function Shell({children,query,setQuery,onReset,onStart,startLabel}:{children:React.ReactNode;query?:string;setQuery?:(v:string)=>void;onReset?:()=>void;onStart?:()=>void;startLabel?:string}) {
  const pathname=usePathname(); const router=useRouter();
  const [localQ,setLocalQ]=useState("");
  const q=query??localQ; const setQ=setQuery??setLocalQ;
  const start=onStart??(()=>router.push("/run"));
  const reset=onReset??(()=>router.push("/run"));
  return <div className="shell">
    <aside className="sidebar">
      <Link className="brand" href="/" aria-label="Precedent Ledger home"><Logo size={34}/><span>PRECEDENT<br/>LEDGER</span></Link>
      <p className="side-kicker">TRY OUR GOVERNED MEMORY</p>
      <button className="side-cta" onClick={start}>{startLabel??"Start the Run"}</button>
      <nav>{NAV.map(([h,l])=><Link key={h} href={h} className={pathname===h?"nav-active":""} aria-current={pathname===h?"page":undefined}>{l}</Link>)}</nav>
      <div className="side-card"><b>ContextCon</b><span>Built on the Meko context layer. Fictional demo data only.</span><Link href="/why-meko" className="side-card-link">Explore Meko →</Link></div>
      <div className="side-foot">Correct once.<br/>Prove every decision.</div>
    </aside>
    <main className="main" id="top">
      <header className="topbar">
        <label className="search">⌕ <input value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")router.push(`/memory?q=${encodeURIComponent(q)}`)}} placeholder="Search facts, invoices, agents…" aria-label="Search memory"/></label>
        <div className="top-actions"><button className="ghost" onClick={reset}>Reset</button><button className="green" onClick={start}>Run Demo</button></div>
      </header>
      {children}
      <Marquee/>
      <footer>
        <div className="foot-links">{NAV.map(([h,l])=><Link key={h} href={h}>{l}</Link>)}</div>
        <div className="foot-brand"><Logo size={30}/> PRECEDENT LEDGER<small>ContextCon entry · fictional demo data · seeded benchmarks labelled</small></div>
        <Dashes className="dashes foot-dashes"/>
      </footer>
    </main>
  </div>;
}

export function PageHero({kicker,title,sub,cta,ctaHref}:{kicker:string;title:string;sub:string;cta?:string;ctaHref?:string}) {
  return <section className="page-hero"><div className="hero-copy"><div className="hero-logo"><Logo size={46}/></div><p className="side-kicker">{kicker}</p><h1>{title}</h1><p>{sub}</p>{cta&&ctaHref&&<Link className="green big page-cta" href={ctaHref}>{cta}</Link>}<span className="hero-note">Fictional workspace · Kaveri Studio · Northbeam Traders</span></div><Arcs className="arcs page-arcs"/></section>;
}
