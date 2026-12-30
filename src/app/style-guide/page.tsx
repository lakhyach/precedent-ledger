import Link from "next/link";
import { PageHero, Shell } from "@/components/chrome";
const SWATCHES=[
 ["Warm paper","#F1F0ED","Page background, light text on black"],
 ["Near-black","#141414","Cards, console, testimonial panels"],
 ["Ink","#1A1A19","Headlines and body text"],
 ["Ledger taupe","#6E5B47","Accents, seals, active states"],
 ["Hairline","#DDDAD3","Borders and section rules"],
 ["Muted stone","#7A7A76","Secondary copy"],
 ["Card lift","#1B1B1A","Hover state on black cards"],
 ["Quarantine clay","#E08A76","Blocked and quarantined states"],
] as const;
export default function Page(){
 return <Shell>
  <PageHero photo={38} kicker="Style guide" title={<>Warm paper. <em>Near-black.</em> Hairlines.</>}
   sub="The visual system behind every page: Satoshi-light headlines, Manrope body, pill buttons with ↗, and motion that reveals rather than performs."
   cta="See It Live" ctaHref="/"/>
  <section className="page-section"><div className="wrap">
   <h2 className="page-h2 rv" style={{marginTop:0}}>Colour</h2>
   <div className="swatch-grid">
    {SWATCHES.map(([name,hex,use],i)=>
     <div className={`swatch rv d${i%4}`} key={hex}><div className="fill" style={{background:hex}}/>
      <div className="info"><b>{name}</b><span>{hex}</span><p className="muted" style={{fontSize:14,marginTop:6}}>{use}</p></div></div>)}
   </div>
   <h2 className="page-h2 rv">Typography</h2>
   <div className="rv">
    <div className="type-row"><small>Display · Satoshi Light</small>
     <p style={{fontFamily:"Satoshi,sans-serif",fontWeight:300,fontSize:"clamp(44px,4.9vw,72px)",lineHeight:1.05,marginTop:14}}>Correct once. Prove every decision.</p></div>
    <div className="type-row"><small>Heading · Satoshi Light</small>
     <p style={{fontFamily:"Satoshi,sans-serif",fontWeight:300,fontSize:42,marginTop:14}}>Four agents. One governed memory.</p></div>
    <div className="type-row"><small>Body · Manrope</small>
     <p style={{maxWidth:"62ch",marginTop:14}}>Private learnings stay private until a human promotes them. Superseded facts are never deleted, and poisoned facts are quarantined — so every agent can prove why it acted.</p></div>
    <div className="type-row"><small>Mono · IBM Plex Mono</small>
     <p style={{fontFamily:"'IBM Plex Mono',monospace",marginTop:14}}>POST /api/decide {"{step: 3}"} → 200 · digest fnv1a-…</p></div>
   </div>
   <h2 className="page-h2 rv">Buttons &amp; motion</h2>
   <div className="card-grid">
    <article className="info-card rv"><h3>Pill buttons</h3><p>Outlined pills invert on hover; the ↗ arrow nudges up-right. Solid pills invert to outline.</p>
     <div className="spacer"/><span style={{display:"flex",gap:12,flexWrap:"wrap"}}>
      <Link className="pill-btn light-solid" href="/run">Primary <span className="arr">↗</span></Link>
      <Link className="pill-btn light" href="/memory">Secondary <span className="arr">↗</span></Link></span></article>
    <article className="info-card rv d1"><h3>Rollover links</h3><p>Navigation labels roll upward to a muted twin — the template's signature micro-interaction, kept everywhere.</p>
     <div className="spacer"/><Link className="pill-btn light" href="/agents">Hover the nav <span className="arr">↗</span></Link></article>
    <article className="info-card rv d2"><h3>Scroll reveals</h3><p>Fade-up sections, hairlines that draw left-to-right, masked headline lines, count-up stats. Reduced motion is respected.</p>
     <div className="spacer"/><Link className="pill-btn light" href="/benchmarks">Watch counters <span className="arr">↗</span></Link></article>
   </div>
  </div></section></Shell>;
}
