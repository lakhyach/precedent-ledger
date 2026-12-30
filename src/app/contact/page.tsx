"use client";
import { useState } from "react";
import Link from "next/link";
import { PageHero, Shell } from "@/components/chrome";
export default function Page(){
 const [sent,setSent]=useState(false); const [name,setName]=useState("");
 return <Shell>
  <PageHero photo={30} kicker="Contact" title={<>Teach us your <em>first</em> correction.</>}
   sub="Tell us the fact your agents keep getting wrong. We will show you how it would be proposed, promoted, blocked and sealed."
   cta="Run the Demo First" ctaHref="/run"/>
  <section className="page-section"><div className="wrap">
   <div className="about-grid">
    <div className="rv">
     <span className="eyebrow">Write to the ledger</span>
     <h2 style={{marginTop:24,fontSize:"clamp(34px,4vw,54px)"}}>One workspace. One correction. <em>Proof.</em></h2>
     <p className="muted" style={{marginTop:20,maxWidth:"42ch"}}>This demo form records nothing and sends nothing — it shows the exact intake shape. For a real conversation, use the pilot path on the pricing page.</p>
     <div className="stats" style={{gridTemplateColumns:"1fr 1fr",marginTop:44}}>
      <div className="stat"><b>48<sup>h</sup></b><span>target first reply on pilot enquiries</span></div>
      <div className="stat"><b>1</b><span>correction needed to prove the model</span></div>
     </div>
    </div>
    <form className="rv d1" onSubmit={e=>{e.preventDefault();setSent(true);}}>
     <div className="form-grid">
      <div className="field"><label htmlFor="name">Your name</label>
       <input id="name" required value={name} onChange={e=>setName(e.target.value)} placeholder="Full name"/></div>
      <div className="field"><label htmlFor="email">Work email</label>
       <input id="email" type="email" required placeholder="you@firm.in"/></div>
      <div className="field"><label htmlFor="kind">I am a</label>
       <select id="kind"><option>CA firm</option><option>Freelancer / studio</option><option>Finance team</option><option>ContextCon judge</option><option>Other</option></select></div>
      <div className="field"><label htmlFor="tier">Interested in</label>
       <select id="tier"><option>Pilot — one workspace</option><option>Studio — monthly</option><option>Firm — custom</option><option>Just exploring</option></select></div>
      <div className="field full"><label htmlFor="fact">The fact your agents keep getting wrong</label>
       <textarea id="fact" rows={5} required placeholder="e.g. Our payment term changed to 15 days in an addendum, but reminders still cite 30…"/></div>
     </div>
     <button className="pill-btn solid" type="submit" style={{marginTop:26}}>Propose this fact <span className="arr">↗</span></button>
     <p className="form-note">Demo form — nothing is sent or stored. No real client, tax or banking data, please.</p>
     {sent&&<div className="success" role="status"><b>Proposed ✓{name?`, ${name.split(" ")[0]}`:""}.</b>
      <p className="muted" style={{marginTop:8}}>In the real ledger this fact would now wait for human approval before any agent could use it. See that flow live in the <Link href="/run" style={{textDecoration:"underline",fontWeight:700}}>governed run</Link>.</p></div>}
    </form>
   </div>
  </div></section></Shell>;
}
