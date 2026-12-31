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
| Decision tracing | `appendTrace` / `listTrace` — actor, action, outcome for every step; 10 events t0–t9 per full run |
| Postgres inside the context layer | `queryLedger(sql, params)` for audit questions over governed facts (`GET /api/ledger`) |
| Collaboration | `POST /api/collaborate` — any agent/human proposes; fact enters `proposed`, never shared, until human promotion |

## Running without keys (default)

No configuration needed. `getMekoAdapter()` returns `InMemoryMekoAdapter`
seeded with fictional data, so judges can run the full demo offline:

```bash
npm install && npm run dev
```

## Running against a live Meko workspace

```bash
cp .env.example .env.local
# set MEKO_API_URL, MEKO_API_KEY, MEKO_DATAPACK_ID (MEKO_WORKSPACE_ID accepted as legacy alias)
npm run dev
```

`HttpMekoAdapter` then talks to the live Meko datapack over HTTPS with bearer
auth (production verified 31 Dec 2026; artifact writes go to
`cloud.mekodata.ai/api/v1`, which serves the same surface). Exact mapping:

| App action | Meko call | Evidence |
|---|---|---|
| Each run step's new trace events | `POST /datapacks/{id}/artifacts` | `trace-t1.json` … `trace-t9.json` in the datapack |
| Sealed decision packet (step 5) | `POST /datapacks/{id}/artifacts` | `packet-PKT-2026-0042.json` |
| List governed memories | `GET /memories?datapack_id={id}` | adapter `listFacts()` |
| Promote a memory to shared | `POST /promote-memories` | adapter `promoteFact(..., "shared", approver)` |
| Ledger/datapack read | `GET /datapacks/{id}` | adapter `queryLedger()` |

Persistence is best-effort and never throws: `POST /api/decide` returns
`meko: {adapter: "http", status: "ok", persisted: true}` on success and
`status: "degraded"` if Meko is unreachable, with session state kept either
way. Honest boundary: the seeded fact table is fictional demo data held in
server session state; what is written to and verifiable in the live datapack
is the decision trace + sealed packet artifacts above. No keys are committed
to this repo.

## Governance invariants enforced in code

1. Drafting agents read **shared** facts only.
2. A proposed fact that supersedes a shared fact **blocks** dependent drafts
   until a human decides (Auditor).
3. Superseded facts are closed, never deleted — history stays auditable.
4. A fact conflicting with a verified shared fact from a low-confidence
   source is **quarantined** with its dependent documents.
5. Every decision seals into a versioned packet: decision, rationale,
   sources, approvals, digest.
