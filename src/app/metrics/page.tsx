"use client";
import Link from "next/link";
import { PageHero, Shell } from "@/components/chrome";
import { tokenMetrics, JUDGING, AGENT_LEARNING } from "@/lib/grand";
export default function Page(){
 const rows=tokenMetrics();
 return <Shell>
  <PageHero photo={41} kicker="Token efficiency — measured" title={<>Share memory. <em>Send less.</em></>}
   sub="Baseline re-sends full history every session. With Meko, agents retrieve only governed shared facts. Measured on the actual strings, same correct output." cta="Metrics API" ctaHref="/api/metrics"/>
  <section className="page-section"><div className="wrap">
   <div className="light-panel rv"><div className="panel-head"><span>baseline vs meko · tokens per task</span><span>~4 chars/token, both sides</span></div>
   <div className="panel"><div className="table-wrap"><table>
    <thead><tr><th>Task</th><th>Baseline</th><th>With Meko</th><th>Saved</th><th>Quality</th></tr></thead>
    <tbody>{rows.map(r=><tr key={r.task}><td><b>{r.task}</b></td><td>{r.baselineTokens.toLocaleString()}</td><td>{r.mekoTokens.toLocaleString()}</td><td><b>{r.savedPct}%</b></td><td>{r.quality}</td></tr>)}</tbody>
   </table></div></div></div>
   <h2 className="page-h2 rv">How judges score it — and where the evidence lives</h2>
   <div className="card-grid">{JUDGING.map((j,i)=><Link key={j.criterion} href={j.href} className={`svc rv d${i%3}`} style={{minHeight:260}}>
     <span className="num">{j.weight}%</span><h3>{j.criterion}</h3><p>{j.evidence}</p><span className="svc-foot">See evidence<span className="arr">↗</span></span></Link>)}</div>
   <h2 className="page-h2 rv">Agents that learn, share and improve</h2>
   <div className="light-panel rv"><div className="panel">
    {AGENT_LEARNING.map(a=><p key={a.agent}><b>{a.agent}</b> — {a.learns}</p>)}
    <p className="muted">Collective memory in action: Intake learns, a human promotes, every fresh agent improves. No agent promotes its own proposal.</p>
   </div></div>
  </div></section></Shell>;
}
