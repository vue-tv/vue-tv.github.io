/* VUE as the Home screen on LG webOS (experimental, off by default; ⚙ switch).
   webOS lets no app replace LG Home. Instead VUE watches which app is in front and, the moment LG Home
   opens (the Home button), brings itself straight back. Inputs (HDMI), Netflix, YouTube... are left alone.
   To use LG Home, switch it off in ⚙. */
(function () {
  if (window.IS_ANDROID_TV || !window.PalmSystem || !window.webOS || !webOS.service) return;   // real LG TVs only
  var SELF = "sa.tlfzyonk.general", KEY = "vue-webos-home";
  var HOME = /^com\.webos\.app\.(home|launcher)/;
  var seen = [];   // the last apps seen in front (shown under the ⚙ switch, to see what this TV calls its Home)
  function saw(id) { if (!id || seen[seen.length - 1] === id) return; seen.push(id); if (seen.length > 5) seen.shift(); try { localStorage.setItem("vue-webos-seen", seen.join(", ")); } catch (e) {} tell(); }
  try { seen = (localStorage.getItem("vue-webos-seen") || "").split(", ").filter(Boolean); } catch (e) {}
  var status = "off", watching = false, pauseUntil = 0, hits = [], sub = null;
  function on() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function tell() { try { if (window.VUE_SETTINGS && VUE_SETTINGS.refresh) VUE_SETTINGS.refresh(); } catch (e) {} }
  var back = function () {};   // set below

  function watch() {
    if (watching) return; watching = true; status = "starting";
    sub = webOS.service.request("luna://com.webos.applicationManager", {
      method: "getForegroundAppInfo", parameters: { subscribe: true },
      onSuccess: function (r) { if (status !== "ok") { status = "ok"; tell(); } var id = r && r.appId; saw(id); if (id && HOME.test(id)) back(); },
      onFailure: function (e) { watching = false; status = "denied:" + ((e && (e.errorText || e.errorCode)) || "?"); tell(); }
    });
  }
  // This TV denies "which app is in front" (getForegroundAppInfo) to apps, so: whenever VUE is sent to the
  // back without having opened something itself (Home button), it comes straight back.
  // away = VUE itself opened Netflix, HDMI...: leave the person there until VUE is on screen again
  var leaveUntil = 0, away = false, req = webOS.service.request;
  webOS.service.request = function (uri, o) {
    try { if (/applicationManager/i.test(uri) && o && o.method === "launch" && o.parameters && o.parameters.id !== SELF) { leaveUntil = Date.now() + 12000; away = true; note("away"); } } catch (e) {}
    return req.apply(this, arguments);
  };
  // what happened last time (shown small under the ⚙ switch): which events fired, what the TV answered
  var log = [];
  function note(t) { log.push(((Date.now() / 1000) % 100).toFixed(1) + " " + t); if (log.length > 8) log.shift(); try { localStorage.setItem("vue-webos-log", log.join(" · ")); } catch (e) {} }
  try { log = (localStorage.getItem("vue-webos-log") || "").split(" · ").filter(Boolean); } catch (e) {}
  // Two steps, both needed (seen on a real TV): PalmSystem.activate() puts VUE back on screen at once (~0.5 s),
  // but only applicationManager/launch makes the TV count VUE as the app in front again. If that answer never
  // comes, the next Home press does not reach VUE at all, so launch is repeated until the TV confirms it.
  var pending = false, tries = 0, retryT = 0;
  function activate(tag) { try { if (window.PalmSystem && typeof PalmSystem.activate === "function") { PalmSystem.activate(); note(tag + ":act"); } } catch (e) { note(tag + ":act!"); } }
  function launch(tag) {
    req.call(webOS.service, "luna://com.webos.applicationManager", { method: "launch", parameters: { id: SELF },
      onSuccess: function () { pending = false; note(tag + ":ok"); }, onFailure: function (e) { note(tag + ":" + ((e && (e.errorText || e.errorCode)) || "fail")); } });
  }
  function keepTrying() {
    clearTimeout(retryT); if (!pending) return;
    if (++tries > 8) { pending = false; note("gave up"); return; }
    if (document.hidden) activate(String(tries));
    launch(String(tries));
    retryT = setTimeout(keepTrying, tries < 3 ? 400 : 1000);
  }
  // Every Home press brings VUE back, however fast they come: one press fires several events (blur, hide...),
  // so after a comeback only the next press counts, which is once VUE was shown again (or 1.2 s later).
  var lastBack = 0, armed = true;
  back = function (why) {
    var t = Date.now(); if (!on() || away || t < leaveUntil) return;
    if (!armed && t - lastBack < 1200) return;
    armed = false; lastBack = t; note(why);
    activate("0"); launch("0");                               // at once, before the TV freezes VUE
    pending = true; tries = 0; clearTimeout(retryT); retryT = setTimeout(keepTrying, 400);
  };
  // Home on webOS: the window loses focus, then the page is hidden; react to whichever comes first
  document.addEventListener("visibilitychange", function () { if (document.hidden) back("hide"); else { armed = true; away = false; note("shown"); } });
  window.addEventListener("blur", function () { setTimeout(function () { if (document.hidden || !document.hasFocus()) back("blur"); }, 60); });
  window.addEventListener("pagehide", function () { back("pagehide"); });
  document.addEventListener("webOSRelaunch", function () { pending = false; note("relaunched"); try { window.focus(); } catch (e) {} });
  // Seen on a real TV: sometimes VUE is back on screen but LG Home still holds the remote (no focus), so the next
  // Home press never reaches VUE. Check twice a second: hidden, or on screen without focus for 1.5 s = bring back.
  // (Focus is only trusted once this TV has shown it works: a key press arrived while VUE had focus.)
  var focusWorks = false, noFocusSince = 0, aliveNoted = false;
  window.addEventListener("keydown", function () { if (document.hasFocus()) focusWorks = true; }, true);
  window.addEventListener("focus", function () { away = false; noFocusSince = 0; });
  setInterval(function () {
    if (!on() || away) { noFocusSince = 0; return; }
    var t = Date.now(); if (t < leaveUntil) return;
    if (document.hidden) {
      if (!aliveNoted) { aliveNoted = true; note("alive-hidden"); }   // JS still runs while hidden (the TV did not freeze VUE)
      if (t - lastBack > 1200) { armed = true; back("check-hidden"); } return;
    }
    aliveNoted = false;
    if (focusWorks && !document.hasFocus()) {
      if (!noFocusSince) noFocusSince = t;
      else if (t - noFocusSince > 1500 && t - lastBack > 1500) { noFocusSince = 0; armed = true; back("check-focus"); }
    } else noFocusSince = 0;
  }, 400);
  function unwatch() { try { if (sub && sub.cancel) sub.cancel(); } catch (e) {} sub = null; watching = false; status = "off"; }
  window.VUE_WEBOS_HOME = {
    on: on, status: function () { return status; }, seen: function () { return seen.join(", "); }, log: function () { return log.join(" · "); },
    set: function (v) { try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) {} if (v) watch(); else unwatch(); }
  };
  if (on()) watch();
})();
