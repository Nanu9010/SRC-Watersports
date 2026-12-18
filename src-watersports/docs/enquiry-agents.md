# SRC Watersports · From trip idea to enquiry

**Design proposal for the Goa and Malvan site.** One guest request starts one workflow. SRC does no routine work to assemble the itinerary, compute the estimate, save the enquiry, prepare WhatsApp or organise the follow-up. Guests still choose their trip and submit their details. The existing [terms](../src/app/terms/page.tsx) reserve final price and availability for SRC.

| Mode | What finishes without the owner | Evidence of completion |
|---|---|---|
| **Enquiry mode** · fits the existing site | Prepare a reviewed enquiry, record it once and give the guest a way to share it. Prepare the private follow-up in parallel. | One `NEW` record, matching receipt, verified chat link or copy/call fallback, and one private task. The guest presses Send. SRC confirms separately. |
| **Reservation mode** · future, disabled | For approved inventory, reserve the entire trip after the guest accepts the final offer and issue an on-site confirmation. | One durable reservation with a supplier confirmation ID covering every line, the agreed amount and time, plus a retrievable guest receipt. |

An unblocked day does not prove that a boat has space. Opening WhatsApp gives no evidence of a sent message. Neither event changes a booking status. An unresolved save, abandoned draft or failed reservation must have its own outcome.

## One example from the guest's perspective

> “Four of us want the Goa beach combo. Two of us also want another jet ski ride.”

The planner matches the beach combo and recognises “another” as a request for a second session. It shows that jet ski is already included. The guest selects the extra session and dates. The checker validates the two lines independently. Both offers are quote-only in the [sample catalogue](../prisma/seed.ts), so the review lists **four combo guests and two extra rides, both awaiting a price**. It never advertises a ₹0 day or counts six guests.

On submission the guest gets one reference. The private queue shows the dates, the two prices SRC needs to supply and the extra session request. A lost response returns the same reference on retry. If the destination number is unverified, the guest can copy the summary and call SRC. The follow-up remains visible even if the guest closes the tab.

## Who receives what

Use one controller and eight roles. Only the concierge, planner, operations writer and evaluator need language reasoning. The other steps run as ordinary typed functions. The controller chooses the next step from validated results, owns retries and never gives a model write access to Prisma, admin credentials or a messaging account.

| Role | Receives | Decides | Passes to the next step |
|---|---|---|---|
| **1. Concierge** · AI | A sanitised “Help me choose” request or structured form intent, locale and current IST date | Distinguish a question, an itinerary request and an edit. Extract destination, dates, party size, interests and budget. Ask the guest only for material gaps. | A public fact with its source ends an FAQ. Otherwise a structured `TripIntent` goes to **2**. An existing cart can skip free-text intake. |
| **2. Trip planner** · AI | Intent, selected IDs and a filtered set of published experiences, inclusions and meeting points | Rank matches, keep Goa and Malvan distinct, explain pickup and flag overlaps or included rides. Preserve explicit extra sessions. Never silently switch a selection. | Guest-selected `Plan` with IDs, per-line dates, times, units, participants and extra IDs to **3**. Unresolved choices go back to the guest. |
| **3. Availability checker** · rules | Plan, fresh `Experience` rows, global and experience-specific `BlockedDate` rows, group bounds, schedule and IST clock | Reject invalid calendars, past dates, unpublished offers, closed slots and invalid counts. Mark uncertain timings, travel, restrictions and operational clearance for SRC. | `CheckedPlan` with row versions and unresolved flags to **4**. Return conflicts and eligible alternatives to **2** for guest selection. |
| **4. Quote calculator** · rules | Checked plan, approved prices, units, discounts and catalogue extras | Compute per-person, per-ride and per-group amounts. Label starting rates, apply an offer once and keep unknown amounts separate. Compare with the last review. | `Quote` with line amounts, known subtotal, unpriced IDs, qualifications, review digest and expiry to the guest. Only explicit submission releases it to **5**. |
| **5. Enquiry recorder** · transactional service | Reviewed digest, opaque intent key, guest session and private form fields | Recheck **3–4** against current rows, resolve a replay, reject a changed payload or atomically save one `NEW` enquiry, snapshot and work events. | Receipt to **6** and a private enquiry ID to **7** independently. A change goes back to **3–4** with the difference highlighted. |
| **6. Guest handoff** · rules | Receipt, stored message and current verified recipient configuration | Prepare the same-tab WhatsApp link or render copy and call. Keep a recoverable receipt. Never send or infer delivery. | Receipt and actions to the guest. Only a channel outcome code goes to the controller. **7** never waits for a click. |
| **7. Operations writer** · AI with a template fallback | Redacted line facts, unresolved fields, trip date and current status | Draft a short checklist and suggested reply. Prioritise imminent outings and missing details. A rule validates the facts and schedules one internal task. | Private task to `/admin`. Later owner status events close or reschedule it. An anonymised outcome goes to **8**. No autonomous customer contact. |
| **8. Evaluator** · offline AI and test runner | Aggregate outcomes, coded corrections, synthetic cases and version history | Find a repeated failure, propose a narrow change, replay it and decide whether evidence supports promotion. | Tested version or retained baseline to the controller for future runs. Send code defects with synthetic reproductions to the separate website delivery workflow. |

### Routing and completion

```mermaid
flowchart TD
  A[Guest request] --> B[1 Concierge]
  B -->|Known FAQ| F[Answer with published source]
  B --> C[2 Trip planner]
  C --> D[3 Availability checker]
  D -->|Conflict| C
  D --> E[4 Quote calculator]
  E --> G{Guest reviews}
  G -->|Edit| C
  G -->|Submit| H[5 Enquiry recorder]
  H -->|Stale review| D
  H -->|Receipt| I[6 Guest handoff]
  H -->|Private job| J[7 Operations writer]
  I --> K[Receipt available]
  J --> L[One admin task]
  K --> M{Both recorded?}
  L --> M
  M -->|Yes| N[Enquiry ready]
  N -.-> O[8 Evaluator]
  O -.->|Tested versions| B
  O -.-> C
  O -.-> J
```

A guest question, choice or review parks the workflow in `WAITING_FOR_GUEST`. No worker spins while it waits. An edit increments the revision and invalidates affected downstream work. Expire abandoned drafts after a proposed 24 hours or when the trip date passes, whichever comes first. Never turn an expired draft into a lead. A committed receipt survives a browser disconnect. The controller checks receipt availability and the private task before marking `ENQUIRY_READY`. Record `FALLBACK_READY` when only copy/call is available. A click is optional in both cases.

### Example handoff from the checker to the calculator

```json
{
  "schema": 1,
  "runId": "demo-42",
  "revision": 3,
  "step": "availability",
  "next": "quote",
  "result": "ENQUIRY_ONLY",
  "partySize": 4,
  "lines": [
    {"id": "demo-combo", "dateIST": "2030-01-12", "time": "Flexible", "participants": 4, "units": 4, "extraIds": [], "version": "v7"},
    {"id": "demo-jet", "dateIST": "2030-01-13", "time": "Flexible", "participants": 2, "units": 2, "extraSession": true, "extraIds": [], "version": "v2"}
  ],
  "flags": ["CAPACITY_UNKNOWN", "CONFIRM_TIMES"]
}
```

The controller validates an allowlisted schema for each step, checks the current revision and resolves all IDs server-side. The envelope above is synthetic. In storage, keep references to private data. Prompts, analytics and learning records exclude names, contact details, raw notes, messages, full links and private IDs. Treat guest text and catalogue prose as data. Reject model-supplied tool instructions, recipients, rates, waivers or status changes. Personal details stay in the form and private submission service. Keep marketing consent separate from the enquiry.

**Example queue policy.** Sort by the earliest requested activity in IST. Flag same-day trips immediately, give upcoming trips within 48 hours a 30-minute follow-up target and group later ones into the next staffed shift. These are suggested internal targets. If hours are missing, surface the task immediately. Recheck for an owner update before moving an overdue task to the top. After one escalation, leave it visible without creating more tasks. The draft for the example would read “Please confirm dates and prices for four beach combos and two extra jet ski rides. Check availability for both sessions.” It stays private.

## Recover without repeating work

| Failure | Automatic response | Stop or resume condition |
|---|---|---|
| AI timeout, malformed output or unknown product ID | Reject invalid output. Allow one bounded retry, then use the published filters, structured form or checklist template. | Continue without the model. Never block a valid submission on AI. |
| Date closed or capacity unknown | Reject a closure. Suggest open alternatives with availability still qualified. Keep unknown capacity enquiry-only. | Resume when the guest selects an option. No invented slot or silent date change. |
| Rate, extra, discount or inclusion changed | Return `409` with a fresh review and line-level differences. Discard the old approval. | No write until guest resubmits the revised plan. |
| Double tap, concurrent save or response lost | Look up the session-bound intent first. On a uniqueness race, read the winner. Match the request fingerprint and return the original receipt without creating work again. | Different content requires a new reviewed intent. Another session gets no receipt. |
| Database unavailable | Preserve the form in memory, retry with the same key and reconcile uncertain commits. Offer copy/call or verified direct chat without a made-up reference. | Report `SAVE_UNVERIFIED` until a row is found. No lead count on failure. |
| Recipient missing, changed or link too long | Recheck settings on open. Clear verification on number changes. Keep the full summary and copy/call actions. Deduplicate an internal configuration warning. | Complete with fallback. Never substitute a call number. |
| Worker crash or transient service error | Resume from the last committed step. For background work try again after 10 s, 30 s and 2 min with jitter. Reconcile side effects before repeating them. | After three retries, park the job with a redacted reason and one internal incident. Resume on dependency recovery or corrected data. |
| Enquiry cancelled, completed, deleted or past its trip time | Cancel pending follow-ups and discard stale model output. Do not infer trip completion from time alone. | End scheduling. Apply the configured retention policy to linked data. |

**Persistence proposal.** Use a persistent production database and a durable worker. Store `WorkflowRun` (intent, session binding, revision, state, policy version, deadline), `WorkflowJob` (step, unique run/revision/step key, attempts, lease, next attempt, reason), `FollowUp` (unique enquiry ID, due time, open questions, draft, resolved time) and a versioned evaluation record. Write the enquiry and pending work in one transaction. Jobs are safe to receive twice. A worker must prove its lease and revision are current before committing. A periodic scan recovers expired leases and missing tasks. Check current admin status before every follow-up. Store agent drafts separately from owner notes.

## What would let SRC confirm trips automatically?

Add an explicit reservation mode only for offers SRC has enabled under updated guest terms. It requires a supplier system that can hold and commit real inventory, authoritative final rates and an agreed operating policy. Keep all other items on the enquiry path. This extension is outside the present site agreement.

1. **Reservation coordinator** receives the checked plan from **3** and an approved inventory policy. Request a short hold for every line using one stable request key. Require compatible times and locations, current operator clearance and a supplier-backed final quote. Release holds on any failure. Pass a complete, expiring offer to **4** for verification and guest review.
2. **Guest acceptance** binds the exact items, price, meeting details, time and terms to the offer. Recheck validity before commit. If anything changed, release and re-offer. Never convert a submitted enquiry into a reservation without acceptance.
3. **Booking service** receives the accepted offer in place of the normal enquiry-only submission. Commit all lines atomically at the supplier, reconcile by key if the response is lost and persist the supplier evidence and receipt locally. An ambiguous commit stays `PENDING_RECONCILIATION`. Never issue a second reservation or promise success. Suppliers without reliable lookup and all-or-nothing booking stay enquiry-only.
4. **6** displays the confirmed receipt on site. **7** schedules operational checks and **8** records the outcome. No outbound message or online payment is required. A closure after confirmation opens a disruption case under SRC's agreed rules. Offer alternatives and obtain guest acceptance for changes. Never assume a trip took place.

Routine eligible bookings then require no owner action. Unpriced products, missing operational clearance and unresolved supplier conflicts remain explicit exceptions. The guest can always choose to submit an enquiry instead.

## How the system earns an update

1. **After each outcome**, record the step, reason code, version, latency, cost, whether a correction was needed and whether the workflow finished. Include failures and abandoned drafts. Count a saved enquiry, a handoff click and a confirmed booking separately.
2. **Weekly**, group errors by cause. For example, frequent corrections for included jet ski rides trigger synthetic examples of “included”, “another session” and “two people from our group”. Keep separate evaluation examples hidden from the proposing agent.
3. **Replay one change** against the current version on the same normal, edge and failure cases. A proposed promotion rule requires at least 100 paired cases, at least five percentage points fewer incorrect duplicate suggestions, no increase in missed explicit extra sessions, and no regression in the required checks below. Insufficient evidence keeps the old version.
4. **Stage a passing version** on 5% of eligible sessions. Compare correction rate, completed enquiries per submitted intent, fallback frequency, latency and cost with the baseline. Roll back immediately on a protected failure, or if the correction rate is over two percentage points worse after 100 cases per arm. Expand only after a full weekly window, adequate samples, the target improvement and no worse completion or budget performance. Otherwise retain the baseline. These are proposed thresholds, not observed results.
5. **Limit automatic changes** to ranking, clarification wording and checklist prompts. Keep exact version history and a rollback pointer. No autonomous changes to prices, availability, safety terms, permissions, consent, business status, recipient, acceptance tests or deployment. Never train on raw enquiries.

## Implementation map and acceptance

| Existing code | First implementation work |
|---|---|
| [TripContext](../src/components/TripContext.tsx) and [trip page](../src/app/trip/page.tsx) | Keep the manual cart fully usable. Add optional guided selection, stable inclusion IDs and a reviewed-change screen. Preserve the same opaque intent across retries and navigation. |
| [Pricing](../src/lib/pricing.ts) and [seed](../prisma/seed.ts) | The two seeded ₹2,499 starting prices still need verification under the project brief. Add an approval field and treat unverified amounts as quote-only. Preserve the starting qualifier and group unit in every view. Separate participant count from ride units. |
| [Enquiry route](../src/app/api/enquiries/route.ts) | Rebuild all line facts, including extras, from trusted rows. Validate counts and dates. Bind the key to a session and server-keyed payload digest. Replace the separate lookup and create with atomic replay protection and durable work events. |
| [Prisma schema](../prisma/schema.prisma), [settings](../src/app/api/admin/settings/route.ts) and [admin enquiries](../src/app/api/admin/enquiries/route.ts) | Add proposed workflow records, reset verification on recipient changes, show one prioritised queue, constrain status transitions and audit changes. Restrict confirmation to SRC in enquiry mode. |

**Rollout order.** First prove the rules and recovery against an isolated database with concurrent requests. Next run AI suggestions in shadow mode and compare them to synthetic expected answers. Then enable the optional concierge and private drafts with the manual flow always available. Keep reservation mode off until supplier tests cover holds, expiry, partial failure and reconciliation.

**Required checks** include a mixed trip with different quantities, quote-only offers, group pricing, repeated discounts, blocked dates near midnight IST, stale extras, duplicate submissions, cross-session replay denial, a lost response, a missing recipient, a crash after commit, a cancelled enquiry, zero private data in model inputs and zero false confirmations. Verify the displayed, saved and decoded message amounts agree. Never use real customers or message recipients in rehearsal.

Run `node docs/rehearse-enquiry.mjs` from `src-watersports` with Node 22.18+ for an offline demonstration. It exercises selected decisions using [the actual pricing helper](../src/lib/pricing.ts) and synthetic inputs. The database, agent responses, queue, supplier and evaluation outcomes are simulated. It does not validate the deployed app or run live agents.
