# XTRIX Live Operator backend (Bruno)

One HTTPS function, `xtrixOperator`, on modals-270fa. Groq words only:
allowlisted typed fields, urgent events rejected/scripted, rate limit +
daily cap, reply validation, scripted fallback in game. Model
openai/gpt-oss-20b (must be enabled in Groq project Allowed Models).

Deploy ONLY this function, from this folder:
  firebase deploy --only functions:xtrixOperator --project modals-270fa
Never bare deploy (Freed source is in ../, not here). Key lives in
Secret Manager as GROQ_API_KEY, entered by D.L. himself:
  firebase functions:secrets:set GROQ_API_KEY
Never put the key in this repo, the game, or chat.

Board 2 mission questions (Cliff, 2026-12-13): the same function
also accepts {kind:"board2Questions", program, nonce} for Files,
Terminal or Code and returns validated question WORDING only for
allowlisted step ids. The game owns skills, teach lines, choices,
answers and saves; Capability stays scripted. Same secret, same
rate limits, scripted fallback in the game if this is not deployed
yet or Groq is slow, bad or rate-limited. Deploy step is the same
single-function command above.
