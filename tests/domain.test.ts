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

import { advanceState, getSession, resetSession, saveSession } from "@/lib/session";
describe("server session step sequencing", () => {
  it("rejects skipping ahead with 409 and names the expected step", () => {
    const r = advanceState(initialState(), 3);
    expect(r.ok).toBe(false);
    if (!r.ok) { expect(r.status).toBe(409); expect(r.expectedStep).toBe(1); expect(r.currentStep).toBe(0); }
  });
  it("rejects repeats and steps past the seal with 409", () => {
    const s1 = advanceState(initialState(), 1);
    expect(s1.ok).toBe(true);
    if (s1.ok) {
      const repeat = advanceState(s1.state, 1);
      expect(repeat.ok).toBe(false);
      if (!repeat.ok) expect(repeat.status).toBe(409);
    }
    const sealed = advanceState(runFullScenario(), 5);
    expect(sealed.ok).toBe(false);
    if (!sealed.ok) { expect(sealed.status).toBe(409); expect(sealed.expectedStep).toBeNull(); }
  });
  it("rejects invalid steps with 400", () => {
    for (const bad of [0, 6, 1.5, "2", undefined]) {
      const r = advanceState(initialState(), bad);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.status).toBe(400);
    }
  });
  it("persists per session and reset clears memory + run together", () => {
    const a = getSession(null);
    const adv = advanceState(a.state, 1);
    if (!adv.ok) throw new Error("step 1 should pass");
    const adv2 = advanceState(adv.state, 2);
    if (!adv2.ok) throw new Error("step 2 should pass");
    saveSession(a.id, adv2.state);
    const again = getSession(`pl_session=${a.id}`);
    expect(again.isNew).toBe(false);
    expect(again.state.step).toBe(2);
    expect(again.state.facts.find((f) => f.id === "fact-term-15")?.state).toBe("shared");
    const reset = resetSession(a.id);
    expect(reset.step).toBe(0);
    expect(reset.packet).toBeNull();
    expect(reset.facts.find((f) => f.id === "fact-term-15")?.state).toBe("proposed");
    expect(getSession(`pl_session=${a.id}`).state.step).toBe(0);
    // a different visitor is unaffected
    expect(getSession(null).state.step).toBe(0);
  });
});

import { persistRunToMeko, type MekoAdapter } from "@/lib/meko";
import { stateAtStep } from "@/lib/session";
describe("meko failure fallback + cross-instance persistence", () => {
  it("persistRunToMeko never throws when Meko write fails", async () => {
    const broken = {
      kind: "http",
      appendTrace: async () => { throw new Error("Meko API 404: Not Found"); },
      saveArtifact: async () => { throw new Error("Meko API 404: Not Found"); },
    } as unknown as MekoAdapter;
    const r = await persistRunToMeko(broken, stateAtStep(1), 2);
    expect(r.status).toBe("degraded");
    expect(r.persisted).toBe(false);
    expect(r.error).toContain("404");
  });
  it("reconstructs state from pl_step cookie on a store miss (new instance)", () => {
    const s = getSession("pl_session=00000000-0000-4000-8000-000000000001; pl_step=3");
    expect(s.isNew).toBe(false);
    expect(s.state.step).toBe(3);
    expect(s.state.facts.find((f) => f.id === "fact-term-15")?.state).toBe("shared");
    expect(stateAtStep(5).packet?.id).toBe("PKT-2026-0042");
    expect(stateAtStep(0).step).toBe(0);
  });
});
