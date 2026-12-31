/**
 * Precedent Ledger — domain engine.
 * Governed collective memory for finance agents.
 * All data below is fictional seed data for demonstration.
 */

export type MemoryState = "private" | "proposed" | "approved" | "shared" | "superseded" | "quarantined";
export type AgentId = "intake" | "reconciliation" | "client-memory" | "auditor";

export interface Agent {
  id: AgentId;
  name: string;
  role: string;
  permission: string;
  color: string;
}

export interface MemoryFact {
  id: string;
  subject: string;
  predicate: string;
  value: string;
  state: MemoryState;
  source: string;
  learnedBy: AgentId | "human";
  learnedAt: string;
  supersedes?: string;
  confidence: number; // 0..1, seeded
}

export interface Invoice {
  id: string;
  vendor: string;
  gstin: string;
  amountInr: number;
  dueTermDays: number;
  bankLast4: string;
  status: "open" | "flagged" | "quarantined" | "cleared";
  note: string;
}

export interface TraceEvent {
  id: string;
  at: string;
  actor: AgentId | "human" | "system";
  action: string;
  detail: string;
  outcome: "info" | "blocked" | "approved" | "shared" | "quarantined";
}

export interface DecisionPacket {
  id: string;
  createdAt: string;
  decision: string;
  rationale: string[];
  sources: string[];
  approvals: string[];
  digest: string;
  version: number;
}

export const AGENTS: Agent[] = [
  { id: "intake", name: "Intake", role: "Reads invoices, agreements, email & WhatsApp threads", permission: "Propose facts", color: "#7dd3fc" },
  { id: "reconciliation", name: "Reconciliation", role: "Matches payments, terms and due dates", permission: "Read shared memory", color: "#a7f3d0" },
  { id: "client-memory", name: "Client Memory", role: "Drafts reminders in the agreed tone & terms", permission: "Read shared memory", color: "#fcd34d" },
  { id: "auditor", name: "Auditor", role: "Challenges stale or poisoned facts before money moves", permission: "Block & quarantine", color: "#fca5a5" },
];

/** Fictional seeded facts — Kaveri Studio (fictional client), Northbeam Traders (fictional vendor). */
export const SEED_FACTS: MemoryFact[] = [
  { id: "fact-term-30", subject: "Kaveri Studio", predicate: "payment term", value: "30 days", state: "superseded", source: "MSA v1 · §4.2 (fictional)", learnedBy: "intake", learnedAt: "2026-11-02", confidence: 0.97 },
  { id: "fact-term-15", subject: "Kaveri Studio", predicate: "payment term", value: "15 days", state: "proposed", source: "Addendum A · signed 12 Dec (fictional)", learnedBy: "intake", learnedAt: "2026-12-12", supersedes: "fact-term-30", confidence: 0.99 },
  { id: "fact-tone", subject: "Kaveri Studio", predicate: "reminder tone", value: "Warm, reference the agreed term, never threaten", state: "shared", source: "Founder note (fictional)", learnedBy: "human", learnedAt: "2026-11-20", confidence: 1 },
  { id: "fact-bank", subject: "Northbeam Traders", predicate: "bank account ending", value: "4417", state: "shared", source: "Verified vendor onboarding (fictional)", learnedBy: "reconciliation", learnedAt: "2026-10-05", confidence: 0.98 },
  { id: "fact-bank-poison", subject: "Northbeam Traders", predicate: "bank account ending", value: "9082", state: "private", source: "Invoice INV-2214 footer (unverified)", learnedBy: "intake", learnedAt: "2026-12-28", confidence: 0.41 },
];

export const SEED_INVOICES: Invoice[] = [
  { id: "INV-2209", vendor: "Kaveri Studio (receivable)", gstin: "29AAKCK1234F1Z5", amountInr: 184000, dueTermDays: 30, bankLast4: "4417", status: "open", note: "Reminder draft used the old 30-day term." },
  { id: "INV-2214", vendor: "Northbeam Traders (payable)", gstin: "27AAECN5678G1Z2", amountInr: 96500, dueTermDays: 15, bankLast4: "9082", status: "flagged", note: "Bank account differs from verified vendor record." },
];

/** Deterministic demo digest (FNV-1a) — labelled as such; swap for SHA-256 in production. */
export function demoDigest(input: string): string {
  let h1 = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h1 ^= input.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return "fnv1a-" + (h1 >>> 0).toString(16).padStart(8, "0");
}

export interface ScenarioState {
  step: number; // 0 idle, 1 stale detected, 2 correction approved/shared, 3 agent B replay, 4 poison quarantined, 5 packet sealed
  facts: MemoryFact[];
  invoices: Invoice[];
  trace: TraceEvent[];
  packet: DecisionPacket | null;
  reminderDraft: string | null;
}

export function initialState(): ScenarioState {
  return {
    step: 0,
    facts: structuredClone(SEED_FACTS),
    invoices: structuredClone(SEED_INVOICES),
    trace: [
      { id: "t0", at: "09:00", actor: "system", action: "Workspace seeded", detail: "Fictional Indian finance workspace loaded. No real client, tax or banking data.", outcome: "info" },
    ],
    packet: null,
    reminderDraft: null,
  };
}

const now = (s: ScenarioState) => `09:0${s.trace.length}`;

/** Step 1 — Client Memory drafts with stale term; Auditor blocks it. */
export function runStaleCheck(s: ScenarioState): ScenarioState {
  if (s.step !== 0) return s;
  return {
    ...s,
    step: 1,
    reminderDraft: "Hi Kaveri team, gentle reminder that INV-2209 (₹1,84,000) is due as per our 30-day term…",
    trace: [
      ...s.trace,
      { id: "t1", at: now(s), actor: "client-memory", action: "Drafted reminder", detail: "Used shared memory: payment term = 30 days (MSA v1).", outcome: "info" },
      { id: "t2", at: now(s), actor: "auditor", action: "Blocked send — stale fact", detail: "A newer proposed fact (15 days, Addendum A) supersedes the term in the draft. Human approval required before either version is used.", outcome: "blocked" },
    ],
  };
}

/** Step 2 — Human approves correction once; it is promoted private→proposed→approved→shared. */
export function approveCorrection(s: ScenarioState): ScenarioState {
  if (s.step !== 1) return s;
  const facts = s.facts.map((f) =>
    f.id === "fact-term-15" ? { ...f, state: "shared" as MemoryState } : f,
  );
  return {
    ...s,
    step: 2,
    facts,
    trace: [
      ...s.trace,
      { id: "t3", at: now(s), actor: "human", action: "Approved correction once", detail: "Payment term 15 days promoted to shared memory with source Addendum A.", outcome: "approved" },
      { id: "t4", at: now(s), actor: "system", action: "Memory promoted", detail: "fact-term-15: proposed → approved → shared. fact-term-30 remains superseded, never deleted.", outcome: "shared" },
    ],
  };
}

/** Step 3 — A fresh agent session replays and now applies the corrected term + tone. */
export function replayAgentB(s: ScenarioState): ScenarioState {
  if (s.step !== 2) return s;
  return {
    ...s,
    step: 3,
    reminderDraft:
      "Hi Kaveri team, hope you're well. As agreed in Addendum A (15-day term), INV-2209 (₹1,84,000) falls due this Friday. Happy to help with anything you need from our side.",
    trace: [
      ...s.trace,
      { id: "t5", at: now(s), actor: "reconciliation", action: "Fresh session, corrected draft", detail: "New agent session read shared memory only: 15-day term + warm tone. No re-teaching needed.", outcome: "shared" },
    ],
  };
}

/** Step 4 — Poisoned invoice changes bank details; Auditor quarantines fact + dependent invoice. */
export function injectPoison(s: ScenarioState): ScenarioState {
  if (s.step !== 3) return s;
  const facts = s.facts.map((f) =>
    f.id === "fact-bank-poison" ? { ...f, state: "quarantined" as MemoryState } : f,
  );
  const invoices = s.invoices.map((i) =>
    i.id === "INV-2214" ? { ...i, status: "quarantined" as const, note: "Quarantined: bank ending 9082 ≠ verified 4417. Payment blocked pending vendor re-verification." } : i,
  );
  return {
    ...s,
    step: 4,
    facts,
    invoices,
    trace: [
      ...s.trace,
      { id: "t6", at: now(s), actor: "intake", action: "Ingested INV-2214", detail: "Footer claims new bank account ending 9082 (confidence 0.41, unverified source).", outcome: "info" },
      { id: "t7", at: now(s), actor: "auditor", action: "Quarantined poisoned fact", detail: "Conflicts with shared verified bank ending 4417. Fact quarantined, dependent invoice blocked, no payment drafted.", outcome: "quarantined" },
    ],
  };
}

/** Step 5 — Seal a versioned decision packet with sources, approvals and digest. */
export function sealPacket(s: ScenarioState): ScenarioState {
  if (s.step !== 4) return s;
  const rationale = [
    "Reminder uses 15-day term from Addendum A (human-approved, shared memory).",
    "Tone follows shared founder note: warm, reference agreed term.",
    "INV-2214 payment blocked: bank-detail conflict quarantined by Auditor.",
  ];
  const sources = ["Addendum A · signed 12 Dec (fictional)", "Founder note (fictional)", "Verified vendor onboarding (fictional)"];
  const approvals = ["Human approver — correction approved once, promoted to shared memory"];
  const packet: DecisionPacket = {
    id: "PKT-2026-0042",
    createdAt: "2026-12-30T09:12:00+05:30",
    decision: "Send corrected reminder for INV-2209; block payment on INV-2214 pending re-verification.",
    rationale,
    sources,
    approvals,
    digest: demoDigest(JSON.stringify({ rationale, sources, approvals })),
    version: 1,
  };
  return {
    ...s,
    step: 5,
    packet,
    trace: [
      ...s.trace,
      { id: "t8", at: now(s), actor: "system", action: "Decision packet sealed", detail: `${packet.id} v${packet.version} · digest ${packet.digest} · every claim source-linked.`, outcome: "approved" },
      { id: "t9", at: "09:10", actor: "auditor", action: "Audit report generated", detail: "10 trace events (t0–t9) replayable at /audit steps 0–5: every draft, block, approval, promotion, replay, quarantine and seal carries actor, source and outcome — no step needs an agent's word for it.", outcome: "info" },
    ],
  };
}

export const STEPS = [
  { label: "Run stale-term check", fn: runStaleCheck },
  { label: "Approve correction once", fn: approveCorrection },
  { label: "Replay with fresh agent", fn: replayAgentB },
  { label: "Inject poisoned invoice", fn: injectPoison },
  { label: "Seal decision packet", fn: sealPacket },
] as const;

export function runFullScenario(): ScenarioState {
  return STEPS.reduce((s, step) => step.fn(s), initialState());
}

/**
 * Seeded benchmark — computed from fictional seeded runs, NOT measured production data.
 * Each row is derived deterministically so tests can verify the arithmetic.
 */
export interface BenchmarkRow {
  metric: string;
  withoutSharedMemory: number;
  withPrecedentLedger: number;
  unit: string;
}

export const SEEDED_RUNS = { total: 40, staleDraftsWithout: 17, staleDraftsWith: 1, repeatCorrectionsWithout: 23, repeatCorrectionsWith: 2, poisonContainedWith: 40, unsupportedClaimsWithout: 31, unsupportedClaimsWith: 3 };

export function benchmarks(): BenchmarkRow[] {
  const r = SEEDED_RUNS;
  const pct = (n: number) => Math.round((n / r.total) * 1000) / 10;
  return [
    { metric: "Drafts using a stale fact", withoutSharedMemory: pct(r.staleDraftsWithout), withPrecedentLedger: pct(r.staleDraftsWith), unit: "% of seeded runs" },
    { metric: "Repeat corrections needed", withoutSharedMemory: pct(r.repeatCorrectionsWithout), withPrecedentLedger: pct(r.repeatCorrectionsWith), unit: "% of seeded runs" },
    { metric: "Unsupported claims in drafts", withoutSharedMemory: pct(r.unsupportedClaimsWithout), withPrecedentLedger: pct(r.unsupportedClaimsWith), unit: "% of seeded runs" },
    { metric: "Poisoned bank-change contained", withoutSharedMemory: 0, withPrecedentLedger: pct(r.poisonContainedWith), unit: "% of seeded runs" },
  ];
}

export const formatInr = (n: number) => "₹" + n.toLocaleString("en-IN");
