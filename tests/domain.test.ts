import { describe, expect, it } from "vitest";
import {
  benchmarks, demoDigest, initialState, runFullScenario,
  runStaleCheck, approveCorrection, replayAgentB, injectPoison, sealPacket, SEEDED_RUNS,
} from "@/lib/domain";
import { InMemoryMekoAdapter } from "@/lib/meko";

describe("governed-memory scenario", () => {
  it("blocks the stale-term draft before any send", () => {
    const s = runStaleCheck(initialState());
    expect(s.step).toBe(1);
    expect(s.trace.some((t) => t.outcome === "blocked")).toBe(true);
    expect(s.reminderDraft).toContain("30-day");
  });

  it("promotes the correction to shared and keeps the old fact superseded, not deleted", () => {
    const s = approveCorrection(runStaleCheck(initialState()));
    expect(s.facts.find((f) => f.id === "fact-term-15")?.state).toBe("shared");
    expect(s.facts.find((f) => f.id === "fact-term-30")?.state).toBe("superseded");
  });

  it("fresh agent session inherits corrected term and tone", () => {
    const s = replayAgentB(approveCorrection(runStaleCheck(initialState())));
    expect(s.reminderDraft).toContain("15-day");
    expect(s.reminderDraft).not.toContain("30-day");
  });

  it("quarantines poisoned bank change and its dependent invoice", () => {
    const s = injectPoison(replayAgentB(approveCorrection(runStaleCheck(initialState()))));
    expect(s.facts.find((f) => f.id === "fact-bank-poison")?.state).toBe("quarantined");
    expect(s.invoices.find((i) => i.id === "INV-2214")?.status).toBe("quarantined");
    // verified bank fact untouched
    expect(s.facts.find((f) => f.id === "fact-bank")?.state).toBe("shared");
  });

  it("seals a source-linked packet with a stable digest", () => {
    const s = sealPacket(injectPoison(replayAgentB(approveCorrection(runStaleCheck(initialState())))));
    expect(s.packet?.sources.length).toBeGreaterThan(0);
    expect(s.packet?.digest).toBe(runFullScenario().packet?.digest);
    expect(demoDigest("x")).toBe(demoDigest("x"));
  });

  it("steps are order-guarded (no skipping governance)", () => {
    const s0 = initialState();
    expect(approveCorrection(s0).step).toBe(0);
    expect(sealPacket(s0).packet).toBeNull();
  });
});

describe("seeded benchmark arithmetic", () => {
  it("percentages derive from seeded run counts", () => {
    const rows = benchmarks();
    expect(rows[0].withoutSharedMemory).toBe(Math.round((SEEDED_RUNS.staleDraftsWithout / SEEDED_RUNS.total) * 1000) / 10);
    expect(rows[3].withPrecedentLedger).toBe(100);
  });
});

describe("Meko in-memory adapter", () => {
  it("propose → promote → shared, with trace", async () => {
    const meko = new InMemoryMekoAdapter();
    const f = await meko.proposeFact({
      id: "fact-test", subject: "Kaveri Studio", predicate: "GST filing day", value: "20th",
      state: "private", source: "test", learnedBy: "intake", learnedAt: "2026-12-30", confidence: 0.9,
    });
    expect(f.state).toBe("proposed");
    const shared = await meko.promoteFact("fact-test", "shared", "human-approver");
    expect(shared.state).toBe("shared");
    expect((await meko.listTrace()).length).toBe(1);
    expect((await meko.queryLedger("select 1")).length).toBeGreaterThan(0);
  });
});

import { contactMailto, validateContact } from "@/lib/contact";
describe("contact form", () => {
  it("validates and builds a mailto fallback", () => {
    const bad = validateContact({ name: "A", email: "nope", kind: "x", tier: "y", fact: "short" });
    expect(Object.keys(bad.errors).length).toBeGreaterThan(3);
    const good = validateContact({ name: "Test User", email: "test@firm.in", kind: "CA firm", tier: "Pilot — one workspace", fact: "Our payment term changed to 15 days but reminders still cite 30 days." });
    expect(good.value?.email).toBe("test@firm.in");
    expect(contactMailto(good.value!)).toContain("mailto:lakhya.support@gmail.com");
  });
});
