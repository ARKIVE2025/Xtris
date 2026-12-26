# Board 7 — Idle Monitor Sandbox (TEST / NOT APPROVED)

Built v368 at D.L. direction (25 Dec 2026). Developer space only:
admin or Freed developer mode. Not approved for the game yet — no
guest/player entry, no progression gate, no win/developer grant.
Board 6 will be multi-tiered; Board 7 is the last board, completely
different: idle play, a program within a program.

## Rules (as drafted with D.L.)

1. Monitor = sandbox. Six screens: Office, Hotel, Vault, Roof,
   Grid Room, Modal World. NPCs live inside; the player watches
   through monitor glass (scanlines, camera label, timestamp).
2. NPCs act alone: Runners hack, civilians patrol, the Agent hunts
   as Trace rises. The player never controls them directly.
3. Seen = earned. A hack cycle finishing pops DATA on that screen;
   a person reaching the phone flashes FREED +1 there.
4. Player is the Operator: manual HACK, buy generators (Phone
   Lines, Terminals, Runners, Chair Programs, Modal Worlds),
   unlock monitors 1→6, tap a monitor to focus, tap again to zoom.
5. Trace per monitor. At 100% the Runner is caught, the feed goes
   static and reboots. Emergency: SCRAMBLE, CUT FEED, EXTRACT.
6. Offline: monitors kept running, capped 8h at half rate, Luna
   return report on open.
7. Prestige = WRITE ACCESS multiplier. 555 freed = test win state
   only until D.L. approves Board 7 for the game.
8. Performance: focused monitor full detail, others simplified.
9. v390 P2 polish: NEXT repairs a WEAK/BROKEN line before GUIDE
   and before RENEW; line wear is slower (full rate only while
   AUTO HELP runs on that screen, quarter rate stopped — the
   guide/answer/missed-call −25 hits are unchanged); HACK pays
   DATA only (no hidden goal advance); buying a monitor states
   its all-income boost (+40% at 1→2 screens, less after);
   prestige counts one number — people freed since the last
   start-over; no invented "people here" counts; zoom keeps the
   DANGER/GOAL bars; a phone never starts ringing on a FUZZY
   (static/rebooting) screen — it waits until the screen is live.

## Backend (code shipped, deploy pending)

`xtrixFreed` action `syncBoard7`: server timestamp is the clock,
offline counted max 8h, DATA/freed jumps bounded by elapsed time,
prestige/WRITE ACCESS monotonic, `win555` only at 555 totalFreed.
Admin stats gain a `board7` aggregate. Deploy with the pending
v344 redeploy, separately, never bare:
`firebase deploy --only functions:xtrixFreed --project modals-270fa`
(and xtrixOperator separately for v344). Until deployed, Board 7
test play is local-save only and sync calls fail silently.
v389: the client no longer calls syncBoard7 every 2s — it tries
only on board open/close and major events (prestige, new
monitor), with exponential backoff after failures, always
silent. Local save on the device is the real Board 7 save; the
payload is aggregate-only, so cloud restore cannot rebuild a
session even after deploy.

## Phone TEXT

The game phone TEXT spot stays locked/reserved (v301). Its future
purpose is player-to-player communication (D.L., 25 Dec 2026) —
signed-in only, gamertag identity, block/report/moderation in
Admin. No chat is built in v368.

## Graphics (v369)
Concept-target art pack `js/board7-art.js`, lazy-loaded on
TEST open only, never precached, code-drawn fallback: console
background, monitor bezel/glass/scanlines, six interiors
(Office/Hotel/Vault/Roof/Grid/Modal, empty NPC floor band),
Luna Operator panel, HACK core idle/glow, generator icons,
sector map, WRITE ACCESS/offline/warning badges. No baked
text/numbers. NPCs use existing sprite sheets scaled down.
