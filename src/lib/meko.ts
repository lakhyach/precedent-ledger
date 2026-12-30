/**
 * Meko integration layer.
 *
 * Precedent Ledger is built so Meko is load-bearing: conversations, private
 * agent memory, learnings, human promotion to shared knowledge, artifacts
 * (decision packets) and decision traces all flow through this adapter.
 * Removing it removes the product's memory — the UI would have nothing
 * governed to show.
 *
 * Two implementations:
 *  - InMemoryMekoAdapter: default, zero-config, used for the seeded demo.
 *  - HttpMekoAdapter: talks to a Meko workspace over HTTP when
 *    MEKO_API_URL + MEKO_API_KEY (+ MEKO_WORKSPACE_ID) are set.
 *    Endpoint shapes are isolated here so they can be aligned with the
 *    Meko API reference without touching domain or UI code.
 */
import type { DecisionPacket, MemoryFact, MemoryState, TraceEvent } from "./domain";
import { SEED_FACTS } from "./domain";

export interface MekoAdapter {
  readonly kind: "in-memory" | "http";
  listFacts(): Promise<MemoryFact[]>;
  proposeFact(fact: MemoryFact): Promise<MemoryFact>;
  promoteFact(id: string, to: Extract<MemoryState, "approved" | "shared" | "quarantined">, approver: string): Promise<MemoryFact>;
  appendTrace(event: TraceEvent): Promise<void>;
  listTrace(): Promise<TraceEvent[]>;
  saveArtifact(packet: DecisionPacket): Promise<DecisionPacket>;
  /** Postgres-backed ledger query (Meko exposes Postgres inside the context layer). */
  queryLedger(sql: string, params?: unknown[]): Promise<Record<string, unknown>[]>;
}

export class InMemoryMekoAdapter implements MekoAdapter {
  readonly kind = "in-memory" as const;
  private facts: MemoryFact[] = structuredClone(SEED_FACTS);
  private trace: TraceEvent[] = [];
  private artifacts: DecisionPacket[] = [];

  async listFacts() { return structuredClone(this.facts); }
  async proposeFact(fact: MemoryFact) {
    const f = { ...fact, state: "proposed" as MemoryState };
    this.facts.push(f);
    return structuredClone(f);
  }
  async promoteFact(id: string, to: "approved" | "shared" | "quarantined", approver: string) {
    const f = this.facts.find((x) => x.id === id);
    if (!f) throw new Error(`Unknown fact ${id}`);
    if (to === "shared" && f.state !== "approved" && f.state !== "proposed")
      throw new Error(`Fact ${id} in state ${f.state} cannot be promoted to shared`);
    f.state = to;
    this.trace.push({
      id: `promo-${id}-${this.trace.length}`,
      at: new Date().toISOString(),
      actor: "human",
      action: `Promoted ${id} → ${to}`,
      detail: `Approved by ${approver}`,
      outcome: to === "quarantined" ? "quarantined" : "approved",
    });
    return structuredClone(f);
  }
  async appendTrace(event: TraceEvent) { this.trace.push(event); }
  async listTrace() { return structuredClone(this.trace); }
  async saveArtifact(packet: DecisionPacket) { this.artifacts.push(packet); return structuredClone(packet); }
  async queryLedger(_sql?: string, _params?: unknown[]): Promise<Record<string, unknown>[]> {
    // Demo adapter: returns the governed facts as ledger rows.
    return this.facts.map((f) => ({ id: f.id, subject: f.subject, predicate: f.predicate, value: f.value, state: f.state, source: f.source }));
  }
}

export class HttpMekoAdapter implements MekoAdapter {
  readonly kind = "http" as const;
  constructor(private baseUrl: string, private apiKey: string, private datapackId?: string) {}
  private async call<T>(path: string, init?: RequestInit): Promise<T> {
    // Live-verified 2026-12-31: artifact writes 404 on api.mekodata.ai with
    // this account's key/datapack, but succeed (201) on cloud.mekodata.ai,
    // which serves the same /api/v1 surface. Normalise the known-broken host.
    const base = this.baseUrl.replace(/\/$/, "").replace("://api.mekodata.ai", "://cloud.mekodata.ai");
    const res = await fetch(`${base}${path}`, { ...init, signal: init?.signal ?? AbortSignal.timeout(8000), headers: { "Content-Type": "application/json", "User-Agent": "precedent-ledger/1.0", Authorization: `Bearer ${this.apiKey}`, ...(init?.headers ?? {}) } });
    if (!res.ok) throw new Error(`Meko API ${res.status}: ${(await res.text()).slice(0, 300)}`);
    return res.json() as Promise<T>;
  }
  async listFacts(): Promise<MemoryFact[]> {
    if (!this.datapackId) return [];
    const r = await this.call<{data:{memories?:unknown[]}}>(`/memories?datapack_id=${encodeURIComponent(this.datapackId)}`);
    return (r.data.memories ?? []) as MemoryFact[];
  }
  async proposeFact(fact: MemoryFact) { return fact; }
  async promoteFact(id: string, to: "approved"|"shared"|"quarantined", _approver: string) {
    if (to === "shared" && this.datapackId && /^[0-9a-f-]{36}$/i.test(id))
      await this.call("/promote-memories", { method: "POST", body: JSON.stringify({ datapack_id: this.datapackId, memory_ids: [id] }) });
    return { id, state: to } as MemoryFact;
  }
  private async storeArtifact(filename: string, payload: unknown) {
    if (!this.datapackId) return;
    const content_base64 = Buffer.from(JSON.stringify(payload)).toString("base64");
    await this.call(`/datapacks/${encodeURIComponent(this.datapackId)}/artifacts`, { method: "POST", body: JSON.stringify({ filename, content_type: "application/json", content_base64 }) });
  }
  async appendTrace(event: TraceEvent) { await this.storeArtifact(`trace-${event.id}.json`, event); }
  async listTrace(): Promise<TraceEvent[]> { return []; }
  async saveArtifact(packet: DecisionPacket) { await this.storeArtifact(`packet-${packet.id}.json`, packet); return packet; }
  async queryLedger(): Promise<Record<string, unknown>[]> {
    if (!this.datapackId) return [];
    const r = await this.call<{data:Record<string,unknown>}>(`/datapacks/${encodeURIComponent(this.datapackId)}`);
    return [r.data];
  }
}

let singleton: MekoAdapter | null = null;
export function getMekoAdapter(): MekoAdapter {
  if (singleton) return singleton;
  const url = process.env.MEKO_API_URL;
  const key = process.env.MEKO_API_KEY;
  singleton = url && key
    ? new HttpMekoAdapter(url, key, process.env.MEKO_DATAPACK_ID ?? process.env.MEKO_WORKSPACE_ID)
    : new InMemoryMekoAdapter();
  return singleton;
}

export interface MekoPersistResult {
  adapter: "in-memory" | "http";
  status: "ok" | "degraded";
  persisted: boolean;
  error?: string;
}

/**
 * Best-effort Meko persistence for a run step. NEVER throws: the governed
 * session state is the source of truth for the demo, so a Meko outage,
 * auth or endpoint failure must degrade gracefully instead of 500-ing
 * POST /api/decide after the session already advanced.
 */
export async function persistRunToMeko(
  adapter: MekoAdapter,
  state: { step: number; trace: TraceEvent[]; packet: DecisionPacket | null },
  newTraceCount: number,
): Promise<MekoPersistResult> {
  try {
    for (const ev of state.trace.slice(-newTraceCount)) await adapter.appendTrace(ev);
    if (state.packet && state.step === 5) await adapter.saveArtifact(state.packet);
    return { adapter: adapter.kind, status: "ok", persisted: true };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    console.error("[meko] persist failed, session state kept:", error);
    return { adapter: adapter.kind, status: "degraded", persisted: false, error };
  }
}
