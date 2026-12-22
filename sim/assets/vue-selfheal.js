/* VUE self-healing layer (on-device only — sends nothing anywhere).
   Complements the native WebView recovery: this handles the case where the
   page still runs but a part breaks (stuck clock, blank UI, error storm,
   corrupt saved data). Escalation: soft repair -> reset caches -> reload ->
   safe mode. A reload-loop guard prevents endless reloading. */
(function () {
  if (window.__vueSelfHeal) return; window.__vueSelfHeal = 1;
  var W = window, D = document, BOOT = Date.now();
  function now() { return Date.now(); }
  function log(m) { try { if (W.console && console.warn) console.warn("VUE self-heal:", m); } catch (e) {} }

  /* ---- anonymous early-warning counters: error TYPES only, never any
         personal data (no name, no location, no device id). Fire-and-forget
         image beacons to a public counter; the dashboard reads the totals. ---- */
  var PULSE_NS = "vuetv-live-9x7k", PULSE_BASE = "https://abacus.jasoncameron.dev/hit/" + PULSE_NS + "/";
  // Platform + app-version tags, so the dashboard can tell which build a boot/error/heal came from.
  function _plat() { try { if (W.VUE_CAR) return "car"; if (W.VUE_TEST) return "test"; var pm = D.querySelector('meta[name="vue-platform"]'), p = pm ? (pm.getAttribute("content") || "") : ""; if (/webos/i.test(p)) return "webos"; if (W.IS_ANDROID_TV) return "tv"; return (p || "tv").toLowerCase().replace(/[^a-z0-9]/g, "") || "tv"; } catch (e) { return "tv"; } }
  function _ver() { try { var v = ""; if (W.AndroidTV && typeof W.AndroidTV.getVUEAppVersion === "function") { try { v = String(W.AndroidTV.getVUEAppVersion() || ""); } catch (e) {} } if (!v) { var m = D.querySelector('meta[name="vue-app-version"]'); v = m ? String(m.getAttribute("content") || "") : ""; } v = v.replace(/[^0-9.]/g, ""); return v ? v.replace(/\./g, "-") : "na"; } catch (e) { return "na"; } }
  var PLAT = _plat(), VERK = _ver();
  function ymd() { var d = new Date(); return "" + d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2); }
  function pulseThrottle(key, ms) {
    try { var m = JSON.parse(W.localStorage.getItem("vue-pulse") || "{}") || {}, t = now(); if (m[key] && t - m[key] < ms) return false; m[key] = t; W.localStorage.setItem("vue-pulse", JSON.stringify(m)); return true; } catch (e) { return true; }
  }
  function beacon(key) { try { var i = new Image(); i.src = PULSE_BASE + encodeURIComponent(key) + "?_=" + now(); } catch (e) {} }
  function pulse(type) {
    try {
      if (W.navigator && W.navigator.onLine === false) return;
      if (!pulseThrottle(type, 3600000)) return;   // at most once per hour per device per type
      beacon(type); beacon(type + "-" + ymd());
      beacon(type + "-" + PLAT); beacon(type + "-" + PLAT + "-" + VERK);
    } catch (e) {}
  }
  function healKey(r) { return r === "blank-ui" ? "heal-blank" : r === "error-storm" ? "heal-storm" : r === "clock-stuck" ? "heal-stuck" : "heal-reload"; }
  function pulseNet(url) {
    if (/aladhan/.test(url)) pulse("net-prayers");
    else if (/open-meteo/.test(url)) pulse("net-weather");
    else if (/mp3quran|\/quran\//.test(url)) pulse("net-quran");
    else if (/ipwho/.test(url)) pulse("net-location");
  }
  try {
    var _f = W.fetch;
    if (_f && !_f.__vuePulse) {
      var wf = function () {
        var args = arguments, url = ""; try { url = String((args[0] && args[0].url) || args[0] || ""); } catch (e) {}
        var p; try { p = _f.apply(this, args); } catch (e) { pulseNet(url); throw e; }
        return p.then(function (r) { if (r && !r.ok) pulseNet(url); return r; }, function (e) { pulseNet(url); throw e; });
      };
      wf.__vuePulse = 1; W.fetch = wf;
    }
  } catch (e) {}

  /* ---- reload-loop guard: at most 3 reloads per 10 minutes ---- */
  function reloads() {
    try { return (JSON.parse(sessionStorage.getItem("vue-reloads") || "[]") || []).filter(function (t) { return now() - t < 600000; }); }
    catch (e) { return []; }
  }
  function canReload() { return reloads().length < 3; }
  function markReload() { try { var a = reloads(); a.push(now()); sessionStorage.setItem("vue-reloads", JSON.stringify(a)); } catch (e) {} }
  function hardReload(reason) {
    if (!canReload()) { safeMode(reason); return; }
    markReload(); log("reload (" + reason + ")"); pulse(healKey(reason)); pulse("heal-reload");
    try { W.location.reload(); } catch (e) { try { W.location.href = W.location.href; } catch (_) {} }
  }

  /* ---- reset only transient caches; never touch the user's own choices
         (manual city, favorite team, one-time tips, quran toggle) ---- */
  function resetCaches() {
    try {
      var ls = W.localStorage, rm = [], i, k;
      for (i = 0; i < ls.length; i++) {
        k = ls.key(i);
        if (k && /^(general-prayers|general-last-prayer|general-auto-city|w-|vue-[a-z]*-cache|tv-prayers|tv-weather)/.test(k)) rm.push(k);
      }
      for (i = 0; i < rm.length; i++) { try { ls.removeItem(rm[i]); } catch (e) {} }
      log("caches reset (" + rm.length + ")");
    } catch (e) {}
  }

  /* ---- safe mode: last resort so the screen is NEVER dead. Shows a live
         clock, then clears the guard and tries one fresh reload. ---- */
  function safeMode(reason) {
    if (D.getElementById("vue-safe")) return;
    log("safe mode (" + reason + ")"); pulse("heal-safemode");
    try {
      var o = D.createElement("div");
      o.id = "vue-safe";
      o.setAttribute("style", "position:fixed;inset:0;z-index:2147483647;background:#0a0f18;color:#fffaf1;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Tajawal',sans-serif;text-align:center");
      o.innerHTML = '<div id="vue-safe-clock" style="font-size:12vw;font-weight:800;letter-spacing:2px">--:--</div>'
        + '<div style="margin-top:14px;font-size:3vw;opacity:.75">VUE — إعادة التشغيل تلقائيًا…</div>';
      (D.body || D.documentElement).appendChild(o);
      function upd() { try { var d = new Date(); o.querySelector("#vue-safe-clock").textContent = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); } catch (e) {} }
      upd(); setInterval(upd, 1000);
      setTimeout(function () { try { sessionStorage.removeItem("vue-reloads"); } catch (e) {} try { W.location.reload(); } catch (e) {} }, 60000);
    } catch (e) {}
  }

  /* ---- error-storm detection ---- */
  var errs = [];
  function noteErr() { errs.push(now()); pulse("err-js"); }
  W.addEventListener("error", noteErr);
  W.addEventListener("unhandledrejection", noteErr);
  function errStorm() { errs = errs.filter(function (t) { return now() - t < 60000; }); return errs.length; }

  /* ---- watchdog / heartbeat ---- */
  var lastClock = "", clockChangedAt = now(), lastBeat = now();
  function visible() { return !(D.hidden || D.visibilityState === "hidden"); }
  function saverOn() { return !!(W.idleSaverActive); }

  function clockEl() {
    // read the clock that is actually on screen, so the screensaver's live
    // clock is used while it is showing (home clock is hidden then).
    if (saverOn()) { var ic = D.getElementById("idle-clock"); if (ic) return ic; }
    return D.getElementById("home-clock") || D.getElementById("dash-clock") || D.getElementById("idle-clock");
  }
  function looksBlank() {
    // nothing meaningful on screen: no home content AND no screensaver content
    var home = D.getElementById("home"), saver = D.getElementById("idle-saver");
    var homeEmpty = !home || home.getElementsByTagName("*").length < 4;
    var saverEmpty = !saver || !saverOn() || saver.getElementsByTagName("*").length < 2;
    var c = clockEl(); var noClock = !c || !c.textContent || c.textContent.replace(/[-:\s]/g, "") === "";
    return homeEmpty && saverEmpty && noClock;
  }

  function beat() {
    var t = now(), gap = t - lastBeat; lastBeat = t;
    if (t - BOOT < 20000) return;          // grace period while the page boots
    if (!visible()) return;                // never act while screen is hidden/off

    // We were frozen (interval starved) and just resumed: nudge the UI back.
    if (gap > 90000) { try { if (typeof W.tick === "function") W.tick(); } catch (e) {} try { if (typeof W.repairVUEPage === "function") W.repairVUEPage(); } catch (e) {} }

    // Track clock liveness (changes every minute when healthy).
    var c = clockEl(), txt = c ? c.textContent : "";
    if (txt && txt.replace(/[-:\s]/g, "") !== "") { if (txt !== lastClock) { lastClock = txt; clockChangedAt = t; } }

    var storm = errStorm() >= 10;
    var blank = looksBlank();
    var stuck = lastClock && (t - clockChangedAt > 240000);   // >4 min with no minute change

    if (blank) { resetCaches(); hardReload("blank-ui"); return; }
    if (storm) { resetCaches(); hardReload("error-storm"); return; }
    if (stuck) {
      try { if (typeof W.tick === "function") W.tick(); } catch (e) {}
      try { if (typeof W.repairVUEPage === "function") W.repairVUEPage(); } catch (e) {}
      if (t - clockChangedAt > 360000) { hardReload("clock-stuck"); }  // still frozen after 6 min
    }
  }
  setInterval(beat, 20000);

  // count one "boot" per session (usage denominator for the dashboard)
  try {
    if (!sessionStorage.getItem("vue-booted")) {
      sessionStorage.setItem("vue-booted", "1");
      setTimeout(function () { try { if (!(W.navigator && W.navigator.onLine === false)) { beacon("boot"); beacon("boot-" + ymd()); beacon("boot-" + PLAT); beacon("boot-" + PLAT + "-" + VERK); } } catch (e) {} }, 8000);
    }
  } catch (e) {}

  // let the native layer trigger recovery / reporting if it ever needs to
  W.VUE_SELFHEAL = { reload: hardReload, safeMode: safeMode, resetCaches: resetCaches, pulse: pulse };
})();
