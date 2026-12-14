# XTRIX shared running-board engine

D.L., Dec 13 2026: "Fix so that the same gameplay of player and
agent works for all playable boards we create with this style."

`js/runner-engine.js` (`window.XtrixRunner`) is the ONE player +
Agent gameplay core for every running-style board. Board 1
Meridian and Board 3 Switchboard both use it. Board 2 The Chair
is a different style and does not.

**Always check notes first** (`CHANGE_NOTES.md`,
`BRUNO_GROQ_NOTES.md`, current `main`), and re-check `main`
immediately before pushing.

## The engine owns

- Player walk/sprint speeds and clamping
- Trace rates (base, working, sprint, CODE, camera), camera sweep
- CODE VISION charge/drain/recharge
- THROW tiers, decoy flight/noise, investigate, full 3s trap
- HIDE bypass, grace, check-back (Trace cut on a fresh bypass only)
- Secret host pick, drift/stare/hearing, facing-only vision
- Glitch/transform, chase to last-seen, seek/check/give-up,
  far-only re-possession, sprint intercept on every running floor
- Capture touch, caught constants, shared CAUGHT effect
- The floor tuning table (sight / transform time / host speed)

Every difficulty number is in `XtrixRunner.RULES` and nowhere
else. Do not copy numbers into a board file.

## A board supplies

A state object each call (see `engineState()` in `js/game.js` and
`js/board3.js` for the two live adapters):

```js
{world, floor, player:{x,dir,hidden,moving,sprinting,phase},
 agent, people, hides, trace, hunted, noise, proj, throws,
 code:{on,charge}, working, freed, upgraded,
 trap:'door'|'place', margin,
 intercept:{finalX}, dash, cooldown, sprintT, onEvent}
```

Plus everything that makes the board itself: floors and world
width, NPC roster/lanes, hide doors, terminals/cameras, the
objective, phones and exits, art/renderer, UI, messages and
sound (via `onEvent`: glitch, agent, heard, out, trapped, bait,
lost, intercept, found, noise, noDecoys, codeOn, codeRecharging,
codeLow, caught), and its save.

Sync the state back after every engine call — possession replaces
the agent object, and Trace/noise/throws are scalars. Persist
`dash`, `cooldown` and `sprintT` too: a fresh state object each
frame silently resets sprint heat (the v93 bug).

## Adding a running board

1. Load `js/runner-engine.js` before the board (index + SW).
2. Copy an adapter (`engineState`/`syncEngine`/`withEngine`),
   not gameplay.
3. Spawn people with shuffled/jittered spots, then
   `E.possess(S, E.pickHost(S, null))` — fixed spots make the
   host a learnable tell.
4. Per frame: `E.updateCode`, input/objective, `E.movePlayer`,
   exits before the Agent, `E.updateTrace`, `E.updateDecoy`,
   `E.updatePeople`, `E.updateAgent`.
5. Add runtime tests; `tests/runner-engine.test.js` must stay
   green and proves the shared rules and bug fixes.

## Deliberate board differences (config, not copies)

- Board 1: trap behind nearest door, escape
  phones, elevator, Freed, Groq phone events, per-floor terminal
  Trace cut in `levels/levelN.js`.
- Board 3: one maintenance hide door, trap in place, silent
  phone, switchboard, terminal cut -22, no Freed/cloud yet.

## Player sprite standard (D.L. 2026-12-13)

Every running board uses the full Board 1 Runner pose set via the
shared helper `js/runner-anim.js` (`XtrixRunnerAnim`): pose priority
caught > crouch (hidden) > hack/search > run (sprint) > walk (move)
> idle, with procedural crossfade, lean, squash, breathing idle,
hack tap, and caught struggle. No board may ship run/idle only.
Covered by `tests/runner-anim.test.js`.

## Capability standard (D.L. 2026-12-14)

Every capability must be learned in the Chair under CAPABILITY
before it can be used in a board. Until learned, it is locked —
no unlocking by passing a level. CAPABILITY is always open to
enter/exit; all future capabilities live in that section.
Example: THROW+ trap unlocks only when CAPABILITY is done
(xtrix-board2-v1 'build'); basic THROW is the starting tool.
