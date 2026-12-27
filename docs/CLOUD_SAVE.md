# XTRIX Cloud Save — cross-device play (v421)

D.L., 27 Dec 2026: "ensure when a person is jacked in, they can
play from cross device." A signed-in (jacked-in) player's game
follows them: start on the phone, continue on desktop/tablet,
same progress everywhere. Guests are unchanged — local-only,
with the existing sign-in prompts untouched.

## What already synced before v421 (audit)

The core save has synced since Freed V1 through
`xtrixFreed` action `syncSave` (`js/freed.js` client,
`backend/functions/lib.js` `sanitizeSave`/`mergeSave` server),
stored at `xtrixUsers/{uid}.save`, union-merged on sign-in:

- Board 1 floor unlocks, per-floor bests, per-board (1–5) best
  score/time, board completion flags, one-time flags, the
  furthest-progress pointer, the gamertag profile, the wipe
  tombstone, and whitelisted settings (`runner`, `music`, `sfx`,
  `vibration`, `liveOperator`).

Separate channels: the public high-score list, Modal
submissions/shipped builds, and Board 7's lifetime counters
(`syncBoard7` — an Admin/anti-cheat aggregate; it never restored
playable state).

## What v421 adds

One extended cloud save per account, `xtrixUsers/{uid}.cloudSave`,
via two new auth-gated actions in the same function:
`getCloudSave` and `syncCloudSave`. The doc id is always the
verified token's uid — a player can only read or write their own
save, and identity fields inside a payload are stripped by the
sanitizer and never stored. Payloads are validated per section
and size-capped (256 KB total, 200 KB for the Board 7 block).

Client: `js/cloudsave.js`. It carries everything the audit found
device-local:

| Section | Home key(s) | Contents |
| --- | --- | --- |
| capabilities | `xtrix-capabilities-v1` | owned/selected + per-board claims |
| buttons | `xtrix-buttonMap`, `xtrix-fightButtonMap`, `xtrixPadSettings` | touch diamonds + gamepad bindings/settings |
| chair | `xtrix-board2-v1` | lesson `done[]` list (NOT the call-sign `signal` — board2.js marks it `localOnly`, it stays local) |
| board3 | `xtrix-board3-lines` | switchboard matched lines |
| story | `xtrix-story` | PEOPLE FREED count |
| board7 | `xtrix-board7-test-v1` | the FULL playable Board 7 state |
| settings | JackSave settings + `jackin-music-muted` + `xtrix-board7-sound` | `operatorVoice`, music mute, Board 7 sound |
| marks | `xtrix-cap-demo`, `xtrix-arts-demo`, `xtrix-board3-story-v1`, `xtrix-board2-illusion-v1` | once-only seen markers |

The Modal developer session stays device-local on purpose: it is
an unsubmitted draft (brief + picked fragments). Submitted
packages are already server-side.

## When it syncs

- On sign-in: pull the account copy, merge with this device,
  apply the merge, push the merged result back.
- On meaningful changes: every JackSave persist (board clear,
  free, settings…) schedules a debounced push; a slow watcher
  also catches writes that bypass JackSave (Board 7's own save).
- On page hide/close and on coming back online: a best-effort
  push. If it cannot land, nothing is lost — the next sign-in on
  any device merges again, and the merge never takes progress
  away (below).
- The account panel shows the state in plain words: "SYNCING
  WITH YOUR ACCOUNT…" / "SAVING TO YOUR ACCOUNT…" / "SAVED TO
  YOUR ACCOUNT ✓ — plays on any device" / "OFFLINE — WILL SYNC
  WHEN ONLINE". It never claims "saved" before the server
  confirms.
- Admin DEV test mode never pushes (session-only rule).
- A fresh device with no local save restores fully from the
  account copy on first sign-in.

## Merge rules (client `js/cloudsave.js` and server
## `lib.mergeCloudSave` implement the same rules; tests pin both)

- **Wipe tombstone first:** a side whose `wipedAt` is newer than
  the other side's last change wins outright. A merge never
  resurrects wiped progress (the v235 rule, extended to the new
  sections).
- **Capabilities — never a blind union.** The Board 1 reward is
  an either/or choice (THROW+ *or* POINT-BLANK); a union merge
  of two devices that chose differently would grant both, which
  is exactly what the capability design forbids. So each board
  slot merges on its own: the **first** claim wins (claims carry
  `claimedAt` stamps, added in v421); a tie or missing stamps
  goes to the choice already on the account, so devices converge
  instead of flip-flopping. If a Board 3 claim depended on the
  losing device's Board 1 choice, it is dropped — Board 3
  completion itself syncs through the core save, so the player
  can re-claim in the Chair. FASTER RUN and XTRIX ARTS are
  learn-once booleans: union (learned is learned).
- **Buttons, settings, Board 7 — most recent wins, whole block.**
  A button permutation cannot be unioned, and Board 7 is one
  evolving state; each block carries its own last-edit stamp
  (the client re-stamps a section only when its content actually
  changes). Ties go to the account copy. Known limit, stated
  plainly: play Board 7 on two devices at the same time and the
  later save wins the Board 7 block — the counters in
  `syncBoard7` still keep the lifetime totals honest for Admin.
- **Chair lessons, Board 3 lines, seen markers: union.** These
  only ever grow.
- **PEOPLE FREED: the max.** The count only ever grows.
- **Core save:** unchanged — the existing `syncSave` union merge
  (furthest progress per board, best score/time per board,
  totals take the max).

No silent overwrites: every rule above either unions, takes a
max, or resolves by a recorded timestamp/claim order — never by
whichever device happened to sync last, except the three
whole-block sections where the block's own edit stamp is the
record, and the tie always goes to the account copy both devices
will then converge on.

## Deploy note

The client half ships with the game. The two backend actions are
SOURCE in `backend/` — they go live with the already-owed Cloud
Shell redeploy (`firebase deploy --only functions:xtrixFreed`),
together with the v408 rules mirror, the v409 WIN_FREED=10000
mirror, the v414 operator mode-pick, and the v416 shipped
channel. Until that redeploy runs, the client treats the channel
as unreachable and shows "OFFLINE — WILL SYNC WHEN ONLINE";
local play and the core `syncSave` are unaffected.
