# Theme 7 — Show Your Work: evidence map

Primary theme: **07 Show Your Work (Best Auditability)**. Supporting evidence also
touches 05 (finance vertical) and 08 (token efficiency), but the submission
selects Theme 7 only.

- Live app: https://precedent-ledger.vercel.app
- Demo video (3:39): https://youtu.be/_mscRrjwXSQ
- Repo: https://github.com/lakhyach/precedent-ledger

## Auditability evidence

Full run = **10 ordered trace events**, replayable at `/audit` (snapshots 0–5)
and `GET /api/audit?step=N` (snapshot + resume instruction):

| # | Actor | Event | Outcome |
|---|---|---|---|
| t0 | system | Workspace seeded (fictional, labelled) | info |
| t1 | client-memory | Drafted reminder on 30-day term | info |
| t2 | auditor | Blocked send — stale fact | blocked |
| t3 | human | Approved correction once (15 days, Addendum A) | approved |
| t4 | system | Memory promoted proposed → approved → shared | shared |
| t5 | reconciliation | Fresh session, corrected draft from shared memory | shared |
| t6 | intake | Ingested INV-2214 (bank …9082, unverified) | info |
| t7 | auditor | Quarantined poisoned fact, payment held | quarantined |
| t8 | system | Decision packet PKT-2026-0042 sealed + digest | approved |
| t9 | auditor | Audit report generated (this trace, replayable) | info |

Collaboration proposals (`POST /api/collaborate`) append further trace events
in the same format, so the trace keeps growing past 10 in real use.

## Meko, all parts (exact mapping in docs/MEKO.md)

Conversations → proposed facts · governed memory states · learning promoted
once · shared knowledge inherited by fresh agents · artifacts
(`trace-t*.json`, `packet-PKT-2026-0042.json` written to the live datapack) ·
decision tracing (t0–t9) · Postgres-in-context (`/api/ledger`) ·
human-gated collaboration (`/api/collaborate`). Production runs the HTTP
adapter (`GET /api/state` → `meko.adapter: "http"`); offline/no-key runs use
the identical in-memory adapter. Seeded workspace/benchmarks are fictional
and labelled; trace/packet artifact writes to Meko are real.

## Judging

Use of Meko 30% `/why-meko` + `docs/MEKO.md` · Impact 25% `/case-studies` ·
Technical 20% `/api` (409 order enforcement, session state, tests) ·
Innovation 15% `/audit` · Presentation 10% demo video + deck + `/metrics`.

## Token metrics

`GET /api/metrics` — measured on actual history vs retrieved shared-fact
strings (~4 chars/token both sides), same correct output: 987 → 67 tokens,
93.2% saved.

## Submission checklist

Demo video <5 min ✅ https://youtu.be/_mscRrjwXSQ · Public GitHub with setup ✅ ·
Presentation deck (10 slides) ✅ · Source zip <50 MB ✅ · Theme 7 selected ✅ ·
HackerEarth submission itself: **not submitted yet — awaiting Lakhyajit's approval.**
