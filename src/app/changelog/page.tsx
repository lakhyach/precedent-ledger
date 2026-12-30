import Link from "next/link";
import { PageHero, Shell } from "@/components/chrome";
const CHANGES=[
 ["v1.6","31 Dec 2026","Light-grey navbar, hero settle",[
  "Navbar over the hero is light grey on the dark photograph, like the reference; inner pages keep dark text on warm paper.",
  "Hero headline ends with a full stop; the hero image settles full-bleed with a slow scale as the loading screen lifts.",
  "Mobile and tablet use a three-line hamburger opening a black full-screen menu with staggered link reveals."]],
 ["v1.5","31 Dec 2026","Reference pricing, black footer, softer motion",[
  "Pricing cards rebuilt to the reference: black cards, yearly price top-right, title and description bottom-left, on home and pricing.",
  "Footer is black with navbar-style rollover links; the section above it is light. Marquee logos are muted grey on white.",
  "Testimonial names stand alone; hero image slow-zooms as the loading screen lifts; rollover hover is slower and softer."]],
 ["v1.4","30 Dec 2026","Clean footer, live count, real contact",[
  "Footer rebuilt with no repeated or navbar links: Location, Contact, Socials, Resources.",
  "Navbar Memory count is live from /api/state; hero and every section use unique content-matched 4K imagery.",
  "Contact form validates, stores via POST /api/contact, and offers a pre-filled email draft fallback."]],
 ["v1.3","30 Dec 2026","Marquee, console & imagery",["Animated logo marquee with real ZANCTA, Bergscope, GitHub, Vercel, Next.js and TypeScript marks.","Live console restyled to the editorial system; every photograph unique and high-resolution.","Footer completed with real contact, repository and project links; text favicon."]],
 ["v1.2","30 Dec 2026","Ledger design system",["Rebuilt every page in the warm-paper editorial system: Satoshi-light headlines, near-black cards, pill buttons, hairlines.","Added About, Team, Case Studies, News, Careers, Pricing, Contact, Style Guide, Changelog and Licensing.","Rollover nav links, line reveals, accordion approach, testimonial carousel, count-up stats."]],
 ["v1.1","30 Dec 2026","Full app pages",["Memory, Agents, Benchmarks, API, Governed Run and Why Meko as first-class pages with live data.","Public GitHub repository and hosted demo on Vercel.","Custom wordmark and favicon."]],
 ["v1.0","30 Dec 2026","Governed run engine",["Five-step scenario: stale-term block, one-time human approval, fresh-agent replay, poison quarantine, sealed packet.","Meko adapter interface with seeded demo and HTTP workspace support.","Seeded benchmarks (40 fictional runs) reproducible via /api/benchmarks."]],
] as const;
export default function Page(){
 return <Shell>
  <PageHero photo={34} kicker="Changelog" title={<>Every change, <em>on the record.</em></>}
   sub="The ledger keeps its own history the way it keeps facts: dated, sourced, and never quietly rewritten."
   cta="See the Current Build" ctaHref="/run"/>
  <section className="page-section"><div className="wrap">
   <div className="rv" style={{borderTop:"1px solid var(--line)"}}>
    {CHANGES.map(([ver,date,title,items])=>
     <div className="change-row" key={ver}>
      <div><div className="ver">{ver}</div><div className="date">{date}</div></div>
      <span className="state proposed" style={{alignSelf:"start"}}>{title}</span>
      <ul>{items.map(i=><li key={i}>{i}</li>)}</ul>
     </div>)}
   </div>
   <p className="page-note rv">Full source history lives in the public repository. <Link href="/licensing">Licensing</Link> explains what you may reuse.</p>
  </div></section></Shell>;
}
