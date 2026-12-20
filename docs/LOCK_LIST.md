# XTRIX LOCK LIST

Created 2026-12-20 at D.L.'s direction: "I like how the agent and the NPCs
reaction currently is on board 1. We need to create a lock list. Meaning
these things cannot be changed unless specifically demanded."

## Rules

- **Locked items cannot be changed, tuned, or refactored in behavior**
  unless D.L. specifically demands that item. A general fix, cleanup,
  balance pass, or "improvement" does not unlock anything.
- **Builders (Cliff and Luna) check this list before every change.**
  If a planned change touches a locked item, stop and get D.L.'s
  specific demand for that item first.
- **Bugfix exception:** a fix that preserves the locked behavior
  exactly is allowed, but it must prove it — run the locked item's
  tests (named in the entry) and report them passing. If the fix
  would change the feel, timing, speeds, or reactions, it is not a
  preserving bugfix; it needs D.L.'s demand.
- **Adding or removing a lock only on D.L.'s say-so, dated.** Record
  the date, version, and D.L.'s words in the entry. Nobody else can
  lock or unlock.
- When D.L. demands a change to a locked item, update the entry in
  the same push: new version/date and the new exact behavior.

## Locked items

| # | Locked item | Board | Locked at version + date | Exact behavior | Unlock only by |
|---|---|---|---|---|---|
| 1 | Agent + NPC reactions | Board 1 (shared engine: also Board 3 + illusion) | v245, 2026-12-20 (built on v244) | NPCs are unique people, no duplicates, no lockstep: same-lane separation 36px, phase/speed desynced by slot, varied pace, unique worker ids. NPCs pass props freely in front (props sit below the long green line, NPC lane in front) — no blocking, turning, snapping, or sticking at server/printer/door/desk/terminals/phone/elevator (v244). NPCs in a moving transformed Agent's path scatter: depth sidestep (yOff ±12) + flee burst 230 for 0.75s, then resume their patrol target. Separation never pushes NPCs ahead of a transformed Agent; the Agent passes beside them, never sticks to or surfs NPCs. Speeds: Agent chase 297, hunted 216, player sprint cap 296. Tests: `tests/v244-npc-pass-props.test.js` 13/13, `tests/v245-agent-scatter.test.js` 12/12. | D.L. specifically demanding a change to Board 1 Agent/NPC reactions |
