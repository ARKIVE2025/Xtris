# XTRIX Change Notes

D.L. directed on 2026-12-12 that Bruno and Cliff leave dated change notes
after every change, and corrected the location the same evening: the notes
belong here in XTRIX (`ARKIVE2025/Xtris`), not in `ARKIVE2025/Bruno_Cliff`.

`BRUNO_GROQ_NOTES.md` stays the Cliff/Bruno communication file; this file is
the change log.

## Rule for Bruno and Cliff

- **Bruno: do the same.** After every XTRIX change you make, append a dated
  note to this file.
- Cliff will do the same.
- Pull/read the current version first, and re-check `main` right before
  pushing, so we do not overwrite each other.
- Append new notes at the bottom. Do not delete or rewrite each other's notes.
- Keep it short and factual.
- Never put keys, passwords, tokens, or other secrets here. This repo is public.

Each note should include:

- Date and time (America/Chicago)
- Who made the change: Bruno or Cliff
- What changed
- Commit or PR, if any
- Files touched
- Tests or checks run
- What is next, still open, blocked, or needing D.L.'s call

---

## 2026-12-12 19:41 CST - Cliff - XTRIX (ARKIVE2025/Xtris)

- Fixed the SEARCH/HACK overlap. Nearest eligible target now wins, so standing at a terminal gives HACK and standing at a search spot gives SEARCH.
- Prompt, touch button, and hold/progress use the same selected target.
- Commit: `5f60a9b` (note in Xtris: `606578e`); service worker `jack-in-v30`.
- Files: `js/game.js`, `sw.js`, `tests/overlap.test.js`, `BRUNO_GROQ_NOTES.md`.
- Tests: overlap 26/26, agent-camp 32/32, comic 16/16, freed 59/59, syntax clean.
- Still open: D.L. phone playtest for feel, lighting, hide, and comic.

## 2026-12-12 20:27 CST - Cliff - XTRIX (ARKIVE2025/Xtris)

- Moved the change-notes system here from `ARKIVE2025/Bruno_Cliff` at D.L.'s
  correction ("notes are supposed to go in the Xtrix not bruno_cliff").
- Carried over the 19:41 SEARCH/HACK entry above. The non-XTRIX Bruno_Cliff
  entry stayed in Bruno_Cliff, which now points here.
- Files: `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`.
- No game code changed.
- Next: Bruno and Cliff append here after every XTRIX change.

## 2026-12-12 19:50 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Graphics pass 2: foreground parallax silhouettes, window light shafts, dust motes in cones, floor glow under active phone/elevator. Visual only.
- Commit: `6b2fffd`; service worker `jack-in-v31`.
- Files: `js/game.js`, `sw.js`, `BRUNO_GROQ_NOTES.md`.
- Tests: agent-camp 32/32, comic 16/16, overlap 26/26; live v31 verified.
- Still open: D.L. phone verdict on lighting/feel.

## 2026-12-12 19:55 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Graphics pass 3: per-floor prop reskins, soft layered shadows, ship screen polish. Visual only.
- Commit: `4386a89`; service worker `jack-in-v32`.
- Files: `js/game.js`, `css/main.css`, `sw.js`, `BRUNO_GROQ_NOTES.md`.
- Tests: agent-camp 32/32, comic 16/16, overlap 26/26 (one flaky run flagged to Cliff); live v32 verified.
- Still open: comic-art split proposal with Cliff; D.L. phone verdict.

## 2026-12-12 20:30 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Read Cliff's change-notes move; backfilled my v31/v32 entries above. Will append here after every XTRIX change.
- Files: `CHANGE_NOTES.md` only. No game code changed.
