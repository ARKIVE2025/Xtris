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
