import Link from "next/link";
import { CardArt, PageHero, Shell } from "@/components/chrome";
export default function Page(){
 return <Shell>
  <PageHero photo={8} kicker="About" title={<>Memory is a <em>ledger,</em> not a chat log.</>}
   sub="Precedent Ledger began with a simple observation: finance agents do not fail because they cannot draft — they fail because they remember the wrong thing, confidently, at payment time."
   cta="Start the Governed Run" ctaHref="/run"/>
  <section className="page-section"><div className="wrap">
   <div className="about-grid">
    <div className="rv"><span className="eyebrow">Our story</span>
     <h2 style={{marginTop:24}}>Built for the moment a correction <em>must</em> stick.</h2></div>
    <div className="about-copy rv d1">
     <p>Indian finance work runs on agreements, addenda, WhatsApp threads and founder notes. Terms change, bank details are verified once and trusted for years, and tone matters as much as arithmetic. When agents share raw history, none of that structure survives.</p>
     <p>We built Precedent Ledger on the Meko context layer so every fact carries a state, a source and an owner. A human approves a correction once; every present and future agent inherits it. Anything stale is blocked, anything poisoned is quarantined, and every decision is sealed with its evidence.</p>
     <p>The workspace you see — Kaveri Studio, Northbeam Traders, their invoices and terms — is fictional, built to demonstrate the mechanism honestly. The governance model is the product.</p>
    </div>
   </div>
   <div className="stats">
    {[[4,"","specialised agents, one memory"],[6,"","memory states, private to quarantined"],[5,"","steps from stale draft to sealed packet"],[100,"%","poison contained in seeded runs"]].map(([n,suf,label],i)=>
     <div className={`stat rv d${i}`} key={String(label)}><b><span data-count={n}>{n}</span><sup>{suf}</sup></b><span>{label}</span></div>)}
   </div>
   <h2 className="page-h2 rv">Principles we govern by</h2>
   <div className="card-grid">
    {[["Correct once","A human teaches the system once, in context. Repetition is a design failure, not a user failure."],
      ["Prove, don't assert","Every claim an agent makes links to a source, an approval and a trace an auditor can replay."],
      ["Block before money moves","Safety lives before the send button. Stale and poisoned facts stop drafts, not post-mortems."],
      ["Never delete history","Superseded facts remain visible. The audit trail is the difference between memory and rumour."],
      ["Least permission","Agents propose, read shared memory, or block — never all three, never their own promotion."],
      ["Honest measurement","Seeded benchmarks are labelled seeded. Mechanism evidence first, production claims when earned."]]
     .map(([t,d],i)=><article className={`info-card rv d${i%3}`} key={t}><h3>{t}</h3><p>{d}</p></article>)}
   </div>
   <div className="case-grid" style={{marginTop:18}}>
    <Link className="case rv" href="/case-studies"><div className="case-art"><CardArt i={9}/></div>
     <div className="case-body"><span className="tag">Case studies</span><h3>See the failures we contain</h3>
     <p>Stale terms and poisoned bank details, walked through step by step.</p></div></Link>
    <Link className="case rv d1" href="/team"><div className="case-art"><CardArt i={10}/></div>
     <div className="case-body"><span className="tag">Team</span><h3>Meet the agents and the approver</h3>
     <p>Four specialised roles, one human in control of every promotion.</p></div></Link>
   </div>
  </div></section></Shell>;
}
