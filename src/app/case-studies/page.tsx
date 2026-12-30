import Link from "next/link";
import { CardArt, PageHero, Shell } from "@/components/chrome";
const CASES=[
 ["Case 01 · Stale fact","The 30-day term that no longer existed","Kaveri Studio's Addendum A moved payment terms from 30 to 15 days. The reminder draft still cited the superseded term — until the Auditor blocked the send and a human promoted the correction once. A fresh agent session then drafted correctly from shared memory alone.",[["30 → 15 days","term corrected once"],["₹1,84,000","INV-2209 receivable"],["0","repeat corrections after promotion"]],18],
 ["Case 02 · Poisoned fact","The invoice that changed the bank account","INV-2214 arrived with a footer claiming Northbeam Traders had moved to an account ending 9082. The verified record said 4417. The fact was quarantined, the dependent invoice blocked, and no payment was drafted pending re-verification.",[["9082 ≠ 4417","conflict caught pre-payment"],["₹96,500","payable held safely"],["100%","containment in seeded runs"]],19],
 ["Case 03 · Tone memory","Warm, reference the term, never threaten","A founder note on reminder tone became shared memory alongside the term itself. Every later draft inherited both the number and the voice — governance covers how you ask, not only what you ask.",[["1 note","taught once, inherited always"],["15-day term","referenced in every draft"],["0","threatening reminders sent"]],20],
] as const;
export default function Page(){
 return <Shell>
  <PageHero photo={17} kicker="Case studies" title={<>Failures, <em>contained</em> in the open.</>}
   sub="Three walks through the fictional workspace — each one runnable live in the governed console, each number traceable to the seeded data."
   cta="Run the Cases Live" ctaHref="/run"/>
  <section className="page-section"><div className="wrap">
   <div style={{display:"flex",flexDirection:"column",gap:18}}>
    {CASES.map(([tag,title,desc,meta,art],i)=>
     <Link className={`case rv d${i%2}`} href="/run" key={title}>
      <div className="case-art"><CardArt i={art}/></div>
      <div className="case-body"><span className="tag">{tag}</span><h3>{title}</h3><p>{desc}</p>
       <div className="case-meta">{meta.map(([b,s])=><div key={s}><b>{b}</b><span>{s}</span></div>)}</div>
      </div></Link>)}
   </div>
   <div className="cta-band rv" style={{marginTop:70}}>
    <span className="eyebrow on-dark">Your workflow next</span>
    <h2>Bring us your stale term.</h2>
    <p>Start with one workspace and one correction that must stick. The pilot proves governance on your own facts.</p>
    <Link className="pill-btn light-solid" href="/pricing">See pilot pricing <span className="arr">↗</span></Link>
   </div>
  </div></section></Shell>;
}
