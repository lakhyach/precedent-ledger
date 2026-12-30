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
  constructor(
    private baseUrl: string,
    private apiKey: string,
    private workspaceId?: string,
  ) {}

  private async call<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl.replace(/\/$/, "")}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
        ...(this.workspaceId ? { "X-Meko-Workspace": this.workspaceId } : {}),
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) throw new Error(`Meko API ${res.status}: ${await res.text()}`);
    return res.json() as Promise<T>;
  }

  listFacts() { return this.call<MemoryFact[]>("/v1/memory/facts"); }
  proposeFact(fact: MemoryFact) {
    return this.call<MemoryFact>("/v1/memory/facts", { method: "POST", body: JSON.stringify(fact) });
  }
  promoteFact(id: string, to: "approved" | "shared" | "quarantined", approver: string) {
    return this.call<MemoryFact>(`/v1/memory/facts/${encodeURIComponent(id)}/promote`, {
      method: "POST",
      body: JSON.stringify({ to, approver }),
    });
  }
  async appendTrace(event: TraceEvent) {
    await this.call("/v1/traces", { method: "POST", body: JSON.stringify(event) });
  }
  listTrace() { return this.call<TraceEvent[]>("/v1/traces"); }
  saveArtifact(packet: DecisionPacket) {
    return this.call<DecisionPacket>("/v1/artifacts", { method: "POST", body: JSON.stringify(packet) });
  }
  queryLedger(sql: string, params: unknown[] = []) {
    return this.call<Record<string, unknown>[]>("/v1/ledger/query", {
      method: "POST",
      body: JSON.stringify({ sql, params }),
    });
  }
}

let singleton: MekoAdapter | null = null;
export function getMekoAdapter(): MekoAdapter {
  if (singleton) return singleton;
  const url = process.env.MEKO_API_URL;
  const key = process.env.MEKO_API_KEY;
  singleton = url && key
    ? new HttpMekoAdapter(url, key, process.env.MEKO_WORKSPACE_ID)
    : new InMemoryMekoAdapter();
  return singleton;
}
