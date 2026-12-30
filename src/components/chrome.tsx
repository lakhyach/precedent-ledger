"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export const NAV = [["/about","About"],["/agents","Team"],["/case-studies","Case Studies"],["/news","News"],["/run","Run"],["/pricing","Pricing"]] as const;
export const PHOTOS = [18330385, 30740370, 21823088, 7057680, 18725623, 21939008, 40581253, 16058010, 3860451, 14665208, 12138079, 38796438, 29976378, 18298082, 14819808, 11527060, 1222551, 13956386, 33352856, 17028571, 9962724, 5825366, 38018425, 28358301, 5310716, 36329791, 20184841, 6641064, 4451945, 32442908, 29085631, 36658968, 35315470, 13606487, 35639340, 33870661, 32255011, 28962712, 5691263, 18665383].map(id=>`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=3840`);


export function RollLink({href,label,active}:{href:string;label:string;active?:boolean}) {
  return <Link href={href} className={`roll ${active?"active":""}`} aria-current={active?"page":undefined}>
    <span>{label}</span><span className="roll-b" aria-hidden="true">{label}</span>
  </Link>;
}

export function Shell({children,darkHero=false}:{children:React.ReactNode;query?:string;setQuery?:(v:string)=>void;darkHero?:boolean}) {
  const pathname=usePathname();
  const [menu,setMenu]=useState(false);
  useEffect(()=>{setMenu(false);},[pathname]);
  return <>
    <header className={`topnav ${darkHero&&!menu?"on-dark":""}`}>
      <div className="topnav-in">
        <Link className="brand" href="/" aria-label="Precedent Ledger home">Precedent Ledger<i>.</i></Link>
        <nav className="nav-links" aria-label="Primary">
          {NAV.map(([h,l])=><RollLink key={h} href={h} label={l} active={pathname===h}/>)}
        </nav>
        <div className="nav-right">
          <RollLink href="/memory" label="Memory (4)" active={pathname==="/memory"}/>
          <RollLink href="/contact" label="Contact" active={pathname==="/contact"}/>
        </div>
        <button className="burger" aria-label={menu?"Close menu":"Open menu"} aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?"✕":"☰"}</button>
      </div>
      {menu&&<nav className="mobile-menu" aria-label="Mobile">
        {[...NAV,["/memory","Memory"],["/benchmarks","Benchmarks"],["/why-meko","Why Meko"],["/api","API"],["/contact","Contact"]].map(([h,l])=><Link key={h} href={h}>{l}</Link>)}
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
          <div><h4>Contact</h4><a className="roll" href="mailto:lakhya.support@gmail.com"><span>lakhya.support@gmail.com</span><span className="roll-b" aria-hidden="true">lakhya.support@gmail.com</span></a><RollLink href="/contact" label="Contact form"/><RollLink href="/run" label="Governed Run"/><RollLink href="/api" label="API"/><RollLink href="/why-meko" label="Why Meko"/></div>
          <div><h4>Socials</h4><a className="roll" href="https://github.com/lakhyach" target="_blank" rel="noreferrer"><span>GitHub ↗</span><span className="roll-b" aria-hidden="true">GitHub ↗</span></a><a className="roll" href="https://github.com/lakhyach/precedent-ledger" target="_blank" rel="noreferrer"><span>Repository ↗</span><span className="roll-b" aria-hidden="true">Repository ↗</span></a><a className="roll" href="https://zancta.tech" target="_blank" rel="noreferrer"><span>ZANCTA ↗</span><span className="roll-b" aria-hidden="true">ZANCTA ↗</span></a><a className="roll" href="https://bergscope.com" target="_blank" rel="noreferrer"><span>Bergscope ↗</span><span className="roll-b" aria-hidden="true">Bergscope ↗</span></a><RollLink href="/news" label="News & Insights"/><RollLink href="/case-studies" label="Case Studies"/></div>
          <div><h4>Navigation</h4>{NAV.map(([h,l])=><RollLink key={h} href={h} label={l}/>)}<RollLink href="/memory" label="Memory"/><RollLink href="/benchmarks" label="Benchmarks"/><RollLink href="/agents" label="Agents"/><RollLink href="/why-meko" label="Why Meko"/><RollLink href="/api" label="API"/><RollLink href="/careers" label="Careers"/><RollLink href="/changelog" label="Changelog"/><RollLink href="/style-guide" label="Style Guide"/><RollLink href="/licensing" label="Licensing"/><RollLink href="/contact" label="Contact"/></div>
        </div>
        <div className="foot-base">
          <span>© 2026 Precedent Ledger</span>
          <span>Built on Meko · ContextCon entry · Seeded benchmarks, labelled</span>
          <span className="links"><Link href="/style-guide">Style Guide</Link><Link href="/changelog">Changelog</Link><Link href="/licensing">Licensing</Link></span>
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
  {photo!==undefined&&<div className="page-hero-img rv"><img src={PHOTOS[photo]} alt=""/></div>}</>;
}

/** Real library photography (Unsplash/Pexels), reference hero treatment. */
export function HeroArt() {
  return <img src={PHOTOS[0]} alt="Dark classical library shelves"/>;
}

/** Photography for case/news cards, reference image-card treatment. */
export function CardArt({i}:{i:number}) {
  return <img src={PHOTOS[i]} alt="" loading="lazy"/>;
}

export function AgentIcon({id}:{id:string}) {
  const c={fill:"none",stroke:"currentColor",strokeWidth:2.4,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
  if(id==="intake") return <svg viewBox="0 0 64 64" aria-hidden="true"><path {...c} d="M8 44 16 16h32l8 28v10H8Z"/><path {...c} d="M8 44h14l4 7h12l4-7h14M32 4v18M22 14l10 10 10-10"/></svg>;
  if(id==="reconciliation") return <svg viewBox="0 0 64 64" aria-hidden="true"><path {...c} d="M32 8v40M14 56h36M32 16H12m20 0h20"/><path {...c} d="M12 16 5 32h14ZM52 16l-7 16h14Z"/><path {...c} d="M5 32a7 7 0 0 0 14 0M45 32a7 7 0 0 0 14 0"/><circle cx="32" cy="9" r="3.5" {...c}/></svg>;
  if(id==="client-memory") return <svg viewBox="0 0 64 64" aria-hidden="true"><path {...c} d="M32 16c-5-6-14-8-22-5v40c8-3 17-1 22 5 5-6 14-8 22-5V11c-8-3-17-1-22 5Z"/><path {...c} d="M32 16v40M17 20c3-1 7 0 10 1M17 29c3-1 7 0 10 1M37 21c3-1 7-2 10-1M37 30c3-1 7-2 10-1"/></svg>;
  return <svg viewBox="0 0 64 64" aria-hidden="true"><path {...c} d="M32 5 54 14v18c0 15-10 22-22 27C20 54 10 47 10 32V14Z"/><circle cx="29" cy="29" r="10" {...c}/><path {...c} d="m37 37 9 9M24 29l4 4 7-8"/></svg>;
}
