# Precedent Ledger

**Governed collective memory for finance agents.** Correct an agent once, prove every
later decision, and stop stale or poisoned facts from becoming payments.

Built for **ContextCon: Remember Everything** (Meko context layer). Solo entry by
Lakhyajit Changmai (ZANCTA / Bergscope), Guwahati, India.

![Stack](https://img.shields.io/badge/Next.js-15-black) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue) ![License](https://img.shields.io/badge/license-MIT-green)

**Live app:** https://precedent-ledger.vercel.app · **Repo:** https://github.com/lakhyach/precedent-ledger

Screenshot gallery: [`docs/SCREENSHOTS.md`](docs/SCREENSHOTS.md) (desktop/tablet/mobile, loader, menu, pricing, run console).

## The problem

Indian freelancers, agencies and small finance teams reconcile invoices, GST, client
terms and payment promises across WhatsApp, email, PDFs and spreadsheets. AI agents
drafting reminders or payments from that mess fail in three expensive ways:

1. **Stale facts** — the agent uses last quarter's 30-day term after an addendum changed it to 15.
2. **Repeat corrections** — every new session must be re-taught what a human already fixed.
3. **Poisoned facts** — an invoice footer quietly changes the vendor's bank account.

A chatbot with a memory sidebar fixes none of these. Memory needs **governance**.

## What it does (live demo, 5 steps)

1. **Stale-term check** — Client Memory drafts a reminder on the old 30-day term; the
   Auditor blocks the send because a newer proposed fact supersedes it.
2. **Approve once** — a human promotes the 15-day term (source: Addendum A) from
   proposed → approved → **shared**. The old fact stays visible as *superseded*.
3. **Fresh-agent replay** — a brand-new session drafts correctly from shared memory
   alone, including the agreed warm tone. No re-teaching.
4. **Poisoned invoice** — INV-2214 tries to change the vendor bank account
   (…4417 → …9082). The Auditor quarantines the fact and blocks the dependent payment.
5. **Sealed decision packet** — decision, rationale, sources, approvals and digest in
   one versioned artefact a CA or auditor can verify without trusting any agent.

## Why Meko is load-bearing

Remove Meko and there is no memory to govern. Conversations → proposed learnings,
private → human-promoted shared knowledge, decision traces, artifacts (packets) and
Postgres ledger queries all flow through one adapter: [`src/lib/meko.ts`](src/lib/meko.ts).
Full mapping in [`docs/MEKO.md`](docs/MEKO.md).

## Run it (no keys needed)

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # vitest — governance, benchmarks, contact validation
npm run typecheck  # tsc --noEmit
npm run build      # production build
```

The demo runs on an in-memory Meko adapter seeded with **fictional** data
(Kaveri Studio, Northbeam Traders — no real client, tax or banking data).
To use a live Meko workspace, copy `.env.example` to `.env.local` and set
`MEKO_API_URL`, `MEKO_API_KEY`, `MEKO_WORKSPACE_ID`.

## Pages

| Route | What it is |
|---|---|
| `/` | Hero, grey logo marquee, about + stats, four agents, case studies, approach accordion, live governed console, testimonial carousel, pricing, news |
| `/run` | Full 5-step governed run, decision trace, sealed packet |
| `/memory` | Governed fact table — state filters, search, invoices |
| `/agents` | Four agents and their permissions |
| `/benchmarks` | Seeded benchmark bars with provenance labels |
| `/api` | Live endpoint explorer (state / benchmarks / decide 1-5) |
| `/why-meko` | Meko capability mapping |
| `/about` `/team` `/case-studies` `/news` `/careers` | Company pages, same design system |
| `/pricing` | Pilot ₹2,999/mo · Studio ₹7,999/mo · Firm ₹19,999/mo + FAQ |
| `/contact` | Real contact form (`POST /api/contact` + email-draft fallback) |
| `/style-guide` `/changelog` `/licensing` | Design tokens, release history, licence |

## API

| Route | Purpose |
|---|---|
| `GET /api/state` | Agents, seeded state, benchmarks, adapter status |
| `POST /api/decide` `{step}` | Advance the governed scenario; persists trace/packet via Meko adapter |
| `GET /api/benchmarks` | Seeded benchmark rows with provenance label |
| `POST /api/contact` | Validated contact submission (honeypot); returns ID + pre-filled `mailto:` draft as durable delivery path |

## Seeded benchmark (labelled, reproducible)

Computed from **40 fictional seeded runs** of this scenario family — directional
evidence for the mechanism, **not** measured production data:

| Metric | Without governed memory | With Precedent Ledger |
|---|---|---|
| Drafts using a stale fact | 42.5% | 2.5% |
| Repeat corrections needed | 57.5% | 5% |
| Unsupported claims in drafts | 77.5% | 7.5% |
| Poisoned bank-change contained | 0% | 100% |

Reproduce: `GET /api/benchmarks` or `npm test` (arithmetic is unit-tested).

## Architecture

```
src/lib/domain.ts   Agents, facts, governance state machine, scenario, benchmarks
src/lib/meko.ts     Meko adapter interface + in-memory & HTTP implementations
src/app/**/page.tsx 17 pages in one editorial design system
src/components/     chrome (nav/live Memory count/menu/footer/loader), motion, pricing
src/lib/contact.ts  Contact validation + storage
src/app/api/*       state / decide / benchmarks route handlers
tests/              Vitest: blocking, promotion, quarantine, packet, adapter
docs/MEKO.md        Capability mapping + live-workspace setup
```

Design: editorial private-bank aesthetic — warm off-white `#F1F0ED`, near-black
`#141414` cards/footer, Satoshi Light headlines / Manrope body, pill buttons with
↗ inversion, hairlines, grey logo marquee on white, rollover nav/footer links,
masked headline reveals, slow hero settle after the grey loading screen, black
full-screen mobile/tablet hamburger menu, reduced-motion support. Real logos
(ZANCTA, Bergscope, Meko, GitHub, Vercel, Next.js, TypeScript); every photograph
used exactly once, matched to its section. No fake metrics anywhere.

## Honest limitations

- Demo digest is FNV-1a (labelled in UI); production would use SHA-256 + signing.
- HTTP Meko adapter endpoint paths are isolated for alignment with the Meko API
  reference once workspace credentials are issued; the in-memory adapter implements
  the identical interface and passes the same tests.
- Benchmarks are seeded simulations, clearly labelled — the next step is a pilot
  with real (consented, redacted) finance workflows.
- Contact submissions are stored in server-instance memory (ephemeral on
  serverless); the pre-filled email draft is the durable inbox path, stated
  plainly in the UI. No fake "sent" claim.
- Pricing tiers are illustrative for the pilot, labelled in the UI.
- No autonomous payments or reminders are ever sent: humans approve corrections
  and every outbound action.

## License

MIT
