"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export const NAV = [["/about","About"],["/agents","Team"],["/case-studies","Case Studies"],["/news","News"],["/run","Run"],["/pricing","Pricing"]] as const;
/** 40 unique content-matched images, each used exactly once. Pexels source
 *  requested at w=3840 (4K width); founder portrait is Lakhyajit's real GitHub headshot. */
const px=(id:number)=>`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=3840`;
export const PHOTO_META:{src:string;alt:string}[]=[
 {src:px(36172992),alt:"Opulent classical library with floor-to-ceiling bookshelves and ornate woodwork"},
 {src:px(30740370),alt:"Grand classical library hall with chandelier and marble staircase"},
 {src:px(7688191),alt:"Two people pointing at the numbers on an invoice"},
 {src:px(7821472),alt:"Credit card on top of financial application papers"},
 {src:px(18725623),alt:"Classical archive doorway beneath a domed ceiling"},
 {src:px(7688524),alt:"Hands using a calculator beside a company invoice"},
 {src:px(3861957),alt:"Laptop displaying a data analytics graph"},
 {src:px(21939008),alt:"Multi-level library with spiral staircase and shared shelves"},
 {src:px(3860451),alt:"Tall shelves of antique leather-bound books with a ladder"},
 {src:px(33175669),alt:"Calculator, pen and financial report on a wooden desk"},
 {src:px(3184338),alt:"Professionals discussing strategy in a modern office meeting"},
 {src:px(7580648),alt:"Business team meeting around a table in a modern office"},
 {src:"https://github.com/lakhyach.png?size=800",alt:"Lakhyajit Changmai, founder and human approver"},
 {src:px(8296970),alt:"Accountant analysing financial documents with a calculator"},
 {src:px(8297220),alt:"Accountant calculating finances from documents at a desk"},
 {src:px(7654590),alt:"Hands using a calculator surrounded by documents and notes"},
 {src:px(8296984),alt:"Hands using a calculator on a desk with stationery"},
 {src:px(7926674),alt:"Past-due financial documents on a wooden table"},
 {src:px(7580757),alt:"Calculator and charts on a wooden office desk"},
 {src:px(6289024),alt:"Credit card and smartphone beside debtor documents"},
 {src:px(5324960),alt:"Professionals talking through a decision in a conference hall"},
 {src:px(16058010),alt:"Quiet library aisle between tall bookshelves"},
 {src:px(18298082),alt:"Antique book spines with handwritten archive labels"},
 {src:px(7821463),alt:"Credit card authorisation form on a wooden desk"},
 {src:px(5466250),alt:"Laptop displaying business analytics and revenue charts"},
 {src:px(10816120),alt:"Programming code in a dark editor"},
 {src:px(21823088),alt:"Classical staircase rising toward arched windows"},
 {src:px(6424583),alt:"Monitor displaying lines of programming code"},
 {src:px(7652241),alt:"Business team joining hands in a modern office"},
 {src:px(8970693),alt:"Pricing formula document beside a laptop and calculator"},
 {src:px(7643760),alt:"Colleagues in conversation during a meeting"},
 {src:px(5833747),alt:"Multiple monitors displaying charts and data analysis"},
 {src:px(546819),alt:"Programming code displayed across computer screens"},
 {src:px(7109314),alt:"Laptop with financial graphs beside documents"},
 {src:px(35639340),alt:"Long classical corridor with marble columns"},
 {src:px(36329791),alt:"Carved classical column capital in stone"},
 {src:px(14819808),alt:"Vintage books on wooden library shelves"},
 {src:px(5691263),alt:"Classical bank building illuminated at night"},
 {src:px(18665383),alt:"Warm classical interior with columns and glass doors"},
 {src:px(7057680),alt:"Circular multi-level library of shared bookshelves"},
 {src:px(590041),alt:"Magnifying glass over audit documents and charts"},
 {src:px(265087),alt:"Analytics dashboard with efficiency graphs on a laptop"},
];
export const PHOTOS=PHOTO_META.map(p=>p.src);
/** Responsive delivery: 4K source stays available, browsers pick a sane size. */
export function photoSrcSet(src:string):string|undefined {
  if(!src.includes("images.pexels.com")) return undefined;
  return [960,1440,1920,3840].map(w=>`${src.replace("w=3840",`w=${w}`)} ${w}w`).join(", ");
}

export function RollLink({href,label,active}:{href:string;label:string;active?:boolean}) {
  return <Link href={href} className={`roll ${active?"active":""}`} data-label={label} aria-current={active?"page":undefined}>{label}</Link>;
}
function FootLink({href,label,external=false}:{href:string;label:string;external?:boolean}) {
  return external
    ? <a className="foot-link roll" data-label={label} href={href} target="_blank" rel="noreferrer">{label}</a>
    : <Link className="foot-link roll" data-label={label} href={href}>{label}</Link>;
}

/** Module-level cache so the Memory count never flickers back to a placeholder on navigation. */
let cachedMemoryCount:number|null=null;

export function Shell({children,darkHero=false}:{children:React.ReactNode;query?:string;setQuery?:(v:string)=>void;darkHero?:boolean}) {
  const pathname=usePathname();
  const [menu,setMenu]=useState(false);
  const [memoryCount,setMemoryCount]=useState<number|null>(cachedMemoryCount);
  useEffect(()=>{setMenu(false);},[pathname]);
  useEffect(()=>{let live=true;
    fetch("/api/state").then(r=>r.ok?r.json():Promise.reject()).then(d=>{
      const n=d?.memoryCount ?? d?.state?.facts?.length;
      if(live&&typeof n==="number"){cachedMemoryCount=n;setMemoryCount(n);}
    }).catch(()=>{});
    return()=>{live=false;};
  },[pathname]);
  const memoryLabel=memoryCount===null?"Memory":`Memory (${memoryCount})`;
  return <>
    <header className={`topnav ${darkHero?"on-dark":""} ${menu?"menu-open":""}`}>
      <div className="topnav-in">
        <Link className="brand" href="/" aria-label="Precedent Ledger home">Precedent Ledger<i>.</i></Link>
        <nav className="nav-links" aria-label="Primary">
          {NAV.map(([h,l])=><RollLink key={h} href={h} label={l} active={pathname===h}/>)}
        </nav>
        <div className="nav-right">
          <RollLink href="/memory" label={memoryLabel} active={pathname==="/memory"}/>
          <RollLink href="/contact" label="Contact" active={pathname==="/contact"}/>
        </div>
        <button className={`burger ${menu?"open":""}`} aria-label={menu?"Close menu":"Open menu"} aria-expanded={menu} onClick={()=>setMenu(!menu)}><span/><span/><span/></button>
      </div>
      {menu&&<nav className="mobile-menu" aria-label="Mobile">
        {[...NAV,["/memory",memoryLabel],["/benchmarks","Benchmarks"],["/why-meko","Why Meko"],["/api","API"],["/contact","Contact"]].map(([h,l])=><Link key={h} href={h}>{l}</Link>)}
        <Link className="pill-btn solid" href="/run">Start the Run <span className="arr">↗</span></Link>
      </nav>}
    </header>
    <main id="top">{children}</main>
    <footer>
      <div className="foot-in">
        <div className="foot-top foot-cols">
          <div>
            <div className="foot-word">Precedent Ledger<em>.</em></div>
            <p className="foot-tag">Governed collective memory for finance agents. Correct once, prove every decision.</p>
          </div>
          <div><h4>Location</h4><p>Guwahati, Assam<br/>India</p><p>Fictional demo workspace — Kaveri Studio &amp; Northbeam Traders.</p></div>
          <div><h4>Contact</h4><a className="foot-link roll" data-label="lakhya.support@gmail.com" href="mailto:lakhya.support@gmail.com">lakhya.support@gmail.com</a></div>
          <div><h4>Socials</h4>
            <FootLink external href="https://github.com/lakhyach" label="GitHub ↗"/>
            <FootLink external href="https://github.com/lakhyach/precedent-ledger" label="Repository ↗"/>
            <FootLink external href="https://zancta.tech" label="ZANCTA ↗"/>
            <FootLink external href="https://bergscope.com" label="Bergscope ↗"/>
            <FootLink external href="https://www.youtube.com/@lakhyajitlabs" label="YouTube ↗"/>
          </div>
          <div><h4>Resources</h4>
            <FootLink external href="https://youtu.be/_mscRrjwXSQ" label="Demo Video ↗"/>
            <FootLink href="/api" label="API"/>
            <FootLink href="/why-meko" label="Why Meko"/>
            <FootLink href="/audit" label="Audit Replay"/>
            <FootLink href="/metrics" label="Token Metrics"/>
            <FootLink href="/benchmarks" label="Benchmarks"/>
            <FootLink href="/agents" label="Agents"/>
            <FootLink href="/careers" label="Careers"/>
            <FootLink href="/changelog" label="Changelog"/>
            <FootLink href="/style-guide" label="Style Guide"/>
            <FootLink href="/licensing" label="Licensing"/>
          </div>
        </div>
        <div className="foot-base">
          <span>© 2026 Precedent Ledger</span>
          <span>Built on Meko · ContextCon entry · Seeded benchmarks, labelled</span>
        </div>
      </div>
    </footer>
  </>;
}

export function PageHero({kicker,title,sub,cta,ctaHref,photo}:{kicker:string;title:React.ReactNode;sub:string;cta?:string;ctaHref?:string;photo?:number}) {
  return <><section className="page-hero"><div className="wrap">
    <span className="eyebrow rv">{kicker}</span>
    <h1 className="rv d1">{title}</h1>
    <p className="sub rv d2">{sub}</p>
    {cta&&ctaHref&&<div className="hero-ctas rv d3"><Link className="pill-btn solid" href={ctaHref}>{cta} <span className="arr">↗</span></Link>
    {ctaHref==="/api"?<Link className="pill-btn" href="/run">Run the governed demo <span className="arr">↗</span></Link>:<Link className="pill-btn" href="/api">Inspect the API <span className="arr">↗</span></Link>}</div>}
  </div></section>
  {photo!==undefined&&<div className="page-hero-img rv"><img src={PHOTO_META[photo].src.replace("w=3840","w=1920")} srcSet={photoSrcSet(PHOTO_META[photo].src)} sizes="100vw" alt={PHOTO_META[photo].alt}/></div>}</>;
}

/** Real library photography (Unsplash/Pexels), reference hero treatment. */
export function HeroArt() {
  return <img src={PHOTO_META[0].src.replace("w=3840","w=1920")} srcSet={photoSrcSet(PHOTO_META[0].src)} sizes="100vw" alt={PHOTO_META[0].alt} fetchPriority="high"/>;
}

/** Photography for case/news cards, reference image-card treatment. */
export function CardArt({i}:{i:number}) {
  return <img src={PHOTO_META[i].src.replace("w=3840","w=1440")} srcSet={photoSrcSet(PHOTO_META[i].src)} sizes="(max-width:800px) 100vw, 50vw" alt={PHOTO_META[i].alt} loading="lazy"/>;
}

export function AgentIcon({id}:{id:string}) {
  const c={fill:"none",stroke:"currentColor",strokeWidth:1.6,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
  if(id==="intake") return <svg viewBox="0 0 64 64" aria-hidden="true"><path {...c} d="M8 44 16 16h32l8 28v10H8Z"/><path {...c} d="M8 44h14l4 7h12l4-7h14M32 4v18M22 14l10 10 10-10"/></svg>;
  if(id==="reconciliation") return <svg viewBox="0 0 64 64" aria-hidden="true"><path {...c} d="M32 8v40M14 56h36M32 16H12m20 0h20"/><path {...c} d="M12 16 5 32h14ZM52 16l-7 16h14Z"/><path {...c} d="M5 32a7 7 0 0 0 14 0M45 32a7 7 0 0 0 14 0"/><circle cx="32" cy="9" r="3.5" {...c}/></svg>;
  if(id==="client-memory") return <svg viewBox="0 0 64 64" aria-hidden="true"><path {...c} d="M32 16c-5-6-14-8-22-5v40c8-3 17-1 22 5 5-6 14-8 22-5V11c-8-3-17-1-22 5Z"/><path {...c} d="M32 16v40M17 20c3-1 7 0 10 1M17 29c3-1 7 0 10 1M37 21c3-1 7-2 10-1M37 30c3-1 7-2 10-1"/></svg>;
  return <svg viewBox="0 0 64 64" aria-hidden="true"><path {...c} d="M32 5 54 14v18c0 15-10 22-22 27C20 54 10 47 10 32V14Z"/><circle cx="29" cy="29" r="10" {...c}/><path {...c} d="m37 37 9 9M24 29l4 4 7-8"/></svg>;
}
