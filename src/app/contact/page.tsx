"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { PageHero, Shell } from "@/components/chrome";
import { CONTACT_EMAIL, CONTACT_KINDS, CONTACT_TIERS, contactMailto, validateContact, type ContactInput } from "@/lib/contact";

type Status={kind:"idle"|"sending"|"sent"|"error";message?:string;id?:string;mailto?:string};

export default function Page(){
 const [form,setForm]=useState<ContactInput>({name:"",email:"",kind:CONTACT_KINDS[0],tier:CONTACT_TIERS[0],fact:"",website:""});
 const [errors,setErrors]=useState<Record<string,string>>({});
 const [status,setStatus]=useState<Status>({kind:"idle"});
 const mailto=useMemo(()=>contactMailto(form),[form]);
 const set=(k:keyof ContactInput)=>(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>)=>{
   setForm(f=>({...f,[k]:e.target.value})); setErrors(er=>({...er,[k]:""}));
 };
 const submit=async(e:React.FormEvent)=>{
   e.preventDefault();
   const v=validateContact(form);
   if(!v.value){setErrors(v.errors);setStatus({kind:"error",message:"Please fix the highlighted fields, then try again."});return;}
   setStatus({kind:"sending"});
   try{
     const r=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(v.value)});
     const d=await r.json().catch(()=>({}));
     if(!r.ok){setErrors(d.errors??{});throw new Error(d.error??"The server could not store your message.");}
     setStatus({kind:"sent",id:d.id,mailto:d.mailto,message:d.note});
   }catch(err){
     setStatus({kind:"error",mailto,message:`${err instanceof Error?err.message:"Something went wrong."} Your message was not stored — use the email draft below so it still reaches ${CONTACT_EMAIL}.`});
   }
 };
 const field=(k:string)=>errors[k]?<p className="form-error" role="alert">{errors[k]}</p>:null;
 return <Shell>
  <PageHero photo={30} kicker="Contact" title={<>Teach us your <em>first</em> correction.</>}
   sub="Tell us the fact your agents keep getting wrong. We will show you how it would be proposed, promoted, blocked and sealed."
   cta="Run the Demo First" ctaHref="/run"/>
  <section className="page-section"><div className="wrap">
   <div className="about-grid">
    <div className="rv">
     <span className="eyebrow">Write to the ledger</span>
     <h2 style={{marginTop:24,fontSize:"clamp(34px,4vw,54px)"}}>One workspace. One correction. <em>Proof.</em></h2>
     <p className="muted" style={{marginTop:20,maxWidth:"42ch"}}>This form is real: it validates your message, stores it through the app API, and prepares a pre-filled email draft to {CONTACT_EMAIL} for durable delivery.</p>
     <div className="stats" style={{gridTemplateColumns:"1fr 1fr",marginTop:44}}>
      <div className="stat"><b>48<sup>h</sup></b><span>target first reply on pilot enquiries</span></div>
      <div className="stat"><b>1</b><span>correction needed to prove the model</span></div>
     </div>
    </div>
    <form className="rv d1" onSubmit={submit} noValidate>
     <div className="form-grid">
      <div className="field"><label htmlFor="name">Your name</label>
       <input id="name" required autoComplete="name" value={form.name} onChange={set("name")} placeholder="Full name" aria-invalid={!!errors.name}/>{field("name")}</div>
      <div className="field"><label htmlFor="email">Work email</label>
       <input id="email" type="email" required autoComplete="email" value={form.email} onChange={set("email")} placeholder="you@firm.in" aria-invalid={!!errors.email}/>{field("email")}</div>
      <div className="field"><label htmlFor="kind">I am a</label>
       <select id="kind" value={form.kind} onChange={set("kind")}>{CONTACT_KINDS.map(k=><option key={k}>{k}</option>)}</select>{field("kind")}</div>
      <div className="field"><label htmlFor="tier">Interested in</label>
       <select id="tier" value={form.tier} onChange={set("tier")}>{CONTACT_TIERS.map(k=><option key={k}>{k}</option>)}</select>{field("tier")}</div>
      <div className="field full"><label htmlFor="fact">The fact your agents keep getting wrong</label>
       <textarea id="fact" rows={5} required value={form.fact} onChange={set("fact")} placeholder="e.g. Our payment term changed to 15 days in an addendum, but reminders still cite 30…" aria-invalid={!!errors.fact}/>{field("fact")}</div>
      <div className="field" aria-hidden="true" style={{position:"absolute",left:"-9999px",opacity:0,height:0,overflow:"hidden"}}>
       <label htmlFor="website">Website</label><input id="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")}/></div>
     </div>
     <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:26}}>
      <button className="pill-btn solid" type="submit" disabled={status.kind==="sending"}>
       {status.kind==="sending"?"Sending…":"Propose this fact"} <span className="arr">↗</span></button>
      <a className="pill-btn" href={status.mailto??mailto}>Open email draft <span className="arr">↗</span></a>
     </div>
     <p className="form-note">Stored through POST /api/contact, with an email draft to {CONTACT_EMAIL} as the durable path. No real client, tax or banking data, please.</p>
     {status.kind==="sent"&&<div className="success" role="status"><b>Received ✓{form.name?`, ${form.name.split(" ")[0]}`:""} — {status.id}.</b>
      <p className="muted" style={{marginTop:8}}>{status.message} In the ledger, this fact would now wait for human approval before any agent could use it. See that flow in the <Link href="/run" style={{textDecoration:"underline",fontWeight:700}}>governed run</Link>.</p></div>}
     {status.kind==="error"&&<div className="success" role="alert" style={{borderColor:"var(--red)"}}><b>Not sent yet.</b>
      <p className="muted" style={{marginTop:8}}>{status.message}</p></div>}
    </form>
   </div>
  </div></section></Shell>;
}
