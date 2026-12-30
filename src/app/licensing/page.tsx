import Link from "next/link";
import { PageHero, Shell } from "@/components/chrome";
export default function Page(){
 return <Shell>
  <PageHero photo={35} kicker="Licensing" title={<>Open code. <em>Honest</em> boundaries.</>}
   sub="Precedent Ledger's source is published for ContextCon judging and reuse. Here is exactly what is ours, what is fictional, and what belongs to others."
   cta="Inspect the API" ctaHref="/api"/>
  <section className="page-section"><div className="wrap">
   <div className="card-grid">
    {[["Source code","MIT-licensed in the public repository (lakhyach/precedent-ledger). Use it, fork it, learn from it — keep the licence notice."],
      ["Demo data","Kaveri Studio, Northbeam Traders, invoices, terms and benchmarks are fictional and seeded. They demonstrate mechanism, not real clients or production results."],
      ["Design reference","Layout language follows a Webflow Ledger template reference at the owner's direction; all copy, artwork and code here are original — no template assets are copied or redistributed."],
      ["Fonts","Satoshi via Fontshare and Manrope / IBM Plex Mono via Google Fonts, loaded from their CDNs under their own licences."],
      ["Brands","Meko, ContextCon, ZANCTA and Bergscope names and marks belong to their owners. ZANCTA and Bergscope logos are the founder's own project marks."],
      ["No warranty","Demo software for a competition entry. The digest is a labelled demo FNV-1a; production use needs SHA-256, real auth and a live Meko workspace."]]
     .map(([t,d],i)=><article className={`info-card rv d${i%3}`} key={t}><h3>{t}</h3><p>{d}</p></article>)}
   </div>
   <div className="light-panel rv" style={{marginTop:18}}>
    <div className="panel-head"><span>LICENSE · summary</span><span>MIT</span></div>
    <div className="panel"><p className="muted" style={{maxWidth:"78ch"}}>
     Permission is granted to use, copy, modify and distribute this software, provided the copyright and permission
     notices are included in all copies. The software is provided “as is”, without warranty of any kind. The full
     licence text ships in the repository root.</p>
     <p style={{marginTop:20}}><Link className="pill-btn solid" href="/changelog">Read the changelog <span className="arr">↗</span></Link></p>
    </div>
   </div>
  </div></section></Shell>;
}
