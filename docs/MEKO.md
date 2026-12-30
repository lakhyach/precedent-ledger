# Meko integration

Precedent Ledger treats Meko as the context layer, not a vector database.
The adapter in `src/lib/meko.ts` is the single integration seam.

## Capability mapping

| ContextCon / Meko capability | Where it is used |
|---|---|
| Conversations | Intake proposes facts from email/WhatsApp/document threads (`proposeFact`) |
| Private agent memory | Facts start `private`/`proposed`; agents cannot silently write shared truth |
| Learnings | Corrections are learnings with source + confidence (`MemoryFact`) |
| Human promotion | `promoteFact(id, "shared", approver)` — approved once, inherited by every agent |
| Shared / collaborative knowledge | `shared` facts are the only facts drafting agents may use |
| Knowledge with provenance | Every fact carries `source`, `learnedBy`, `learnedAt`, `supersedes` |
| Artifacts | Sealed decision packets saved via `saveArtifact` |
| Decision tracing | `appendTrace` / `listTrace` — actor, action, outcome for every step |
| Postgres inside the context layer | `queryLedger(sql, params)` for audit questions over governed facts |

## Running without keys (default)

No configuration needed. `getMekoAdapter()` returns `InMemoryMekoAdapter`
seeded with fictional data, so judges can run the full demo offline:

```bash
npm install && npm run dev
```

## Running against a live Meko workspace

```bash
cp .env.example .env.local
# set MEKO_API_URL, MEKO_API_KEY, MEKO_WORKSPACE_ID
npm run dev
```

`HttpMekoAdapter` then routes facts, promotion, traces, artifacts and ledger
queries to the workspace over HTTPS with bearer auth. Endpoint paths are
isolated in that one class so they can be aligned with the Meko API reference
without touching domain or UI code. No keys are committed to this repo.

## Governance invariants enforced in code

1. Drafting agents read **shared** facts only.
2. A proposed fact that supersedes a shared fact **blocks** dependent drafts
   until a human decides (Auditor).
3. Superseded facts are closed, never deleted — history stays auditable.
4. A fact conflicting with a verified shared fact from a low-confidence
   source is **quarantined** with its dependent documents.
5. Every decision seals into a versioned packet: decision, rationale,
   sources, approvals, digest.
