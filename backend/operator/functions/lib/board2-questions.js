"use strict";
/* XTRIX Board 2 mission questions — Groq writes WORDING only.
   D.L. (2026-12-13): this is a game with a mission, not a technical
   quiz. The game code owns every skill, step order, teach line,
   choice, correct answer, hint, output and save. This module only
   knows allowlisted step ids and the mission moment around each
   one; it never sees or returns an answer. A question that leaks
   a command, code, folder or answer, misses its target, asks two
   things, or reads like a quiz is rejected and the game silently
   uses its scripted wording. Capability is deliberately absent:
   the black room stays scripted and cinematic. */

/* must: groups of alternatives, one hit per group required.
   never: words/phrases that would leak or confuse the answer. */
const PROGRAMS = {
  files: [
    { id: "files-1", must: [["manifest"]],
      never: ["documents", "pictures", "ship", "home"],
      mission: "The stolen manifest is a text file somewhere in this archive. Ask which folder door the Runner should open, without naming any folder." },
    { id: "files-2", must: [["manifest"]],
      never: ["plain", "picture", "program", "extension means"],
      mission: "The Runner found manifest.txt. Ask what the ending of that name tells them about the file." },
    { id: "files-3", must: [["copy"]],
      never: ["manifest-copy", "final", "jpg"],
      mission: "A copy of the manifest needs a clear name before the signal moves on. Ask what to call the copy." },
    { id: "files-4", must: [["manifest"], ["copy"]],
      never: ["pictures"],
      mission: "The Operator needs the full address of the manifest copy sitting in documents, folder by folder. Ask which address is right." },
    { id: "files-5", must: [["manifest"]],
      never: ["backup", "backups", "delete"],
      mission: "If this archive is wiped tonight, the manifest cannot go with it. Ask how the Runner protects it." }
  ],
  terminal: [
    { id: "terminal-1", must: [["where", "location", "position", "folder", "standing"]],
      never: [],
      mission: "The Operator lost the Runner's position in a dark corridor with no signs. Ask what they enter so he can find where they are standing." },
    { id: "terminal-2", must: [["around", "here", "folder", "corridor", "see"]],
      never: [],
      mission: "The gate is open but the corridor is dark. Ask what the Runner enters to see everything around them here." },
    { id: "terminal-3", must: [["ship"]],
      never: [],
      mission: "The ship folder is right there and the log is inside it. Ask what the Runner enters to walk into the ship folder." },
    { id: "terminal-4", must: [["log"]],
      never: [],
      mission: "The ship log may say whether the chair is ready. Ask what the Runner enters to read the log." },
    { id: "terminal-5", must: [["backups"]],
      never: [],
      mission: "The crew needs a new backups folder right here before anything else is stored. Ask what the Runner enters to make it." },
    { id: "terminal-6", must: [["manifest"]],
      never: [],
      mission: "Last gate, two moves in order: the Runner must go up one folder, then read the manifest copy in documents. Ask which two they enter, in order." }
  ],
  code: [
    { id: "code-1", must: [["signal", "sign"]],
      never: ["h1"],
      mission: "The empty room needs a sign on the wall that says SIGNAL, so the ship can find it. Ask which line puts the sign up." },
    { id: "code-2", must: [["door"]],
      never: ["div"],
      mission: "There is still no way out. Ask which line creates the door box, named door." },
    { id: "code-3", must: [["button"]],
      never: ["buton"],
      mission: "A door nobody can open is just a wall. Ask which line adds the button that opens it." },
    { id: "code-4", must: [["door"], ["border", "edge", "outline"]],
      never: ["3px", "solid"],
      mission: "The door is there but invisible. Ask which style gives the door a border the Runner can see." },
    { id: "code-5", must: [["door"]],
      never: ["160", "width", "px"],
      mission: "The door is too narrow to walk through. Ask which style makes the door wide enough." }
  ]
};
/* Commands and code never belong in the question itself: the teach
   line already taught them, and the choices carry them. */
const ALWAYS_NEVER = ["pwd", "ls", "cd", "cat", "mkdir", "html tag",
  "matrix", "neo", "trinity", "morpheus", "zion", "quiz", "exam",
  "api key", "system prompt", "language model", "as an ai"];

function isPlainObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}
function validateBoard2Payload(body) {
  if (!isPlainObject(body)) return { ok: false, error: "bad_request" };
  for (const k of Object.keys(body))
    if (!["kind", "program", "nonce"].includes(k)) return { ok: false, error: "bad_request" };
  if (body.kind !== "board2Questions" || !PROGRAMS[body.program])
    return { ok: false, error: "bad_request" };
  if (typeof body.nonce !== "string" || !/^[a-z0-9]{8,32}$/.test(body.nonce))
    return { ok: false, error: "bad_request" };
  return { ok: true, value: { program: body.program, nonce: body.nonce } };
}
function hasWord(text, phrase) {
  const esc = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("(^|[^a-z0-9])" + esc + "([^a-z0-9]|$)", "i").test(text);
}
function validateQuestion(spec, raw) {
  if (typeof raw !== "string") return null;
  const text = raw.trim().replace(/\s+/g, " ");
  if (text.length < 20 || text.length > 175) return null;
  if (/[\r\n`<>\\{};=|#*_\[\]"]/.test(text)) return null; // no code/markdown
  if ((text.match(/\?/g) || []).length !== 1 || !text.endsWith("?")) return null;
  if (/https?:\/\/|www\./i.test(text)) return null;
  if (/\p{Extended_Pictographic}/u.test(text)) return null;
  for (const group of spec.must)
    if (!group.some((w) => hasWord(text, w))) return null;
  for (const w of [...ALWAYS_NEVER, ...spec.never])
    if (hasWord(text, w)) return null;
  return text;
}
/* Groq is asked for a JSON array; anything else, or any single bad
   item, is dropped item by item. Unknown/duplicate ids never pass. */
function validateQuestions(program, raw) {
  const specs = PROGRAMS[program] || [];
  let items = raw;
  if (typeof raw === "string") {
    const m = raw.match(/\[[\s\S]*\]/);
    if (!m) return {};
    try { items = JSON.parse(m[0]); } catch { return {}; }
  }
  if (!Array.isArray(items)) return {};
  const out = {}, seen = new Set();
  for (const item of items) {
    if (!isPlainObject(item) || seen.has(item.id)) continue;
    seen.add(item.id);
    const spec = specs.find((s) => s.id === item.id);
    if (!spec) continue;
    const q = validateQuestion(spec, item.question);
    if (q) out[spec.id] = q;
  }
  return out;
}
const BOARD2_SYSTEM = [
  "You are the Operator in XTRIX, talking a Runner through a mission in the ship's Chair.",
  "For each mission moment, write one fresh question in plain, human language.",
  "Mission first: a person, a place, something at stake. The lesson hides inside it.",
  "Not a quiz, not a textbook, no jargon beyond the words in the moment itself.",
  "The player was just taught the skill and can see answer choices, so never state, spell, or hint the answer, a command, or any code.",
  "Each question: one line, at most 160 characters, exactly one question mark at the end, no markdown, no quotation marks, no emoji, no slashes.",
  "Vary the opening and the picture every time; the same mission should never be asked the same way twice.",
  "Original world only: no Matrix names, characters, or quotes. Do not invent new canon, names, or powers.",
  "Return ONLY a JSON array of objects with id and question, one per moment, same ids."
].join(" ");
function board2Prompt(program, nonce) {
  return "Run " + nonce + ". Mission moments:\n" +
    PROGRAMS[program].map((s) => s.id + ": " + s.mission).join("\n") +
    "\nWrite the JSON array now.";
}
module.exports = { PROGRAMS, BOARD2_SYSTEM, validateBoard2Payload,
  validateQuestion, validateQuestions, board2Prompt };
