import Link from "next/link";

/** Reference pricing cards: black, price top-right, title + description
 *  anchored bottom-left. Whole card links onward; feature detail is
 *  listed beneath the grid on the pricing page. */
export const TIERS = [
  ["Pilot", "$399", "Impeccable governed record-keeping for one finance workflow — every fact sourced, approved and sealed.", ["4 agents, 1 shared memory", "Human promotion approvals", "Decision packets + trace", "Seeded benchmark report"]],
  ["Studio", "$1,249", "Expert memory governance for teams whose agents touch client money weekly, with quarantine built in.", ["Everything in Pilot", "Quarantine + re-verification flow", "API access to state & decisions", "Meko workspace integration"]],
  ["Firm", "$3,875", "In-depth governed memory across clients, so every agent decision can be audited long after it was made.", ["Everything in Studio", "Per-client memory partitions", "Auditor seats & exports", "Priority support"]],
] as const;

export function PricingCards({ href = "/run" }: { href?: string }) {
  return (
    <div className="price-grid">
      {TIERS.map(([tier, amount, desc], i) => (
        <Link className={`price rv d${i}`} href={href} key={tier} aria-label={`${tier} plan, ${amount} per year`}>
          <span className="amount">{amount}<small>/Yr</small></span>
          <span className="price-bottom"><h3>{tier}</h3><p>{desc}</p></span>
        </Link>
      ))}
    </div>
  );
}
