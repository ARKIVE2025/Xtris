# XTRIX Sprite Brief — Players First, Then NPCs

Goal: amazing, high-level graphics. Premium painted game sprites,
consistent style across every character. Token-light: follow this
file, do not re-derive the game.

## Order of work (not all at once)
1. **Players first** — male Runner, female Runner.
2. **NPCs second** — workers, hotel cast, enforcers, Agent.
One character set per pass. Finish, review, then next.

## Style (locked)
- Painted, cinematic, photoreal-leaning illustration. Not flat,
  not cartoon, not pixel art.
- Dark Matrix-green world light; rim light on silhouette edges.
- Full body, side view facing right, feet on a common ground line.
- True-alpha transparent background. No text, logos, watermarks,
  name plates, or host tells.
- Same proportions, height, and lighting for every pose of a
  character, and across characters (male ~h182, female ~h176
  at game scale).

## Characters
- **Male Runner:** Black man, long black coat, red lining.
- **Female Runner:** same coat language, her own silhouette/hair.
- **Agent:** suited, gold sunglasses, calm, ordinary until he isn't.
- **NPCs:** ordinary people — office workers; hotel concierge,
  bellhop, guests, housekeeping. Blank name plates. Nobody looks
  like the host; the host is never marked.

## Pose sets
Players (fight + boards): idle, walk, run/sprint, punch 1, punch 2,
punch finisher, kick, jump, jump kick, block, grab, throw, hurt,
down, get up, crouch/hide, hack/search, caught struggle.
NPCs: idle, walk (2 frames), hurt, down. Agent adds transform/
glitch, chase, grab.

## Technical
- WebP, true alpha, trimmed, one file per pose:
  `assets/sprites/<character>-<pose>.webp`
- Anchor: feet center-bottom. Hand anchor point noted for weapon
  poses (baton must not float).
- Keep total art weight lean; reuse poses across boards.
- Deliver with a contact sheet at game scale for review before
  wiring into code.

## Rules
- Original XTRIX only. No copied characters, art, logos, or UI
  from any existing game — genre mechanics only.
- Player sprites get full animation; agents/NPCs stay simpler.
- Check CHANGE_NOTES.md + BRUNO_GROQ_NOTES.md + main before
  pushing; never overwrite Cliff; bump SW cache + version.
