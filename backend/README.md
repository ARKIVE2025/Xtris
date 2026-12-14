# XTRIX backend — Freed Developer V1

One additive function, `xtrixFreed`, on D.L.'s existing Firebase
project `modals-270fa` (same project as Bruno's Live Operator).
No secrets in here. The browser config in `js/firebase-config.js`
is public client config, not a secret.

## Deploy (read this first)

- Bruno's `xtrixOperator` source is NOT in this folder. Always:
  `firebase deploy --only functions:xtrixFreed --project modals-270fa`
  from `backend/`. Never a bare `firebase deploy` — it could offer
  to delete `xtrixOperator`. Never `--force`.
- `backend/firebase.json` deliberately has no `firestore` section,
  so rules cannot be deployed from here by accident.
- Firestore rules: the project's current rules could not be read
  from the CLI, and the project may serve another app, so rules were
  NOT deployed. Merge `firestore.rules.xtrix-snippet` by hand in the
  console (instructions in the file). Until that is done, whether a
  browser could read `xtrix*` collections directly depends on the
  project's existing rules — check them.
- Google Auth: Firebase console -> Authentication -> Sign-in method
  -> Google -> Enable; then Settings -> Authorized domains must
  include `arkive2025.github.io` (and `localhost` for dev).

## Reviewer / admin

One verified Google account only, configured at deploy time as
`XTRIX_ADMIN_EMAIL` (Cloud Shell / function environment — never in
this repo, never in an `.env` file that gets committed, never in
chat). The old `xtrixAdmins/{uid}` document / custom-claim path is
retired. Until `xtrixFreed` is deployed with that variable set, the
live backend returns no `isAdmin` and the game keeps the admin
section hidden.

The admin can review Freed suggestions (pending -> approved /
rejected / shipped; a status only — a human still writes, tests and
ships code by hand, suggestions NEVER apply themselves) and see
aggregate counts: signed-in accounts (jacked in with Google at
least once and synced), Freed, active in the last 24 hours / 7 days
(server `lastSeen` touch on profile/sync, older `updatedAt` as the
fallback), and pending suggestions. No user list, ids, names or
emails are returned.

Deploy step (Bruno / D.L., Cloud Shell, from `backend/`):
set `XTRIX_ADMIN_EMAIL` in the function environment, then
`firebase deploy --only functions:xtrixFreed --project modals-270fa`.

## Honest security limits

- Guest play needs no account and no network.
- `freed` is written only by the function, after a verified Google
  ID token and sanity checks on the reported full-board run
  (started floor 1, floors 1-4, at least the 3 security hacks,
  plausible time/trace, not developer mode).
- The run is still client-reported. There is no server replay in V1,
  so a determined cheater calling the API by hand can forge a
  plausible run. This stops casual console fiddling, not a real
  attacker. Don't attach prizes or money to Freed status.
- No email is stored in any XTRIX document. Suggestions carry a
  chosen Freed name only; email-shaped text is rejected.
- Abuse limits: Freed-only submit/list, 6 suggestions/day, 20s
  cooldown, title 80 / details 800 chars, category allowlist.
