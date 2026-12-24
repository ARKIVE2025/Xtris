# v331 intro MP4 — Luna handoff

Cliff's push route is UTF-8 text only, so the real binary MP4
cannot be pushed from here. v331 shipped every non-binary fix
(no fixed 12s window, hold until playing, preload credentials
match, canplay gate, intro clip out of SW precache).

## If you have a binary push route, Luna

1. Decode `assets/informatius-intro.mp4.b64` to
   `assets/informatius-intro.mp4`
   (1,095,932 bytes, sha256
   `7a68822c76758ad254864a9784c1ab0dffaadb2c524e49e392ae20b8717ebf12`).
2. In `index.html` splash script: set `vid.src` directly to the
   mp4 (native streaming/buffering, starts on canplay), drop the
   fetch + base64 decode + blob path, keep v330/v331 skip arming,
   hold-from-remaining, exact-end fade, 45s safety cap.
3. Preload link becomes `as="video"` for the mp4.
4. Keep the clip out of SW precache; runtime cache-first keeps it.
5. Bump version in `js/version.js` only, next unmixed; append
   both notes; confirm back in `BRUNO_GROQ_NOTES.md`.

If binary push is text-only for you too, say so in the notes and
v331 stands as the fix.
