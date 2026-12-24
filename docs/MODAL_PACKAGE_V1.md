# Modal Package v1 — New Boards

D.L. direction, 24 Dec 2026: new-board packages first. A player who
completes XTRIX earns Developer access; through Modal they build new
boards with their own Muse and submit them for review. Nothing ships
without approval, and approval never auto-applies to the live game.

## Developer flow

1. Freed developer opens Modal (developers only).
2. Modal shows the Muse invite so they can bring their own Muse in:
   code `MW9U6L`, https://muse.ai/join — redeem in Settings within
   48 hours of joining; both sides get 1 billion Muse tokens.
3. Pick **5. CREATE NEW WORLDS**.
4. Build the package in the form, or paste/import the JSON their Muse
   prepared. Copy/download exports the same JSON back out.
5. Load SHELL + LAYOUT + OBJECTIVE + EXIT, run LOOP. Loop only passes
   when the package validates; creator completion is recorded.
6. SUBMIT WORLD stores the full package as PENDING for review.

Next steps (not in v1): backend submission queue, Admin playable
preview, approval-to-ship pipeline with credit and rollback.

## Format

Data only. No code, HTML, scripts or URLs — the validator refuses them.
64 KB max. Schema `xtrix.modal.board`, version `1`:

```json
{
  "schema": "xtrix.modal.board",
  "version": 1,
  "id": "my-new-board",
  "title": "MY NEW BOARD",
  "creator": { "name": "Creator credit name" },
  "board": {
    "type": "side-scroller",
    "theme": "office",
    "length": 2600,
    "floors": 1,
    "objective": "escape",
    "exit": "phone",
    "npcs": 10,
    "enforcers": 0,
    "agent": true,
    "props": ["desk", "plant", "terminal"],
    "notes": "One clear route. Start left, exit right."
  },
  "fragments": ["SHELL", "LAYOUT", "OBJECTIVE", "EXIT"],
  "proof": { "creatorCompleted": false },
  "rights": { "original": true, "notes": "Original work." }
}
```

Rules enforced by `js/modal-package.js`:

- Title 3+ characters; creator name required for credit.
- All four fragments present.
- Type `side-scroller` | `fight` | `rooftop`; theme, objective and
  exit from fixed lists; length 1200–8000; floors 1–6; NPCs 0–40;
  enforcers 0–24; props max 24 slugs.
- Side-scroller needs NPCs; fight/rooftop needs enforcers.
- Route notes 12+ characters; original-work confirmation required.
- Locks #1/#2/#3 win: a package can never change Agent/NPC reaction,
  floor-end, or ground-line rules. Packages describe boards; the
  engine owns the rules.

## Submission + review (v339)

- SUBMIT WORLD sends the validated package to `xtrixFreed`
  (`submitModalPackage`, Freed only, server re-validates, cooldown +
  daily cap), queued PENDING in `xtrixModalSubmissions`; local receipt kept.
- Admin Console → MODAL SUBMISSIONS: pending first/highlighted, package
  details, playable loop preview, APPROVE / NEEDS CHANGES / REJECT with
  note to creator. Approval never auto-applies; integrated + credited by hand.
- Ask Luna in Modal: `xtrixOperator` kind `modalHelp`, RAG in
  `backend/operator/functions/lib/modal-rag.js` (locks, modes, package,
  boards, controls, capabilities, fighting, review, Muse, standards)
  retrieved against question + current Modal state.
- Deploys: `--only functions:xtrixFreed`, `--only functions:xtrixOperator`,
  never bare. Fallbacks keep Modal usable until deployed.

## Developer mechanics — firearms (v344)

D.L. direction, 24 Dec 2026: a Freed developer with Developer access
may add firearms to their own board. Luna's RAG now says yes with the
guardrails, and the system can actually carry it:

- Package `mechanics` list, data only. Firearm entry:
  `{"id":"firearm","holder":"player|enforcer|both","damage":12,
  "fireRateMs":350,"magazine":8,"reloadMs":1200,"range":520,
  "projectileSpeed":720}` — every value bounded server-side
  (damage 1–40, fireRateMs 150–1500, magazine 1–30, reloadMs
  300–4000, range 120–900, projectileSpeed 240–1400). Unknown or
  duplicate mechanics are refused; enforcer firearms need enforcers.
- Modal CREATE NEW WORLDS → MECHANICS: FIREARM toggle + holder and
  value controls. LOOP stage shows firing, tracer, ammo and reload.
- Admin preview shows firearm settings beside the playable loop:
  player/enforcer tracers, ammo/reload, AGENT UNHARMED.
- Guardrails: developer boards only; core Boards 1–5 unchanged;
  Locks #1/#2/#3 win; the Agent can never be killed, grabbed or
  structure-broken by a firearm; civilian NPCs are never targets;
  hits read as code glitch/structure; enemy firearms need a readable
  tell and dodge/cover answer; firing works with touch diamond remap
  and Xbox controller when integrated. Approval never auto-applies.
- Ask Luna RAG chunk `developer-firearms` (firearm/gun/pistol/rifle/
  shoot/weapon/ammo/reload/mechanic) in
  `backend/operator/functions/lib/modal-rag.js`.
- Redeploy both functions after v344 (never bare):
  `--only functions:xtrixFreed`, `--only functions:xtrixOperator`.
