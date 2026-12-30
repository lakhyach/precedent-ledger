import Link from "next/link";

/** Reference pricing cards: black, price top-right, title + description
 *  anchored bottom-left. Whole card links onward; feature detail is
 *  listed beneath the grid on the pricing page. */
export const TIERS = [
  ["Pilot", "₹2,999", "One finance workflow, governed end to end — teach the correction once and prove it on every reminder.", ["1 workspace · 4 agents, 1 shared memory", "Human promotion approvals", "Stale-fact blocking + decision packets", "Seeded benchmark report"]],
  ["Studio", "₹7,999", "For teams whose agents touch client money weekly — quarantine, re-verification and API access built in.", ["Everything in Pilot", "Up to 5 client workspaces", "Bank-change quarantine + re-verification", "API + Meko workspace integration"]],
  ["Firm", "₹19,999", "Governed memory across every client, so any agent decision can be audited long after it was made.", ["Everything in Studio", "Unlimited client memory partitions", "Auditor seats, exports & replay", "Priority support"]],
] as const;

export function PricingCards({ href = "/run" }: { href?: string }) {
  return (
    <div className="price-grid">
      {TIERS.map(([tier, amount, desc], i) => (
        <Link className={`price rv d${i}`} href={href} key={tier} aria-label={`${tier} plan, ${amount} per month`}>
          <span className="amount">{amount}<small>/Mo</small></span>
          <span className="price-bottom"><h3>{tier}</h3><p>{desc}</p></span>
        </Link>
      ))}
    </div>
  );
}
