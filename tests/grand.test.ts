import { describe,it,expect } from "vitest";
import { tokenMetrics, auditReplay, queryLedger, CONVERSATIONS } from "@/lib/grand";
import { SEED_FACTS } from "@/lib/domain";
describe("grand prize layer",()=>{
 it("token efficiency measured >90% saved",()=>{for(const r of tokenMetrics()){expect(r.savedPct).toBeGreaterThan(90);expect(r.mekoTokens).toBeLessThan(r.baselineTokens);}});
 it("audit replay 0..5 sealed",()=>{const a=auditReplay();expect(a).toHaveLength(6);expect(a[5].state.packet?.id).toBe("PKT-2026-0042");expect(a[1].state.trace.some(t=>t.outcome==="blocked")).toBe(true);expect(a[5].state.trace).toHaveLength(10);expect(a[5].state.trace[9].action).toBe("Audit report generated");});
 it("ledger query filters",()=>{expect(queryLedger(SEED_FACTS,"SELECT * FROM memory_facts WHERE state = 'shared'").rows).toHaveLength(2);expect(queryLedger(SEED_FACTS,"SELECT * FROM memory_facts WHERE subject ILIKE '%Kaveri%'").rows).toHaveLength(3);});
 it("conversations map to facts",()=>{expect(CONVERSATIONS.every(c=>SEED_FACTS.some(f=>f.id===c.proposedFactId))).toBe(true);});
});
