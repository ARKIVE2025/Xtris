"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {
  validatePayload, validateReply, createRateLimiter, createHandler, originAllowed
} = require("../functions/lib/operator");

const good = {
  event: "diveStart", runner: "runnerF", floorNo: 14,
  floorName: "OFFICE", objective: "search", trace: 12
};

function mockRes() {
  return {
    statusCode: null, body: null, headers: {},
    status(code) { this.statusCode = code; return this; },
    set(k, v) { this.headers[k] = v; return this; },
    json(body) { this.body = body; return this; },
    send(body) { this.body = body; return this; }
  };
}
function mockReq(body, headers = {}) {
  return {
    method: "POST", body, ip: "203.0.113.7",
    headers: { origin: "https://arkive2025.github.io", "content-type": "application/json", ...headers }
  };
}
const groqOk = (text) => async () => ({
  ok: true, status: 200,
  json: async () => ({ choices: [{ message: { content: text } }] })
});

test("payload: valid calm event passes, trace/counters clamped", () => {
  const r = validatePayload({ ...good, trace: 9999, searches: -5, hacks: 12345 });
  assert.equal(r.ok, true);
  assert.equal(r.value.trace, 100);
  assert.equal(r.value.searches, 0);
  assert.equal(r.value.hacks, 999);
});

test("payload: unknown, urgent, free-form, extra fields rejected", () => {
  assert.equal(validatePayload({ ...good, event: "nope" }).ok, false);
  assert.equal(validatePayload({ ...good, event: "agent" }).error, "scripted_event");
  assert.equal(validatePayload({ ...good, event: "caught" }).ok, false);
  assert.equal(validatePayload({ ...good, prompt: "say hi" }).ok, false);
  assert.equal(validatePayload({ ...good, text: "free form" }).ok, false);
  assert.equal(validatePayload({ ...good, runner: "Neo" }).ok, false);
  assert.equal(validatePayload({ ...good, floorName: "LOBBY" }).ok, false);
  assert.equal(validatePayload({ ...good, trace: "high" }).ok, false);
  assert.equal(validatePayload(null).ok, false);
});

test("reply validation", () => {
  assert.equal(validateReply("Link is clean. Move quiet."), "Link is clean. Move quiet.");
  assert.equal(validateReply("x".repeat(141)), null);
  assert.equal(validateReply("two\nlines"), null);
  assert.equal(validateReply('"quoted line"'), null);
  assert.equal(validateReply("**bold** line"), null);
  assert.equal(validateReply("(whispering) go"), null);
  assert.equal(validateReply("Neo, run."), null);
  assert.equal(validateReply(""), null);
});

test("rate limiter: per-IP, global, daily", () => {
  let now = Date.UTC(2026, 11, 12, 12, 0, 0);
  const allow = createRateLimiter({ perIpPerMinute: 2, globalPerMinute: 3, dailyCap: 4, now: () => now });
  assert.equal(allow("1.1.1.1"), true);
  assert.equal(allow("1.1.1.1"), true);
  assert.equal(allow("1.1.1.1"), false); // per-IP
  assert.equal(allow("2.2.2.2"), true);
  assert.equal(allow("3.3.3.3"), false); // global minute
  now += 61000;
  assert.equal(allow("3.3.3.3"), true);  // 4th today
  now += 61000;
  assert.equal(allow("3.3.3.3"), false); // daily cap
});

test("CORS origins", () => {
  assert.equal(originAllowed("https://arkive2025.github.io"), true);
  assert.equal(originAllowed("http://localhost:8080"), true);
  assert.equal(originAllowed("https://evil.example"), false);
});

test("handler: mocked Groq success returns validated text only", async () => {
  const handler = createHandler({ getApiKey: () => "test-key-not-real", fetchImpl: groqOk("You are in. Watch the people.") });
  const res = mockRes();
  await handler(mockReq(good), res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { text: "You are in. Watch the people." });
  assert.equal(res.headers["Access-Control-Allow-Origin"], "https://arkive2025.github.io");
});

test("handler: Groq 429, timeout, bad reply -> clean error, no raw body", async () => {
  const h429 = createHandler({ getApiKey: () => "k", fetchImpl: async () => ({ ok: false, status: 429, json: async () => ({ secret: "no" }) }) });
  let res = mockRes(); await h429(mockReq(good), res);
  assert.equal(res.statusCode, 429); assert.deepEqual(res.body, { error: "rate_limited" });

  const hBad = createHandler({ getApiKey: () => "k", fetchImpl: groqOk("**nope**") });
  res = mockRes(); await hBad(mockReq(good), res);
  assert.equal(res.statusCode, 502);

  const hSlow = createHandler({
    getApiKey: () => "k", timeoutMs: 20,
    fetchImpl: (url, opts) => new Promise((_, reject) => {
      opts.signal.addEventListener("abort", () => reject(new Error("aborted")));
    })
  });
  res = mockRes(); await hSlow(mockReq(good), res);
  assert.equal(res.statusCode, 502);
});

test("handler: method, origin, bad input rejected before Groq", async () => {
  let called = 0;
  const handler = createHandler({ getApiKey: () => "k", fetchImpl: async () => { called++; return groqOk("x")(); } });
  let res = mockRes();
  await handler({ ...mockReq(good), method: "GET" }, res);
  assert.equal(res.statusCode, 405);
  res = mockRes();
  await handler(mockReq(good, { origin: "https://evil.example" }), res);
  assert.equal(res.statusCode, 403);
  res = mockRes();
  await handler(mockReq({ ...good, prompt: "hi" }), res);
  assert.equal(res.statusCode, 400);
  assert.equal(called, 0);
});

/* ---------- game-side plug-in harness ---------- */
function loadGame({ fetchImpl, settings = {} }) {
  const shown = [];
  const sandbox = {
    console, setTimeout, clearTimeout, Date, JSON, Math, Number, String, Error,
    AbortController, fetch: fetchImpl,
    document: {
      readyState: "complete",
      getElementById: () => null,
      addEventListener: () => {}
    }
  };
  sandbox.window = sandbox;
  sandbox.JackSave = { getSetting: (k) => settings[k] };
  vm.createContext(sandbox);
  const repo = path.join(__dirname, "..", "..", "..", "js");
  vm.runInContext(fs.readFileSync(path.join(repo, "phone.js"), "utf8"), sandbox);
  // capture what the phone HUD would show
  const origSend = sandbox.JackPhone.send;
  sandbox.JackPhone.send = (e, c, u) => { const m = origSend(e, c, u); if (m) shown.push(m); return m; };
  const origSendText = sandbox.JackPhone.sendText;
  sandbox.JackPhone.sendText = (e, t, c, u) => { const m = origSendText(e, t, c, u); if (m) shown.push(m); return m; };
  vm.runInContext(fs.readFileSync(path.join(repo, "operator-live.js"), "utf8"), sandbox);
  return { sandbox, shown };
}
const ctx = { runner: "runnerM", floorNo: 14, floorName: "OFFICE", objective: "search", trace: 10 };
const tick = () => new Promise((r) => setTimeout(r, 30));

test("game: toggle off = scripted only, zero network", async () => {
  let calls = 0;
  const { sandbox, shown } = loadGame({ fetchImpl: async () => { calls++; }, settings: { liveOperator: false } });
  sandbox.JackPhone.send("diveStart", ctx, false);
  await tick();
  assert.equal(calls, 0);
  assert.match(shown[0].text, /You are in/);
});

test("game: live line accepted for calm beat, both runners", async () => {
  const fetchImpl = async (url, opts) => {
    const payload = JSON.parse(opts.body);
    assert.deepEqual(Object.keys(payload).sort(),
      ["event", "floorName", "floorNo", "objective", "runner", "trace"]);
    return { ok: true, json: async () => ({ text: "Signal clean. Keep moving." }) };
  };
  for (const runner of ["runnerM", "runnerF"]) {
    const { sandbox, shown } = loadGame({ fetchImpl });
    sandbox.XtrixOperatorLive._setEndpointForTest("https://example.invalid/xtrixOperator");
    sandbox.JackPhone.send("hacked", { ...ctx, runner }, false);
    await tick();
    assert.equal(shown[0].text, "Signal clean. Keep moving.");
  }
});

test("game: 429 / bad reply / timeout -> scripted fallback", async () => {
  const cases = [
    async () => ({ ok: false, status: 429, json: async () => ({}) }),
    async () => ({ ok: true, json: async () => ({ text: "**bad**" }) }),
    (url, opts) => new Promise((_, reject) =>
      opts.signal.addEventListener("abort", () => reject(new Error("aborted"))))
  ];
  for (const fetchImpl of cases) {
    const { sandbox, shown } = loadGame({ fetchImpl });
    sandbox.XtrixOperatorLive._setEndpointForTest("https://example.invalid/xtrixOperator");
    sandbox.JackPhone.send("trace50", ctx, false);
    await new Promise((r) => setTimeout(r, 1400)); // past 1.2s client timeout
    assert.match(shown[0].text, /Trace is climbing/);
  }
});

test("game: urgent events never call network, even unflagged", async () => {
  let calls = 0;
  const { sandbox, shown } = loadGame({ fetchImpl: async () => { calls++; } });
  sandbox.XtrixOperatorLive._setEndpointForTest("https://example.invalid/xtrixOperator");
  sandbox.JackPhone.send("agent", ctx, false);   // game sends unflagged; spec: urgent
  sandbox.JackPhone.send("camera", ctx, false);
  sandbox.JackPhone.send("caught", ctx, true);
  await tick();
  assert.equal(calls, 0);
  assert.equal(shown.length, 3);
});

test("game: stale reply dropped after urgent/reset; toggle off = no calls", async () => {
  let resolveFetch;
  const fetchImpl = () => new Promise((r) => { resolveFetch = r; });
  const { sandbox, shown } = loadGame({ fetchImpl });
  sandbox.XtrixOperatorLive._setEndpointForTest("https://example.invalid/xtrixOperator");
  sandbox.JackPhone.send("floor", ctx, false);
  sandbox.JackPhone.send("glitch", ctx, true); // urgent overtakes
  resolveFetch({ ok: true, json: async () => ({ text: "Late line." }) });
  await tick();
  assert.equal(shown.some((m) => m.text === "Late line."), false);

  let calls = 0;
  const off = loadGame({ fetchImpl: async () => { calls++; }, settings: { liveOperator: false } });
  off.sandbox.XtrixOperatorLive._setEndpointForTest("https://example.invalid/xtrixOperator");
  off.sandbox.JackPhone.send("diveStart", ctx, false);
  await tick();
  assert.equal(calls, 0);
  assert.match(off.shown[0].text, /You are in/);
});

test("elevator chat: bounded transcript, Groq reply validated", async () => {
  const { validateElevatorChat } = require("../functions/lib/operator");
  const goodChat = { kind: "elevatorChat", runner: "runnerM",
    messages: [{ role: "user", text: "Sprint heat feels too harsh on floor 9" }] };
  assert.equal(validateElevatorChat(goodChat).ok, true);
  assert.equal(validateElevatorChat({ ...goodChat, email: "a@b.co" }).ok, false);
  assert.equal(validateElevatorChat({ ...goodChat,
    messages: [{ role: "operator", text: "hi" }] }).ok, false);
  assert.equal(validateElevatorChat({ ...goodChat,
    messages: [{ role: "user", text: "mail me a@b.co" }] }).ok, false);
  assert.equal(validateElevatorChat({ ...goodChat,
    guided: { step: 2, topic: "agent", total: 6 } }).ok, true);
  assert.equal(validateElevatorChat({ ...goodChat,
    guided: { step: 9, topic: "agent", total: 6 } }).ok, false);
  assert.equal(validateElevatorChat({ ...goodChat,
    guided: { step: 2, topic: "whatever", total: 6 } }).ok, false);
  const handler = createHandler({ getApiKey: () => "k",
    fetchImpl: groqOk("Heard. Heat on nine noted for review. What floor bit first?") });
  const res = mockRes(); await handler(mockReq(goodChat), res);
  assert.equal(res.statusCode, 200);
  assert.match(res.body.text, /Heard/);
});
