/* XTRIX graphics overhaul v132 — ambient FX layer, visual only.
   Dust motes in the light + a slow light sweep over gameplay canvases.
   Reads no game state, writes no game state, blocks no input
   (pointer-events:none in css/graphics.css), pauses when hidden,
   and stays off entirely under prefers-reduced-motion. */
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  var reduced = false;
  try {
    reduced = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) { /* keep FX on */ }
  if (reduced) return;

  var SELECTORS = ".game-wrap,.df-wrap,.b3-game";
  var layers = [];

  function makeLayer(host) {
    var cv = document.createElement("canvas");
    cv.className = "xtrix-fx";
    cv.setAttribute("aria-hidden", "true");
    host.appendChild(cv);
    var motes = [];
    var count = Math.max(18, Math.min(54, Math.floor(host.clientWidth / 26)));
    for (var i = 0; i < count; i++) {
      motes.push({
        x: Math.random(), y: Math.random(),
        r: 0.6 + Math.random() * 1.7,
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.004 - Math.random() * 0.010,
        tw: Math.random() * Math.PI * 2
      });
    }
    return { host: host, cv: cv, ctx: cv.getContext("2d"), motes: motes, sweep: Math.random() };
  }

  function attach() {
    var hosts = document.querySelectorAll(SELECTORS);
    for (var i = 0; i < hosts.length; i++) {
      if (!hosts[i].querySelector(":scope > .xtrix-fx")) layers.push(makeLayer(hosts[i]));
    }
  }

  function visible(el) {
    return !!(el.offsetWidth || el.offsetHeight) && el.getClientRects().length;
  }

  var last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    if (now - last < 33) return; /* ~30fps: ambient, not gameplay */
    var dt = Math.min(0.05, (now - last) / 1000 || 0.033);
    last = now;
    for (var i = 0; i < layers.length; i++) {
      var L = layers[i];
      if (!document.contains(L.host)) { layers.splice(i, 1); i--; continue; }
      if (!visible(L.host)) continue;
      var w = L.host.clientWidth, h = L.host.clientHeight;
      if (!w || !h) continue;
      if (L.cv.width !== w || L.cv.height !== h) { L.cv.width = w; L.cv.height = h; }
      var g = L.ctx;
      g.clearRect(0, 0, w, h);

      /* Slow diagonal light sweep, very faint. */
      L.sweep += dt * 0.016;
      if (L.sweep > 1.35) L.sweep = -0.35;
      var sx = L.sweep * w;
      var grad = g.createLinearGradient(sx - w * 0.22, 0, sx + w * 0.22, h * 0.35);
      grad.addColorStop(0, "rgba(150,255,200,0)");
      grad.addColorStop(0.5, "rgba(150,255,200,0.045)");
      grad.addColorStop(1, "rgba(150,255,200,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);

      /* Dust motes drifting up through the light. */
      for (var j = 0; j < L.motes.length; j++) {
        var m = L.motes[j];
        m.x += m.vx * dt * 10; m.y += m.vy * dt * 10; m.tw += dt * 2.2;
        if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;
        var a = 0.05 + 0.10 * (0.5 + 0.5 * Math.sin(m.tw));
        g.beginPath();
        g.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        g.fillStyle = "rgba(190,255,215," + a.toFixed(3) + ")";
        g.fill();
      }
    }
  }

  function start() {
    attach();
    /* Boards 3 / illusion / DEV fight build their DOM later. */
    setInterval(attach, 1200);
    requestAnimationFrame(frame);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
  window.XtrixGraphicsFx = { layers: function () { return layers.length; } };
})();
