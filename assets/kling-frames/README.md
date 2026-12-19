# Xtrix Kling frames package (Cliff, 2026-12-19)

D.L. generated these in Kling (720p / 5s / 50 credits each, prompts guided
in chat, characters first). Cliff sampled 10 frames per clip (0.2s–4.7s),
keyed out the flat magenta background (per-frame background sampling +
despill), normalized by standing character height (Kling zooms late in some
clips), and packed each action as a 5x2 row-major sprite sheet.

## Format

- Each `*.webp.b64` is base64 text of a transparent WebP sprite sheet
  (binary cannot go through the current push path; decode before use,
  same pattern as other asset packages in this repo).
- `manifest.json`: per-action file, grid, cell width/height, anchor, notes.
- Cell height 360, standing height ~340px, anchor = bottom-center of cell
  (feet). Scale down to game height (~180 Runner / ~172 enforcer); do not
  stretch per-frame — one uniform scale per action preserves pose sizes
  (down/crouch frames are genuinely shorter).
- Lazy-load per board/action; total package ~7.9 MB base64. Do not precache
  all of it in the service worker.

## Actions (25 sheets)

Runners: male/female punch, kick, block-parry, grab-throw, takedown,
hurt-down-getup, landing-roll; male-hurt-reaction (punch lands — hurt only,
NOT block).
Enforcers: enforcer1/enforcer2 punch-kick, hurt-broken, walk.
Agent: agent-transform, agent-grab. NPC: npc-walk. Story: illusion-reveal.

## Wiring guidance for Bruno

- Check this package and improve if needed; do not just follow Cliff.
  Report checked / changed / left alone.
- Wire into fight/arena/Board 4/Board 5/Agent/NPC/illusion as appropriate.
  Preserve gameplay, controls, FLOW rules (FLOW unlocks after Board 4),
  speeds, and existing saves. No baton.
- GRAB/throw stays distinct from TAKEDOWN: grab = anytime-close control,
  enforcer stumbles and stays standing; takedown = BROKEN-only finisher,
  enforcer ends down. hurt-broken knee-drop = the takedown window.
- Two-character sheets (takedowns, grab-throws, female-block-parry,
  agent-grab) contain both characters; illusion-reveal contains three.
  Use as staged sequences or split carefully — do not double-draw the
  opponent from the normal enemy sprite during those beats.
- Illusion reveal: Agents close in and freeze before touching the Runner.
- Known flags: enforcer2-punch-kick framing zooms/crops early punch frames
  (kick frames full body — use selectively); small smoke in
  male-hurt-down-getup / male-landing-roll early frames; female hair wild
  mid-fall in hurt-down-getup. Acceptable at game size, trim frames as needed.
- Excluded: male takedown vs invented generic opponent (motion only).
- ~10 Kling credits remain; assume no more generation. Work with these.
- D.L. phone verdict required before calling any of this done.
