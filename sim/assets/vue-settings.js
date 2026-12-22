/* VUE · Settings ⚙ (Android TV / car). A small round gear next to «اختر مودك» opens the app settings:
   VUE as the main screen (Home always comes back to VUE), screen saver delay, Quran sound in the
   screen saver, and the app version. Works with the remote (Left from «اختر مودك», OK, Back) and touch. */
(function () {
  // Android (bridge) and LG webOS share this panel; webOS has no "Home app" choice, so that row is Android only
  var ANDROID = !!(window.AndroidTV && window.IS_ANDROID_TV), A = window.AndroidTV || {};
  var LS = window.localStorage;
  function get(k, d) { try { var v = LS.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { LS.setItem(k, v); } catch (e) {} }
  // Android matches bridge methods by name AND argument count: never pass an extra "undefined"
  function call(fn) { try { if (typeof A[fn] !== "function") return undefined; var args = Array.prototype.slice.call(arguments, 1); while (args.length && args[args.length - 1] === undefined) args.pop(); return A[fn].apply(A, args); } catch (e) { return undefined; } }

  /* ---------- behaviour hooks (applied on every page) ---------- */
  // screen saver: a switch, and when it is on the person picks the time with ‹ ›
  var STEPS = [60, 120, 140, 180, 300, 600, 900, 1200, 1800, 2700, 3600];   // seconds
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
  function stepLabel(s) { if (s === 140) return "دقيقتين و٢٠ ث"; var m = s / 60; return m === 1 ? "دقيقة" : m === 2 ? "دقيقتين" : ar(m) + (m <= 10 ? " دقائق" : " دقيقة"); }
  function saverOn() { var v = get("vue-saver-on", null); if (v === null) { var old = get("vue-saver-delay", null); return old !== "0"; } return v !== "0"; }
  function saverSecs() { var s = +get("vue-saver-secs", ""); if (!s) { var old = +get("vue-saver-delay", "140000"); s = old > 0 ? Math.round(old / 1000) : 140; } return STEPS.indexOf(s) >= 0 ? s : 140; }
  function saverDelay() { return saverOn() ? saverSecs() * 1000 : 0; }
  // every remote key / touch counts as activity (the saver opens only after the chosen idle time)
  var lastAct = Date.now();
  function act0() { lastAct = Date.now(); }
  ["keydown", "pointerdown", "touchstart", "mousedown", "wheel"].forEach(function (ev) { window.addEventListener(ev, act0, true); });
  function hook() {
    // The page has more than one timer that opens the screen saver (some hold the original resetIdle), so the
    // switch and the chosen time are enforced on the saver itself: off = never opens; on = only after the time.
    if (typeof window.startIdleSaver === "function" && !window.startIdleSaver._vueSet) {
      var origStart = window.startIdleSaver, pend = 0;
      var g = function () {
        if (!saverOn()) return;
        var left = saverDelay() - (Date.now() - lastAct);
        if (left > 500) { clearTimeout(pend); pend = setTimeout(g, left); return; }
        return origStart.apply(this, arguments);
      };
      g._vueSet = true; window.startIdleSaver = g;
    }
    if (typeof window.resetIdle === "function" && !window.resetIdle._vueSet) {
      var r = function () {
        try { clearTimeout(idleTimer); } catch (e) {}
        if (window.idleSaverActive && typeof window.stopIdleSaver === "function") window.stopIdleSaver();
        var d = saverDelay();
        if (d > 0 && typeof window.startIdleSaver === "function") { try { idleTimer = setTimeout(window.startIdleSaver, d); } catch (e) { setTimeout(window.startIdleSaver, d); } }
      };
      r._vueSet = true; window.resetIdle = r; try { r(); } catch (e) {}
    }
    if (typeof window.startSaverVideo === "function" && !window.startSaverVideo._vueSet) {
      var orig = window.startSaverVideo;
      var s = function () { if (get("vue-saver-quran", "1") === "0") return; return orig.apply(this, arguments); };
      s._vueSet = true; window.startSaverVideo = s;
    }
  }

  /* ---------- screen brightness (VUE Car): 4 levels, a dark layer over the whole screen ---------- */
  // for head units with no dimming of their own; natural colours, only less light. Normal · Calm · Warm · Rest
  var LIGHT_NAMES = ["عادي", "هادي", "دافي", "سكون"], LIGHT_ALPHA = [0, 0.35, 0.6, 0.86];
  var HAS_LIGHT = !!window.VUE_CAR;
  function lightLevel() { var v = +get("vue-car-light", "0"); return v >= 0 && v <= 3 ? v : 0; }
  var lightLayer = null;
  function applyLight() {
    if (!HAS_LIGHT) return;
    if (!lightLayer) {
      lightLayer = document.createElement("div"); lightLayer.id = "vue-light-layer";
      lightLayer.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483646;background:#000;opacity:0;transition:opacity .35s";
      document.documentElement.appendChild(lightLayer);   // outside the scaled page: covers the whole real screen
    }
    var a = LIGHT_ALPHA[lightLevel()];
    if (open) a = Math.min(a, 0.3);                        // the settings stay readable, even on «سكون»
    lightLayer.style.opacity = String(a);
  }
  function setLight(v) { set("vue-car-light", String(Math.max(0, Math.min(3, v)))); applyLight(); build(); }

  /* ---------- UI ---------- */
  var css = document.createElement("style");
  css.textContent =
    // TV (Android TV + LG, not VUE Car): app icons about 15% bigger, the row lifted a little so nothing is cut
    // (app icon size and position now live in vue-dock.js)
    "html body #idle-saver#idle-saver.vs-dim .idle-saver-content{opacity:1!important;border-color:rgba(255,255,255,.07)!important;background:rgba(8,13,20,.22)!important;box-shadow:none!important}" +
    "html body #idle-saver#idle-saver.vs-dim .idle-saver-label,html body #idle-saver#idle-saver.vs-dim .idle-saver-source{opacity:.28!important}" +
    "html body #idle-saver#idle-saver.vs-dim #idle-saver-verse,html body #idle-saver#idle-saver.vs-dim .idle-saver-dua{opacity:1!important;color:#fff!important;text-shadow:0 2px 14px #000c!important}" +
    "#vs-gear{position:fixed;z-index:1000;width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.1);border:1px solid #ffffff48;cursor:pointer;transition:transform .15s,background .15s}" +
    "#vue-mode-picker #vs-gear{position:absolute!important;top:50%!important;right:calc(100% + 12px)!important;left:auto!important;margin-top:-24px!important}" +
    "#vs-gear svg{width:26px;height:26px;fill:#fff}" +
    "#vs-gear.focused,#vs-gear:hover{background:rgba(255,255,255,.26);border-color:#fff;transform:scale(1.1);box-shadow:0 0 0 3px #31d7ff}" +
    "#vs-panel{position:fixed;inset:0;z-index:2147483600;display:none;align-items:center;justify-content:center;background:rgba(3,6,16,.72);direction:rtl;font-family:'Thmanyah Sans',sans-serif}" +
    "#vs-panel.open{display:flex}" +
    "#vs-card{width:860px;max-width:92vw;max-height:94vh;overflow-y:auto;box-sizing:border-box;padding:34px 38px;border-radius:28px;background:linear-gradient(160deg,#18204d,#0f1433);border:1px solid #ffffff2e;box-shadow:0 30px 80px #000c;color:#fff}" +
    "#vs-card h2{margin:0 0 6px;font-size:40px}#vs-card .vs-sub{margin:0 0 22px;color:#aab4e6;font-size:22px}" +
    ".vs-row{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:18px 22px;margin-bottom:12px;border-radius:18px;background:#ffffff0d;border:1px solid #ffffff1c;cursor:pointer}" +
    ".vs-row b{display:block;font-size:28px}.vs-row small{display:block;margin-top:4px;font-size:20px;color:#aab4e6;line-height:1.45}" +
    ".vs-row .vs-val{flex:none;padding:8px 18px;border-radius:14px;font-size:22px;background:#ffffff14;white-space:nowrap}" +
    ".vs-row .vs-val.on{background:linear-gradient(135deg,#22d3ee,#7c5cff)}" +
    ".vs-row.focused{border-color:#31d7ff;box-shadow:0 0 0 3px #31d7ff;background:#ffffff1a}" +
    ".vs-sw{flex:none;position:relative;width:84px;height:46px;border-radius:30px;background:#ffffff26;transition:background .2s}" +
    ".vs-sw:after{content:'';position:absolute;top:5px;right:5px;width:36px;height:36px;border-radius:50%;background:#fff;box-shadow:0 2px 8px #0008;transition:right .2s}" +
    ".vs-sw.on{background:linear-gradient(135deg,#22d3ee,#7c5cff)}.vs-sw.on:after{right:43px}" +
    ".vs-ctl{flex:none;display:flex;align-items:center;gap:14px}" +
    ".vs-del{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid #ff6b6b66;background:#ff5a5a22;color:#ff9b9b;font-size:22px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}" +
    ".vs-del:hover,.vs-del:focus{background:#ff5a5a3a;border-color:#ff6b6b;color:#fff;outline:none}" +
    "html:not(.vue-car) .vs-del{width:32px;height:32px;font-size:17px}" +
    ".vs-step{display:flex;align-items:center;gap:8px;padding:4px;border-radius:16px;background:#ffffff14}" +
    ".vs-step i{font-style:normal;width:42px;height:42px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:28px;background:#ffffff1c;cursor:pointer}" +
    ".vs-step span{min-width:150px;text-align:center;font-size:24px}" +
    ".vs-row.focused .vs-step{box-shadow:0 0 0 2px #31d7ff66}" +
    ".vs-seg{display:flex;gap:6px;padding:6px;border-radius:18px;background:#ffffff14}" +
    ".vs-seg i{font-style:normal;min-width:92px;height:52px;border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:700;background:#ffffff14;color:#cfd6ff;cursor:pointer}" +
    ".vs-seg i.on{background:linear-gradient(90deg,#3ee0ff,#8b5cf6);color:#0b0d2e}" +
    ".vs-row.focused .vs-seg{box-shadow:0 0 0 2px #31d7ff66}" +
    ".vs-note{margin:8px 4px 0;font-size:19px;color:#ffd57a;line-height:1.6;min-height:30px}" +
    // TV: smaller settings in two columns so they fit on one screen
    "html:not(.vue-car) #vs-card{width:1240px;padding:22px 28px;max-height:92vh}" +
    "html:not(.vue-car) #vs-card h2{font-size:30px;margin:0 0 2px}html:not(.vue-car) #vs-card .vs-sub{font-size:16px;margin:0 0 12px}" +
    "html:not(.vue-car) #vs-rows{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    "html:not(.vue-car) .vs-row{margin:0;padding:9px 14px;gap:12px;border-radius:14px;min-height:62px;box-sizing:border-box}" +
    "html:not(.vue-car) .vs-row.vs-wide{grid-column:1/-1}" +
    "html:not(.vue-car) .vs-row b{font-size:20px}html:not(.vue-car) .vs-row small{font-size:14px;margin-top:2px;line-height:1.35}" +
    "html:not(.vue-car) .vs-row.focused{box-shadow:0 0 0 2px #31d7ff}" +
    "html:not(.vue-car) .vs-sw{width:58px;height:32px}html:not(.vue-car) .vs-sw:after{top:4px;right:4px;width:24px;height:24px}html:not(.vue-car) .vs-sw.on:after{right:30px}" +
    "html:not(.vue-car) .vs-step i{width:32px;height:32px;font-size:22px}html:not(.vue-car) .vs-step span{min-width:110px;font-size:18px}" +
    "html:not(.vue-car) .vs-note{font-size:16px;min-height:22px}" +
    // walls: plain dimming layer instead of a CSS filter (two filtered full-screen layers fading made weak TVs blink)
    "html body .wall.wall.wall{filter:none!important}html body #wall0::after,html body #wall1::after{content:'';position:absolute;inset:0;background:rgba(3,6,16,.52);pointer-events:none}" +
    // long league list (50+): it scrolls inside the picker instead of running off the screen
    "#team-picker #league-options{max-height:34vh!important;overflow-y:auto!important}#team-picker #team-options{max-height:26vh!important;overflow-y:auto!important}" +
    // small hint bubble over an app the remote has rested on
    "#vue-app-tip{position:absolute;z-index:60;transform:translate(-50%,-100%);background:rgba(10,18,40,.8);color:#fff;font-size:16px;font-weight:600;padding:7px 13px;border-radius:12px;border:1px solid rgba(255,255,255,.22);white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .4s}" +
    "#vue-app-tip.on{opacity:1}#vue-app-tip:after{content:'';position:absolute;left:50%;bottom:-8px;margin-left:-8px;border:8px solid transparent;border-bottom:0;border-top-color:rgba(10,18,40,.82)}" +
    ".vs-fr{display:flex;align-items:center;gap:14px}.vs-fr i{flex:none;width:96px;height:62px;border-radius:6px;background-size:cover;background-position:center;box-shadow:0 0 0 3px #c9a35a,0 0 0 5px #3a2a12}.vs-fr span{font-size:19px;font-weight:600}.vs-fr.on span{color:#ffd57a}.vs-fr small{font-size:14px;font-weight:400;opacity:.7}.vs-fr i.vs-fr-add{display:flex;align-items:center;justify-content:center;font-style:normal;font-size:34px;color:#c9a35a;background:#1b1408}" +
    ".vs-row.vs-html{display:block;padding:18px 22px}.vs-sup{display:flex;gap:28px;align-items:center;text-align:right}" +
    ".vs-sup-qr{flex:none;width:230px;height:230px;border-radius:16px;background:#fff;display:flex;align-items:center;justify-content:center}.vs-sup-qr img{width:210px;height:210px;image-rendering:pixelated}" +
    ".vs-sup-t{flex:1}.vs-sup-t b{font-size:30px}.vs-sup-t p{margin:8px 0;font-size:20px;line-height:1.6;color:#dfe8ff}.vs-sup-dua{color:#ffd57a!important}" +
    ".vs-sup-k{margin:10px 0 6px;display:flex;flex-direction:column;gap:2px}.vs-sup-k span{font-size:16px;color:#9fb2d8}.vs-sup-k i{font-style:normal;font-size:20px;font-weight:600;line-height:1.5;text-align:right}" +
    ".vs-sup-t small{font-size:14px;color:#9fb2d8}" +
    ".vs-sup-snap{flex:none;display:flex;flex-direction:column;align-items:center;gap:4px}.vs-sup-snap span{font-size:15px;color:#9fb2d8}.vs-sup-snap i{font-style:normal;font-size:20px;font-weight:700;color:#fffc00}" +
    ".vs-sup-qr2{width:170px;height:170px;background:#fffc00}.vs-sup-qr2 img{width:150px;height:150px;mix-blend-mode:multiply}";
  document.head.appendChild(css);

  var gear = document.createElement("div"); gear.id = "vs-gear"; gear.setAttribute("role", "button"); gear.setAttribute("aria-label", "الإعدادات");
  gear.innerHTML = '<svg viewBox="0 0 24 24"><path d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1l.4 2.6h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5ZM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z" transform="translate(-1 0)"/></svg>';
  var panel = document.createElement("div"); panel.id = "vs-panel";
  panel.innerHTML = '<div id="vs-card"><h2>الإعدادات</h2><p class="vs-sub">إعدادات VUE على هذا الجهاز</p><div id="vs-rows"></div><div class="vs-note" id="vs-note"></div></div>';

  function place() {
    // the gear lives inside the «اختر مودك» box, so it always sits right beside it (whatever the screen scale)
    var picker = document.getElementById("vue-mode-picker");
    if (picker) { if (gear.parentNode !== picker) picker.appendChild(gear); gear.style.left = ""; gear.style.top = ""; return; }
    var t = document.getElementById("system-switch"); if (!t) return;
    var r = t.getBoundingClientRect(); if (!r.width) return;
    // the gear sits beside «اختر مودك», on the side that faces the middle of the screen
    var mid = window.innerWidth / 2, left = (r.left + r.width / 2 > mid) ? r.left - 60 : r.right + 12;
    gear.style.left = left + "px"; gear.style.top = (r.top + r.height / 2 - 24) + "px";
  }


  // On/off switches for parts of the page (news, prayer times, leagues, match) + light mode for weak devices.
  function pageMode() { return window.VUE_MODE === "sport" || /sport\.html/.test(location.pathname) ? "sport" : (window.VUE_MODE === "kids" ? "kids" : "general"); }
  var PARTS = {
    general: [["verse", "إظهار الآية والدعاء", "مربع آية اليوم والدعاء"], ["news", "إظهار الأخبار", "مربع الأخبار"], ["prayer", "إظهار مواقيت الصلاة", "أوقات الصلاة واختيار المدينة"], ["sport", "إظهار بطاقة الرياضة", "مباريات الدوريات والفريق المفضّل"]],
    sport: [["match", "إظهار مباراة فريقك", "مربع المباراة القادمة"], ["leagues", "إظهار الدوريات", "مربع مباريات الدوري"], ["lnews", "إظهار أخبار الدوري", "مربع آخر أخبار الدوري"]]
  };
  function partKey(id) { return "vue-show-" + (pageMode() === "sport" ? "sport-" : "") + id; }
  function partOn(id) { return get(partKey(id), "1") !== "0"; }
  // Unified sport card (general home): two faces that can be turned off independently.
  // Stored as "1" = off, so index.html's store() reads JSON 1 (truthy) and drops that face.
  function sportFaceOn(which) { return get("usport-off-" + which, "0") !== "1"; }
  function sportCardAvailable() { return pageMode() === "general" && !!document.getElementById("usport"); }
  // Extra leagues on the home sport card: the user picks how many (0..2) rotate alongside their favourite teams,
  // and a league + team for each. Stored as JSON in "usport-leagues"; index.html renders one face per filled slot.
  function leagueSlots() { try { var v = JSON.parse(get("usport-leagues", "[]")); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function leagueCount() { var n = +get("usport-league-count", ""); var filled = leagueSlots().filter(function (x) { return x && x.teamName; }).length; if (!n && filled) n = filled; return Math.max(0, Math.min(2, n || 0)); }
  function setLeagueCount(n) { n = Math.max(0, Math.min(2, n)); set("usport-league-count", String(n)); var s = leagueSlots(); if (s.length > n) s = s.slice(0, n); set("usport-leagues", JSON.stringify(s)); if (typeof window.VUE_SPORT_REFRESH === "function") try { window.VUE_SPORT_REFRESH(); } catch (e) {} }
  function removeSlot(i) { var s = leagueSlots(); if (i < 0 || i >= s.length) { setLeagueCount(leagueCount() - 1); return; } s.splice(i, 1); set("usport-leagues", JSON.stringify(s)); set("usport-league-count", String(s.length)); if (typeof window.VUE_SPORT_REFRESH === "function") try { window.VUE_SPORT_REFRESH(); } catch (e) {} }
  function leagueShortName(id) { var m = { "ksa.1": "دوري روشن", "esp.1": "الدوري الإسباني", "eng.1": "الدوري الإنجليزي", "ita.1": "الدوري الإيطالي", "ger.1": "الدوري الألماني", "fra.1": "الدوري الفرنسي" }; return m[id] || id || ""; }
  function slotLabel(i) { var s = leagueSlots()[i]; if (s && s.teamName) return s.teamName + " · " + (s.leagueName || leagueShortName(s.league)) + " · اضغط للتغيير"; return "اضغط لاختيار الدوري والفريق"; }
  function favTeam1() { try { var v = JSON.parse(get("general-favorite-team", "null")) || JSON.parse(get("favorite-team", "null")); return (v && v.teamName) ? v : null; } catch (e) { return null; } }
  function favTeam2() { try { var v = JSON.parse(get("general-favorite-team2", "null")); return (v && v.teamName) ? v : null; } catch (e) { return null; } }
  // «الوضع الخفيف» was removed: cutting the soft fades made screens look like they switched off and on.
  function liteOn() { return false; }
  function applyParts() {
    var html = document.documentElement, list = PARTS[pageMode()] || [], all = ["verse", "news", "prayer", "leagues", "match", "lnews", "sport"];
    all.forEach(function (id) { html.classList.remove("vue-hide-" + id); });
    list.forEach(function (p) { if (!partOn(p[0])) html.classList.add("vue-hide-" + p[0]); });
    html.classList.toggle("vue-lite-mode", liteOn());
    // General home: when the whole left column (verse + prayer) is hidden, centre the sport card.
    if (pageMode() === "general") html.classList.toggle("vue-col-empty", html.classList.contains("vue-hide-verse") && html.classList.contains("vue-hide-prayer"));
    setTimeout(layoutParts, 0);
  }
  // When boxes are hidden, the boxes that stay move together into the middle of the free space
  // (no big empty holes). Boxes are absolutely placed, so margins move them without touching the rest.
  var layoutBusy = false;
  function layoutParts() {
    if (layoutBusy) return; layoutBusy = true;
    try {
      var html = document.documentElement, sport = pageMode() === "sport", q = function (sel) { return document.querySelector(sel); };
      // General home now reflows via flexbox + CSS collapse (see partCss); no manual margin math needed.
      if (pageMode() === "general") return;
      var rows = sport
        ? [[{ id: "match", el: q("#home-match") }], [{ id: "leagues", el: q("#home .leagues-stack") }, { id: "lnews", el: q("#highlights-board") }]]
        : [[{ id: "verse", el: q("#home .home-message") }], [{ id: "prayer", el: q("#home .home-prayers") }], [{ id: "news", el: q("#vue-news") }]];
      var all = [];
      rows.forEach(function (r) { r.forEach(function (b) { if (b.el) { b.el.style.removeProperty("margin-top"); b.el.style.removeProperty("margin-left"); if (b.el.getAttribute("data-vue-tx")) { b.el.style.removeProperty("transform"); b.el.removeAttribute("data-vue-tx"); } all.push(b); } }); });
      if (!sport && typeof window.VUE_NEWS_FIT === "function") try { window.VUE_NEWS_FIT(true); } catch (e) {}
      var anyHidden = all.some(function (b) { return html.classList.contains("vue-hide-" + b.id); });
      if (!anyHidden || pageMode() === "kids") return;
      var home = document.getElementById("home"), k = home && home.offsetWidth ? home.getBoundingClientRect().width / home.offsetWidth : 1;
      var rect = function (b) { var r = (b.m || b.el).getBoundingClientRect(); return { top: r.top / k, bottom: r.bottom / k, left: r.left / k, right: r.right / k }; };
      var areaTop = 1e9, areaBottom = -1e9, gap = sport ? 16 : 34, list = [];
      rows.forEach(function (r) {
        var vis = r.filter(function (b) { return b.el && !html.classList.contains("vue-hide-" + b.id); });
        r.forEach(function (b) { if (b.el) { var x = rect(b); areaTop = Math.min(areaTop, x.top); areaBottom = Math.max(areaBottom, x.bottom); } });
        if (!vis.length) return;
        var t = 1e9, bt = -1e9, l = 1e9, rt = -1e9;
        vis.forEach(function (b) { var x = rect(b); t = Math.min(t, x.top); bt = Math.max(bt, x.bottom); l = Math.min(l, x.left); rt = Math.max(rt, x.right); });
        list.push({ vis: vis, top: t, h: bt - t, dx: vis.length < r.filter(function (b) { return b.el; }).length ? (home.offsetWidth / 2) - (l + rt) / 2 : 0 });
      });
      var total = list.reduce(function (a, r) { return a + r.h; }, 0) + gap * Math.max(0, list.length - 1);
      var y = areaTop + Math.max(0, (areaBottom - areaTop - total) / 2);
      list.forEach(function (r) {
        var dy = y - r.top;
        r.vis.forEach(function (b) {
          var cs = getComputedStyle(b.el);
          b.el.style.setProperty("margin-top", (parseFloat(cs.marginTop) || 0) + dy + "px", "important");
          if (r.dx) {
            if (cs.transform === "none") { b.el.style.setProperty("transform", "translateX(" + r.dx + "px)", "important"); b.el.setAttribute("data-vue-tx", "1"); }
            else b.el.style.setProperty("margin-left", (parseFloat(cs.marginLeft) || 0) + r.dx + "px", "important");
          }
        });
        y += r.h + gap;
      });
    } catch (e) {} finally { layoutBusy = false; }
  }
  window.VUE_LAYOUT_PARTS = layoutParts;
  window.addEventListener("resize", function () { setTimeout(layoutParts, 50); });
  setTimeout(layoutParts, 2500); setTimeout(layoutParts, 7000);
  var partCss = document.createElement("style"); partCss.id = "vue-parts-css";
  partCss.textContent =
    "#home .uverse,#home .uprayers{max-height:640px;overflow:hidden;transition:max-height .42s ease,opacity .3s ease,margin .42s ease,padding .42s ease,border-width .42s ease}" +
    "html.vue-hide-verse #home .uverse,html.vue-hide-prayer #home .uprayers" +
    "{max-height:0!important;opacity:0!important;margin-top:0!important;padding-top:0!important;padding-bottom:0!important;border-width:0!important;pointer-events:none!important}" +
    "html.vue-hide-news #home #vue-news,html.vue-hide-leagues #home .leagues-stack,html.vue-hide-match #home-match,html.vue-hide-lnews #highlights-board" +
    "{opacity:0!important;visibility:hidden!important;pointer-events:none!important}" +
    "html.vue-col-empty #home .umid{justify-content:center!important}" +
    "html.vue-col-empty #home .umid .ucol{display:none!important}" +
    "html.vue-col-empty #home .umid .usport{width:680px!important}" +
    "html.vue-hide-sport #home .umid .usport{display:none!important}" +
    "html.vue-hide-sport #home .umid{justify-content:center!important}" +
    "html.vue-hide-sport #home .umid .ucol{align-items:center!important}" +
    "html.vue-lite-mode *,html.vue-lite-mode *::before,html.vue-lite-mode *::after{animation:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;text-shadow:none!important;filter:none!important}" +
    "html.vue-lite-mode .wall{transition:opacity 1.4s ease!important}";
  document.head.appendChild(partCss);
  applyParts(); setTimeout(applyParts, 800);
  // keep the remote off hidden boxes: move to the next visible area
  var lastKey = 0;
  function skipHidden() {
    var html = document.documentElement, a = window.activeArea, up = lastKey === 38, to = null;
    var hid = function (c) { return html.classList.contains("vue-hide-" + c); };
    if (a === "fixtures" && hid("leagues")) to = up ? (pageMode() === "sport" && !hid("match") ? "match" : "system-switch") : "apps";
    else if (a === "match" && pageMode() === "sport" && hid("match")) to = up ? "system-switch" : (hid("leagues") ? "apps" : "fixtures");
    if (!to) return;
    window.activeArea = to; try { activeArea = to; } catch (e) {}
    if (typeof window.refreshFocus === "function") try { window.refreshFocus(); } catch (e) {}
  }
  function afterKey(k) { lastKey = +k; setTimeout(skipHidden, 0); }
  window.addEventListener("keydown", function (e) { afterKey(e.keyCode || e.which); });
  function hookParts() {
    var orig = window.VUE_REMOTE_KEY; if (typeof orig !== "function" || orig._vueParts) return;
    var w = function (type, code) {
      var cp = document.getElementById("city-picker");
      if (type === "keydown" && cp && /(^|\s)open(\s|$)/.test(cp.className) && typeof window.handleCityPickerKey === "function") {
        // the country / city list owns the remote while it is open (nothing behind it moves)
        var ev = { keyCode: +code, which: +code, preventDefault: function () {}, stopPropagation: function () {}, stopImmediatePropagation: function () {} };
        try { window.handleCityPickerKey(ev, +code); } catch (e) {}
        if (typeof window.resetIdle === "function") try { window.resetIdle(); } catch (e) {}
        return "city";
      }
      if (type === "keydown") { tipSince = Date.now(); hideTip(); }
      var r = orig.apply(this, arguments); if (type === "keydown") afterKey(code); return r;
    };
    w._vueParts = true; window.VUE_REMOTE_KEY = w;
  }
  setTimeout(hookParts, 2000); setTimeout(hookParts, 5000); setTimeout(hookParts, 9000);

  // Prayer notice + adhkar over other apps (Android TV): the page hands today's times to the app.
  var HAS_ALERTS = ANDROID && !window.VUE_CAR && typeof A.setPrayerSchedule === "function", granting = false, lastSched = "";
  function alertState() { try { return JSON.parse(call("prayerAlertState") || "{}"); } catch (e) { return {}; } }
  function pushSchedule() {
    if (!HAS_ALERTS) return;
    var T = window.T, tz = window.TZ || "Asia/Riyadh";
    if (!T || !T.Fajr) return;
    var date = ""; try { date = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); } catch (e) { return; }
    var times = {}; ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"].forEach(function (k) { times[k] = String(T[k] || "").slice(0, 5); });
    var method = 4; try { if (typeof window.prayerMethod === "function") method = window.prayerMethod(); } catch (e) {}
    var j = JSON.stringify({ city: window.CITY || "", tz: tz, lat: String(window.LAT || ""), lon: String(window.LON || ""), method: method, date: date, times: times });
    if (j === lastSched) return; lastSched = j; call("setPrayerSchedule", j);
  }
  if (HAS_ALERTS) { setTimeout(pushSchedule, 4000); setInterval(pushSchedule, 60000); }
  function askOverlay() {
    if (call("requestOverlayPermission")) { note("اختر VUE وشغّل «السماح بالظهور فوق التطبيقات»، وبعدها ارجع لـ VUE."); return; }
    granting = true; call("grantOverlayByDebug");
    note("لحظة… نعطي VUE إذن الظهور فوق التطبيقات. إذا طلع «السماح بتصحيح الأخطاء؟» اختر موافق.");
  }
  function overlayResult(r) {
    granting = false;
    if (r && r.ok) note("تم ✓ صار VUE يقدر يطلع تنبيه الصلاة فوق أي تطبيق.");
    else if (r && r.error === "no_debug") noteHTML("جهازك ما يعطي هذا الإذن من داخله. شغّل <b>«تصحيح الأخطاء عبر الشبكة»</b> من خيارات المطوّر واضغط مرة ثانية، أو من الكمبيوتر:<br><span dir=\"ltr\" style=\"font:500 17px monospace;color:#9fc7ff\">adb shell appops set " + (call("getAppPackage") || "com.tlfzyonk.tvhome") + " SYSTEM_ALERT_WINDOW allow</span>");
    else note("ما تمت الموافقة. اضغط مرة ثانية ووافق على «السماح بتصحيح الأخطاء».");
    build();
  }

  // Apps hidden from VUE only (they stay on the TV). Long-press OK on an app → «إخفاء من VUE».
  function hiddenApps() { try { var v = JSON.parse(get("vue-hidden-apps", "[]")); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function saveHidden(list) { set("vue-hidden-apps", JSON.stringify(list)); }
  function isHidden(id) { return hiddenApps().some(function (h) { return h.id === id; }); }
  function hookApps() {
    if (typeof window.orderHomeApps === "function" && !window.orderHomeApps._vueHide) {
      var o = window.orderHomeApps, w = function (list) {
        var out = o.apply(this, arguments);
        return typeof window.appStableId === "function" ? out.filter(function (a) { return !isHidden(window.appStableId(a)); }) : out;
      };
      w._vueHide = true; window.orderHomeApps = w;
    }
    if (typeof window.renderAppActions === "function" && !window.renderAppActions._vueHide) {
      var r = window.renderAppActions, wr = function () {
        var res = r.apply(this, arguments), box = document.getElementById("app-actions-list");
        if (box && !box.querySelector('[data-action="hide"]')) {
          var b = document.createElement("button"); b.type = "button"; b.className = "app-action-button"; b.textContent = "إخفاء من VUE";
          b.setAttribute("data-action", "hide"); b.onclick = hideCurrentApp;
          var last = box.lastElementChild; box.insertBefore(b, last);
        }
        return res;
      };
      wr._vueHide = true; window.renderAppActions = wr;
    }
  }
  function hideCurrentApp() {
    try {
      var i = window.appActionsIndex, app = window.homeApps && window.homeApps[i]; if (!app) return;
      var id = window.appStableId(app), list = hiddenApps();
      if (!list.some(function (h) { return h.id === id; })) list.push({ id: id, name: app.name || id }); saveHidden(list);
      if (typeof window.closeAppActions === "function") window.closeAppActions();
      window.homeApps = window.homeApps.filter(function (a) { return window.appStableId(a) !== id; });
      if (window.focusIndex >= window.homeApps.length) window.focusIndex = Math.max(0, window.homeApps.length - 1);
      if (typeof window.renderOneRow === "function") window.renderOneRow();
      if (typeof window.showToast === "function") window.showToast("انخفى «" + (app.name || "") + "» من VUE · ترجّعه من الإعدادات ← التطبيقات المخفية");
    } catch (e) {}
  }
  function unhideApp(id) {
    saveHidden(hiddenApps().filter(function (h) { return h.id !== id; }));
    if (typeof window.resolveAppList === "function") try { window.resolveAppList(); } catch (e) {}
  }
  // «ادعم VUE»: one QR → the support page on the site (bank accounts with copy buttons, social accounts).
  var SUPPORT = { page: "https://vue-tv.github.io/support/", name: "أحمد بن سعيد الشهري", snap: "iaoili" };
  function supportHtml() {
    return '<div class="vs-sup"><div class="vs-sup-qr" id="vs-sup-qr"></div><div class="vs-sup-t">' +
      '<b>دعمك يطوّرني 🤍</b>' +
      '<p>VUE مجاني وبدون إعلانات، وأشتغل عليه بنفسي. أي دعم منك — ولو بسيط — يساعدني أطوّره وأضيف مميزات جديدة، ويبقى مجاني للجميع.</p>' +
      '<p class="vs-sup-dua">ولا تنسونا من دعائكم 🤲</p>' +
      '<div class="vs-sup-k"><span>📱 صوّر الرمز بكاميرا جوالك</span><i>تفتح لك صفحة فيها حساباتي في الراجحي والأهلي بزر «نسخ»، وحساباتي في سناب وغيره</i></div>' +
      '<small>' + SUPPORT.name + ' · <span dir="ltr">@' + SUPPORT.snap + '</span> في كل المنصات</small></div></div>';
  }
  function loadQr() {
    function draw() {
      var el = document.getElementById("vs-sup-qr"); if (!el || !window.qrcode) return;
      try { var q = window.qrcode(0, "M"); q.addData(SUPPORT.page); q.make(); el.innerHTML = '<img alt="" src="' + q.createDataURL(6, 2) + '">'; } catch (e) {}
    }
    if (window.qrcode) { draw(); return; }
    var sc = document.createElement("script"); sc.src = "assets/qrcode.min.js"; sc.onload = draw; document.head.appendChild(sc);
  }
  // Number style: Arabic ١٢٣ (default) or English 123 everywhere on the page.
  function latinDigits() { return get("vue-digits", "ar") === "latin"; }
  var digitObs = null, AR_D = /[٠-٩۰-۹]/;
  function fixText(n) {
    var v = n.nodeValue; if (!v || !AR_D.test(v)) return;
    n.nodeValue = v.replace(/[٠-٩]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x0630); })
                   .replace(/[۰-۹]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x06C0); });
  }
  function fixTree(root) {
    if (!root) return;
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1 || root.tagName === "SCRIPT" || root.tagName === "STYLE") return;
    var w = document.createTreeWalker(root, 4, null, false), n; while ((n = w.nextNode())) fixText(n);
  }
  function applyDigits() {
    if (!latinDigits()) { if (digitObs) { digitObs.disconnect(); digitObs = null; location.reload(); } return; }
    if (!document.body) { document.addEventListener("DOMContentLoaded", applyDigits); return; }
    fixTree(document.body);
    if (!digitObs && window.MutationObserver) {
      digitObs = new MutationObserver(function (list) {
        for (var i = 0; i < list.length; i++) {
          var m = list[i];
          if (m.type === "characterData") fixText(m.target);
          else for (var j = 0; j < m.addedNodes.length; j++) fixTree(m.addedNodes[j]);
        }
      });
      digitObs.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
  }
  applyDigits();
  // Resting on one app for 15 s: a small bubble says how to open that app's options.
  var tipEl = null, tipKey = "", tipSince = 0, tipShown = false, tipOff = 0;
  var homeNudgeSeen = false; try { homeNudgeSeen = localStorage.getItem("vue-home-tip-seen") === "1"; } catch (e) {}
  function tipTick() {
    var sel = document.querySelector("#apps-row .app-card.selected"), k = "";
    var busy = open || (document.getElementById("app-actions") || {}).className === "open" || document.documentElement.className.indexOf("idle") >= 0 || window.idleSaverActive;
    if (sel && !busy && window.activeArea === "apps") k = String(window.focusIndex);
    if (k !== tipKey) { tipKey = k; tipSince = Date.now(); hideTip(); return; }
    if (!k || tipShown || Date.now() - tipSince < 15000) return;
    // placed inside the same box as the app row (the page is scaled to the TV, so screen pixels ≠ page pixels)
    var host = document.getElementById("home") || document.body;
    if (!tipEl) { tipEl = document.createElement("div"); tipEl.id = "vue-app-tip"; }
    // One-time, non-intrusive nudge: if VUE is not yet the device's Home app, invite the user once to make
    // it permanent, then never show it again. Otherwise show the usual app-options hint.
    var tipMsg = "💬 اضغط مطوّلًا على OK لخيارات التطبيق";
    if (ANDROID && !homeNudgeSeen) {
      var isHome = false; try { isHome = !!call("isDefaultHome"); } catch (e) {}
      if (!isHome) tipMsg = "💡 خلّ VUE شاشة تلفزيونك الدائمة: الإعدادات ⚙ ← «VUE الواجهة الرئيسية»";
      homeNudgeSeen = true; try { localStorage.setItem("vue-home-tip-seen", "1"); } catch (e) {}
    }
    tipEl.textContent = tipMsg;
    if (tipEl.parentNode !== host) host.appendChild(tipEl);
    var r = sel.getBoundingClientRect(), hr = host.getBoundingClientRect(), k = (host.offsetWidth && hr.width) ? hr.width / host.offsetWidth : 1;
    var x = (r.left + r.width / 2 - hr.left) / k, y = (r.top - hr.top) / k - 10, W = host.offsetWidth || 1920;
    tipEl.style.left = Math.max(190, Math.min(W - 190, x)) + "px"; tipEl.style.top = y + "px";
    tipEl.classList.add("on"); tipShown = true;
    clearTimeout(tipOff); tipOff = setTimeout(function () { if (tipEl) tipEl.classList.remove("on"); }, 4000);   // shows for 4 s only
  }
  function hideTip() { tipShown = false; if (tipEl) tipEl.classList.remove("on"); }
  window.addEventListener("keydown", function () { tipSince = Date.now(); hideTip(); }, true);
  if (!window.VUE_CAR) setInterval(tipTick, 1000);
  hookApps(); setTimeout(hookApps, 0); setTimeout(hookApps, 1500);
  var view = "main";

  var rows = [], idx = 0, open = false, gearFocus = false, updMsg = "", updBusy = false;
  function note(t) { document.getElementById("vs-note").textContent = t || ""; }
  // the device offers no way to pick the Home app from inside it (older Android TV / PatchWall):
  // explain the one-time fix from a phone or a computer, with the exact command for this device
  function noAppChoice() {
    var info = {}; try { info = JSON.parse(call("homeSetupInfo") || "{}"); } catch (e) {}
    var pkg = window.VUE_CAR ? "com.tlfzyonk.vuecar" : "com.tlfzyonk.tvhome", cmd = "cmd package set-home-activity " + pkg + "/com.tlfzyonk.tvhome.KidsHomeGuard";
    var el = document.getElementById("vs-note");
    var xiaomi = /xiaomi|redmi|^mi$/i.test(info.brand || "");
    el.innerHTML = "<b>جهازك" + (info.release ? " (أندرويد " + info.release + ")" : "") + " ما يسمح لأي تطبيق يصير الواجهة الرئيسية من داخل الجهاز.</b> تسويها مرة وحدة بس:" +
      "<br>١) فعّل في التلفزيون: الإعدادات ← حول ← اضغط «الإصدار/Build» ٧ مرات، ثم خيارات المطوّر ← «تصحيح الأخطاء عبر الشبكة»." +
      "<br>٢) <b>من الجوال:</b> تطبيق «Remote ADB Shell» (أندرويد)، اكتب IP التلفزيون، ثم الأمر:" +
      '<br><code dir="ltr" style="display:inline-block;margin:6px 0;padding:6px 10px;border-radius:8px;background:#0008;font:600 17px monospace;color:#7dd3fc">' + cmd + "</code>" +
      "<br>   أو <b>من الكمبيوتر:</b> vue-tv.github.io ← أندرويد ← «قفل زر الهوم» وانسخ الأمر." +
      "<br>٣) ارجع هنا، والزر بيصير مفعّل.";
  }
  // TVs without a "Home app" choice (Xiaomi PatchWall): VUE sets itself through the TV's own network debugging
  var busy = false, busyT = 0, waitT = 0, waitN = 0;
  function noteHTML(h) { document.getElementById("vs-note").innerHTML = h; }
  function stopWait() { busy = false; clearTimeout(busyT); clearInterval(waitT); }
  function takeover() {
    if (busy) { noteHTML("<b>لا تضغط مرة ثانية، VUE شغّال على التثبيت…</b> شف إذا فيه رسالة «السماح بتصحيح الأخطاء؟» على الشاشة."); return; }
    busy = true; clearTimeout(busyT);
    busyT = setTimeout(function () { if (busy) { stopWait(); homeResult({ error: "timeout" }); } }, 140000);   // never stay stuck
    noteHTML("<b>لحظة… VUE يثبّت نفسه كواجهة رئيسية (١ من ٣: تجهيز).</b>");
    call("startHomeTakeover");
  }
  function homeStage(n) {
    if (granting && n === "key") { noteHTML("<b>لحظة… نجهّز إذن الظهور فوق التطبيقات.</b>"); return; }
    if (n === "key") noteHTML("<b>لحظة… VUE يثبّت نفسه كواجهة رئيسية (١ من ٣: تجهيز).</b>");
    else if (n === "connecting") noteHTML("<b>٢ من ٣: VUE يتصل بنظام التلفزيون…</b>");
    else if (n === "allow") {
      waitN = 60; clearInterval(waitT);
      var show = function () { noteHTML("<b>٢ من ٣: الحين لازم تطلع لك رسالة «السماح بتصحيح الأخطاء؟»</b><br>علّم <b>«السماح دائماً من هذا الكمبيوتر»</b> ثم اضغط <b>موافق</b> (باقي " + waitN + " ث)." + "<br>إذا ما شفت الرسالة: اضغط زر الهوم مرة وارجع لـ VUE، يمكن تكون مختفية ورا التطبيق."); };
      show(); waitT = setInterval(function () { waitN = Math.max(0, waitN - 1); show(); if (!waitN) clearInterval(waitT); }, 1000);
    }
    else if (n === "running") { clearInterval(waitT); noteHTML("<b>٣ من ٣: تمت الموافقة ✓ — VUE يضبط نفسه الحين…</b>"); }
    else if (n === "busy") noteHTML("<b>VUE لسا شغّال على التثبيت…</b> انتظر شوي.");
  }
  function homeResult(r) {
    stopWait(); r = r || {};
    try { set("vue-home-last", (r.ok ? "ok" : (r.error || "notset")) + (r.home ? " · " + r.home.split("/")[0] : "")); } catch (e) {}
    var el = document.getElementById("vs-note");
    var info = '<br><span dir="ltr" style="font:500 15px monospace;color:#9fc7ff">' + (r.before ? "before: " + r.before + " · " : "") + (r.home ? "now: " + r.home : "") + (r.disabled && r.disabled.length ? " · off: " + r.disabled.join(", ") : "") + "</span>";
    if (r.ok) { el.innerHTML = "<b>تم ✓ VUE صار الواجهة الرئيسية.</b> زر الهوم (الدائرة) بيفتح VUE." + (r.disabled && r.disabled.length ? "<br>وقفنا واجهات الجهاز الثانية (ما انحذفت). ترجّعها متى ما تبي من «رجّع واجهة الجهاز» تحت." : "") + info; build(); return; }
    else if (r.error === "no_debug") el.innerHTML = "<b>تصحيح الأخطاء عبر الشبكة مطفي.</b><br>الإعدادات ← حول ← اضغط «الإصدار/Build» ٧ مرات ← ارجع ← خيارات المطوّر ← فعّل «تصحيح الأخطاء عبر الشبكة» (أو «تصحيح أخطاء USB» و«ADB عبر الشبكة»)، ثم ارجع هنا واضغط الزر مرة ثانية.";
    else if (r.error === "not_allowed") el.innerHTML = "<b>ما وصلت الموافقة خلال دقيقة.</b> اضغط الزر مرة ثانية، ولما تطلع «السماح بتصحيح الأخطاء؟» علّم «السماح دائماً» ثم موافق." + "<br>إذا ما طلعت لك الرسالة أبداً: طفّ «تصحيح الأخطاء عبر الشبكة» وشغّله من جديد، أو أعد تشغيل التلفزيون، وجرّب.";
    else if (r.error === "no_answer" || r.error === "rejected" || r.error === "timeout") el.innerHTML = "<b>نظام التلفزيون ما رد على VUE</b> (الرمز: " + r.error + ")." + "<br>جرّب: خيارات المطوّر ← طفّ «تصحيح الأخطاء عبر الشبكة» وشغّله، أو أعد تشغيل التلفزيون، ثم اضغط الزر مرة ثانية. وصوّر لي هالرسالة إذا تكررت.";
    else if (r.home) el.innerHTML = "<b>ما قدر VUE يصير الواجهة: الجهاز لسا يفتح واجهة ثانية.</b> صوّر هالرسالة وأرسلها." + info;
    else el.innerHTML = "<b>ما ضبطت تلقائياً</b>" + (r.detail ? " (الرمز: <span dir=\"ltr\">" + String(r.detail).slice(0, 60) + "</span>)" : "") + (r.home ? " (الواجهة الحالية: <span dir=\"ltr\">" + r.home + "</span>)" : "") + ". جرّب مرة ثانية، أو من الكمبيوتر: vue-tv.github.io ← أندرويد ← «قفل زر الهوم».";
    build();
  }
  function restoreResult(r) { stopWait(); note(r && r.ok ? "رجعت واجهة الجهاز ✓ — إذا تبيها هي الهوم اختر «PatchWall» لما يسألك الجهاز." : "ما قدرت أرجّعها الحين. تأكد إن «تصحيح الأخطاء عبر الشبكة» مفعّل وجرّب مرة ثانية."); build(); }
  // "on" (VUE really is the permanent home) tracks the system's default-Home-app status: once def is true,
  // VUE stays the home screen on Home press, app exit and reboot, whether it was set from VUE or from the
  // device's own settings. pinned is only the user's intent flag used while the setup is still in progress.
  function homeState() { var pinned = !!call("isPinnedHome"), def = !!call("isDefaultHome"); return { pinned: pinned, def: def, on: def }; }
  function build() {
    var h = homeState(), q = get("vue-saver-quran", "1") !== "0";
    var ver = call("getVUEAppVersion") || ((document.querySelector('meta[name="vue-app-version"]') || {}).content) || "";
    var on = saverOn(), secs = saverSecs();
    if (view === "frame" && window.VUE_FRAME) {
      var F = window.VUE_FRAME, fc = F.conf(), P = F.paintings();
      var thumb = function (u, label, on) { return '<div class="vs-fr' + (on ? " on" : "") + '"><i style="background-image:url(\'' + u + '\')"></i><span>' + label + (on ? " ✓" : "") + "</span></div>"; };
      var B = F.builtins();
      rows = [
        { id: "vf-on", t: "برواز في شاشة التوقف", s: fc.on ? "مفعّل · اختر «تبديل الصور» أو صورة واحدة ثابتة تحت" : "مطفي · اختر «تبديل الصور» أو أي صورة تحت ويتفعّل", sw: fc.on, wide: true },
        { id: "vf-clock", t: "الساعة والتاريخ", s: "تحت البرواز", sw: fc.clock },
        { id: "vf-prayer", t: "مواقيت الصلاة", s: "الصلاة الجاية بلون مختلف", sw: fc.prayer },
        { id: "vf-adhkar", t: "أذكار تتبدل", s: "ذكر جديد كل ٢٠ ثانية", sw: fc.adhkar },
        { id: "vf-src:all", html: thumb(B[0].f, "تبديل الصور · كل ٣ دقائق", fc.src === "all") }
      ];
      if (ANDROID) { var mt = F.hasMine() ? F.mineThumb() : ""; rows.push({ id: "vf-src:mine", html: mt ? thumb(mt, "صوري من الجوال", fc.src === "mine") : '<div class="vs-fr"><i class="vs-fr-add">＋</i><span>صورك من الجوال<br><small>من أيقونة 🖼 بجانب «اختر مودك»</small></span></div>' }); }
      B.forEach(function (b, i) { rows.push({ id: "vf-src:b" + (i + 1), html: thumb(b.f, b.t, fc.src === "b" + (i + 1)) }); });
      P.forEach(function (p, i) { rows.push({ id: "vf-src:p" + (i + 1), html: thumb(F.site + (p.th || p.f), p.t, fc.src === "p" + (i + 1)) }); });
      rows.push({ id: "back", t: "↩ رجوع للإعدادات", s: "", wide: true });
      renderRows(); return;
    }
    if (view === "support") {
      rows = [{ id: "back", html: supportHtml(), wide: true }, { id: "back", t: "↩ رجوع للإعدادات", s: "", wide: true }];
      renderRows(); loadQr(); return;
    }
    if (view === "hidden") {
      var hl = hiddenApps();
      rows = hl.map(function (h) { return { id: "unhide:" + h.id, t: h.name, s: "مخفي من VUE · اضغط عشان يرجع" }; });
      if (!hl.length) rows.push({ id: "back", t: "ما فيه تطبيقات مخفية", s: "اضغط مطوّلًا OK على أي تطبيق واختر «إخفاء من VUE»", wide: true });
      rows.push({ id: "back", t: "↩ رجوع للإعدادات", s: "", wide: true });
      return renderRows();
    }
    rows = [
      !ANDROID ? null : { id: "home", wide: true, t: "VUE الواجهة الرئيسية", s: h.def ? "ثابتة ✓: زر الهوم والرجوع وإعادة تشغيل الجهاز يرجعونك لـ VUE دايمًا" : (h.pinned ? "باقي خطوة: اختر VUE كتطبيق الهوم في إعدادات الجهاز، أو اضغط لإعادة المحاولة" : ((get("vue-home-last", "")) ? "آخر محاولة: " + get("vue-home-last", "") + " · اضغط عشان تعيد المحاولة" : "فعّلها عشان يصير VUE شاشة الجهاز الرئيسية دايمًا")), sw: h.def },
      (!ANDROID && window.VUE_WEBOS_HOME) ? (function () {
        var W = window.VUE_WEBOS_HOME, st = W.status(), on = W.on();
        var sub = !on ? "تجريبي: زر الهوم يرجّعك لـ VUE بدل هوم LG" :
          "مفعّل ✓ زر الهوم يرجّعك لـ VUE · افتح التطبيقات وHDMI من داخل VUE · تبي هوم LG؟ طفّ هذا الخيار";
        if (on && W.log && W.log()) sub += '<br><span dir="ltr" style="font:500 14px monospace;color:#9fc7ff">' + W.log() + "</span>";
        return { id: "wosHome", t: "VUE الواجهة الرئيسية", s: sub, sw: on };
      })() : null,
      { id: "saver", t: "شاشة التوقف", s: on ? "تطلع إذا ما لمست الريموت · غيّر الوقت بالأسهم ◀ ▶" : "مطفية", sw: on, step: on ? stepLabel(secs) : null },
      { id: "quran", t: "صوت القرآن في شاشة التوقف", s: "تلاوة هادية من إذاعة القرآن الكريم", sw: q },
      (PARTS[pageMode()] || []).map(function (p) { return { id: "part:" + p[0], t: p[1], s: partOn(p[0]) ? p[2] + " · ظاهر" : p[2] + " · مخفي", sw: partOn(p[0]) }; }),
      sportCardAvailable() ? (function () {
        var on1 = sportFaceOn("team");
        var L = [{ id: "sface:team", t: "بطاقة فريقك المفضّل", s: on1 ? "فريقاك المفضّلان ودورياهما يتبدّلان على الرئيسية · ظاهر" : "مخفية من بطاقة الرياضة", sw: on1 }];
        if (on1) {
          var f1 = favTeam1(), f2 = favTeam2();
          L.push({ id: "favteam", t: "فريقك المفضّل الأول", s: f1 ? (f1.teamName + " · " + leagueShortName(f1.league) + " · دوريه يظهر في بلوك خلفه") : "اختر دوريك وفريقك المفضّل", del: !!f1 });
          L.push({ id: "favteam2", t: "＋ فريق مفضّل ثاني", s: f2 ? (f2.teamName + " · " + leagueShortName(f2.league) + " · دوريه يظهر في بلوك خلفه") : "اختر فريقًا ثانيًا من أي دوري", del: !!f2 });
        }
        return L;
      })() : null,
      HAS_ALERTS ? (function () { var st = alertState(), ok = !!st.allowed; return [
        { id: "palert", t: "تنبيه وقت الصلاة فوق أي تطبيق", s: ok ? "يطلع في الزاوية اليمين حتى لو شغّال يوتيوب أو فيديو" : "يحتاج إذن «الظهور فوق التطبيقات» · اضغط للسماح", sw: ok && st.alerts !== false },
        { id: "adhkar", t: "أذكار الصباح والمساء", s: ok ? "يسألك ٦ الصبح و٥ العصر: تبي تسمع الأذكار؟ (دقيقة ونص)" : "يحتاج إذن «الظهور فوق التطبيقات» · اضغط للسماح", sw: ok && st.adhkar !== false },
        ok ? { id: "ptest", t: "جرّب التنبيه والأذكار", s: "يطلع لك تنبيه الصلاة الحين، وبعده بـ ٨ ثواني سؤال الأذكار" } : null]; })() : null,
      { id: "lang", t: "اللغة · Language", s: (window.VUE_LANG && VUE_LANG.get() === "en") ? "English · اضغط للعربي" : "العربية · Press for English", sw: !!(window.VUE_LANG && VUE_LANG.get() === "en") },
      { id: "digits", t: "أرقام إنجليزية 123", s: latinDigits() ? "مفعّل · الأرقام تظهر 123" : "الأرقام الحين عربية ١٢٣ · فعّلها عشان تصير 123", sw: latinDigits() },
      HAS_LIGHT ? { id: "light", t: "إضاءة الشاشة", s: "للقيادة في الليل · المس الدرجة أو استخدم الأسهم ◀ ▶", seg: lightLevel() } : null,
      window.VUE_CAR ? { id: "travelauto", t: "دعاء ركوب السيارة أو السفر تلقائياً 🧳", s: get("vue-car-travel-auto", "0") === "1" ? "مفعّل · يشتغل تلقائيًا بعد دقيقتين من تشغيل السيارة" : "مطفأ · فعّله عشان يشتغل تلقائيًا بعد دقيقتين من تشغيل السيارة", sw: get("vue-car-travel-auto", "0") === "1" } : null,
      ANDROID && call("hasDisabledLauncher") ? { id: "restore", t: "رجّع واجهة الجهاز (PatchWall)", s: "يرجّع واجهات الجهاز اللي وقفناها مثل ما كانت" } : null,
      window.VUE_CAR ? null : { id: "hiddenApps", t: "التطبيقات المخفية", s: hiddenApps().length ? hiddenApps().length + " مخفي من VUE · اضغط عشان ترجّعها" : "ما فيه · اضغط مطوّلًا OK على تطبيق عشان تخفيه" },
      window.VUE_FRAME ? { id: "frame", t: "شاشة التوقف: برواز 🖼", s: window.VUE_FRAME.conf().on ? "مفعّل · غيّر الصورة والإضافات" : "لوحة أو صورك ببرواز بدل شاشة التوقف العادية" } : null,
      { id: "support", t: "ادعم VUE 🤍", s: "دعمك يطوّره ويخليه مجاني للجميع" },
      { id: "update", t: "البحث عن تحديث", s: updMsg || ("الإصدار الحالي " + ver + " · اضغط للبحث عن إصدار أحدث") },
      ANDROID ? { id: "syssettings", t: "إعدادات الجهاز", s: "الشبكة · البلوتوث · الصوت · الصورة · التطبيقات" } : null,
      { id: "about", t: "عن التطبيق", s: "VUE " + ver + (window.VUE_TEST ? " · نسخة تجريبية 🧪" : "") + " · vue-tv.github.io" },
      { id: "close", t: "إغلاق", s: "" }
    ].reduce(function (a, r) { return a.concat(r); }, []).filter(Boolean);
    renderRows();
  }
  function renderRows() {
    if (idx >= rows.length) idx = rows.length - 1;
    var box = document.getElementById("vs-rows"); box.innerHTML = "";
    rows.forEach(function (r, i) {
      var e = document.createElement("div"); e.className = "vs-row" + (i === idx ? " focused" : "") + (r.step || r.seg !== undefined || r.wide ? " vs-wide" : "");
      var ctl = "";
      if (r.sw !== undefined) ctl = '<div class="vs-ctl">' + (r.step ? '<div class="vs-step"><i data-d="1">‹</i><span>' + r.step + '</span><i data-d="-1">›</i></div>' : "") + '<div class="vs-sw' + (r.sw ? " on" : "") + '"></div></div>';
      if (r.seg !== undefined) ctl = '<div class="vs-ctl"><div class="vs-seg">' + LIGHT_NAMES.map(function (n, k) { return '<i data-l="' + k + '"' + (k === r.seg ? ' class="on"' : "") + ">" + n + "</i>"; }).join("") + "</div></div>";
      if (r.del) ctl = '<button type="button" class="vs-del" data-del="1" aria-label="حذف">✕</button>' + ctl;
      if (r.html) { e.innerHTML = r.html; e.className += " vs-html"; e.onclick = function () { idx = i; act(); }; box.appendChild(e); return; }
      e.innerHTML = "<div><b>" + r.t + "</b>" + (r.s ? "<small>" + r.s + "</small>" : "") + "</div>" + ctl;
      e.onclick = function (ev) {
        idx = i; var t = ev.target, d = t && t.getAttribute && t.getAttribute("data-d"), l = t && t.getAttribute && t.getAttribute("data-l"), x = t && t.getAttribute && t.getAttribute("data-del");
        if (x) { deleteRow(rows[idx]); return; }
        if (l !== null && l !== undefined && l !== "") { setLight(+l); return; }
        if (d) { if (rows[idx] && rows[idx].stepId === "lgcount") stepLeagueCount(+d); else stepTime(+d); return; } act();
      }; box.appendChild(e);
    });
    var fr = box.children[idx]; if (fr && fr.scrollIntoView) try { fr.scrollIntoView({ block: "nearest" }); } catch (e) {}
  }
  function act() {
    var r = rows[idx]; if (!r) return;
    if (r.id === "close") { close(); return; }
    if (r.id === "lang") { if (window.VUE_LANG) VUE_LANG.set(VUE_LANG.get() === "en" ? "ar" : "en"); return; }
    if (r.id === "digits") { set("vue-digits", latinDigits() ? "ar" : "latin"); applyDigits(); build(); return; }
    if (r.id === "travelauto") { set("vue-car-travel-auto", get("vue-car-travel-auto", "0") === "1" ? "0" : "1"); build(); return; }
    if (r.id === "frame") { view = "frame"; idx = 0; note(""); build(); return; }
    if (r.id.indexOf("vf-") === 0 && window.VUE_FRAME) {
      var F = window.VUE_FRAME, fc = F.conf();
      var back = idx, again = function () { openPanel(); view = "frame"; idx = back; build(); };
      if (r.id === "vf-on") { fc.on = !fc.on; F.save(fc); if (fc.on) { close(); setTimeout(function () { F.preview(again); }, 300); return; } }
      else if (r.id === "vf-clock") fc.clock = !fc.clock;
      else if (r.id === "vf-prayer") fc.prayer = !fc.prayer;
      else if (r.id === "vf-adhkar") fc.adhkar = !fc.adhkar;
      else if (r.id.indexOf("vf-src:") === 0) {
        var sv = r.id.slice(7); if (sv === "mine" && !F.hasMine()) { note("ارفع صورك أول من أيقونة الصورة 🖼 بجانب «اختر مودك» ← «شاشة التوقف»"); return; }
        fc.src = sv; fc.on = true; F.save(fc); close(); setTimeout(function () { F.preview(again); }, 300); return;
      }
      F.save(fc); build(); return;
    }
    if (r.id === "support") { view = "support"; idx = 1; note(""); build(); return; }
    if (r.id === "hiddenApps") { view = "hidden"; idx = 0; note(""); build(); return; }
    if (r.id === "back") { view = "main"; idx = 0; build(); return; }
    if (r.id.indexOf("unhide:") === 0) { unhideApp(r.id.slice(7)); note("رجع التطبيق ✓"); if (idx > 0) idx--; build(); return; }
    if (r.id === "restore") { if (busy) return; busy = true; call("setPinnedHome", false); note("لحظة… نرجّع واجهة شاومي. إذا طلع «السماح بتصحيح الأخطاء؟» اختر موافق."); busyT = setTimeout(function () { if (busy) restoreResult({ ok: false }); }, 140000); call("restoreSystemHome"); return; }
    if (r.id === "home") {
      var h = homeState();
      if (busy) { takeover(); return; }
      if (h.def) {   // VUE is already the permanent home → turn it off (the app stays installed, just not as the home)
        call("setPinnedHome", false);
        if (call("canPickHome")) { note("لإيقاف VUE كشاشة رئيسية اختر تطبيقًا آخر للهوم من إعدادات الجهاز."); setTimeout(function () { call("openHomeSettings"); }, 400); }
        else note("لإيقافها: إعدادات الجهاز ← التطبيقات ← التطبيقات الافتراضية ← الشاشة الرئيسية، أو من «رجّع واجهة الجهاز» تحت.");
        build(); return;
      }
      call("setPinnedHome", true);
      // Set VUE as the device's Home app by the path this device supports.
      var brand = ""; try { brand = (JSON.parse(call("homeSetupInfo") || "{}").brand || ""); } catch (e) {}
      if (/xiaomi|redmi/i.test(brand) && typeof A.startHomeTakeover === "function") { takeover(); build(); return; }   // PatchWall: in-TV setup
      if (call("canPickHome")) { note("وافق على جعل VUE تطبيق الشاشة الرئيسية (أو اختر VUE واضغط «دائمًا»)."); setTimeout(function () { call("openHomeSettings"); }, 400); }
      else if (typeof A.startHomeTakeover === "function") takeover();
      else noAppChoice();
      build(); return;
    }
    if (r.id === "wosHome") { var W = window.VUE_WEBOS_HOME; W.set(!W.on()); note(W.on() ? "جرّب الحين: اضغط زر الهوم، بيطلع هوم LG لحظة ويرجع VUE." : "رجع زر الهوم يفتح هوم LG."); build(); return; }
    if (r.id === "saver") { set("vue-saver-on", saverOn() ? "0" : "1"); if (!saverOn() && window.idleSaverActive && typeof window.stopIdleSaver === "function") try { window.stopIdleSaver(); } catch (e) {} set("vue-saver-secs", String(saverSecs())); if (typeof window.resetIdle === "function") window.resetIdle(); note(""); build(); return; }
    if (r.id.indexOf("part:") === 0) { var pid = r.id.slice(5); set(partKey(pid), partOn(pid) ? "0" : "1"); applyParts(); build(); return; }
    if (r.id.indexOf("sface:") === 0) { var sfw = r.id.slice(6); set("usport-off-" + sfw, sportFaceOn(sfw) ? "1" : "0"); if (typeof window.VUE_SPORT_REFRESH === "function") try { window.VUE_SPORT_REFRESH(); } catch (e) {} build(); return; }
    if (r.id === "lgcount") { stepLeagueCount(1); return; }
    if (r.id === "favteam") { close(); setTimeout(function () { if (typeof window.VUE_CHANGE_FAV_TEAM === "function") window.VUE_CHANGE_FAV_TEAM(); else if (typeof window.openTeamPicker === "function") window.openTeamPicker(); }, 250); return; }
    if (r.id === "favteam2") { close(); setTimeout(function () { if (typeof window.VUE_PICK_FAV2 === "function") window.VUE_PICK_FAV2(); }, 250); return; }
    if (r.id.indexOf("lgslot:") === 0) { var si = +r.id.slice(7); close(); setTimeout(function () { if (typeof window.VUE_PICK_LEAGUE_TEAM === "function") window.VUE_PICK_LEAGUE_TEAM(si); }, 250); return; }
    if (r.id === "palert" || r.id === "adhkar") {
      var st = alertState();
      if (!st.allowed) { askOverlay(); return; }
      var al = st.alerts !== false, ad = st.adhkar !== false;
      if (r.id === "palert") al = !al; else ad = !ad;
      call("setPrayerAlerts", al, ad); lastSched = ""; pushSchedule(); build(); return;
    }
    if (r.id === "ptest") {
      var nm = (document.getElementById("home-next-name") || {}).textContent || "العشاء";
      if (!/الفجر|الظهر|العصر|المغرب|العشاء/.test(nm)) nm = "العشاء";
      if (!call("testPrayerAlert", "prayer", nm.replace(/^.*(الفجر|الظهر|العصر|المغرب|العشاء).*$/, "$1"), window.CITY || "")) { note("ما قدر يطلع التنبيه: إذن «الظهور فوق التطبيقات» مو مفعّل. اضغط على «تنبيه وقت الصلاة» عشان تسمح."); build(); return; }
      setTimeout(function () { call("testPrayerAlert", new Date().getHours() < 14 ? "morning" : "evening", "", ""); }, 8000);
      note("شوف الزاوية اليمين فوق ↗"); close(); return;
    }
    if (r.id === "lite") { set("vue-lite", liteOn() ? "0" : "1"); applyParts(); note(liteOn() ? "تم ✓ الوضع الخفيف شغّال" : ""); build(); return; }
    if (r.id === "syssettings") { call("openSystemSettings"); return; }
    if (r.id === "update") {
      if (updBusy) return;
      if (typeof window.VUE_CHECK_UPDATE !== "function") { updMsg = "البحث عن التحديث غير متاح في هذا الجهاز"; build(); return; }
      updBusy = true; updMsg = "جاري البحث عن تحديث…"; build();
      window.VUE_CHECK_UPDATE(function (res) {
        updBusy = false;
        if (res.status === "latest") updMsg = "عندك آخر إصدار ✓ (" + res.latest + ")";
        else if (res.status === "new" && res.canInstall) { updMsg = "يتوفر إصدار جديد " + res.latest + " · افتح نافذة التحديث"; close(); }
        else if (res.status === "new") updMsg = "يتوفر إصدار جديد " + res.latest + " · حدّثه من الكمبيوتر بأمر التثبيت في vue-tv.github.io";
        else updMsg = "ما قدرت أتصل بالإنترنت · جرّب مرة ثانية";
        if (open) build();
      });
      return;
    }
    if (r.id === "light") { setLight((lightLevel() + 1) % 4); return; }
    if (r.id === "quran") { set("vue-saver-quran", get("vue-saver-quran", "1") === "0" ? "1" : "0"); note(""); build(); return; }
  }
  // Up / down / left / right by what is on screen (two columns on TVs, one column in the car).
  function geoMove(k) {
    var box = document.getElementById("vs-rows"), els = box.children, cur = els[idx]; if (!cur) return;
    var a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, best = -1, bestD = 1e9;
    for (var i = 0; i < els.length; i++) {
      if (i === idx) continue;
      var b = els[i].getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2, dx = bx - ax, dy = by - ay;
      var ok = k === 40 ? dy > 4 : k === 38 ? dy < -4 : k === 37 ? dx < -4 && Math.abs(dy) < a.height / 2 : dx > 4 && Math.abs(dy) < a.height / 2;
      if (!ok) continue;
      var d = (k === 38 || k === 40) ? Math.abs(dy) * 1000 + Math.abs(dx) : Math.abs(dx);
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best < 0 && (k === 38 || k === 40)) best = k === 40 ? 0 : els.length - 1;   // wrap around
    if (best >= 0) { idx = best; build(); }
  }
  function stepTime(dir) {   // dir +1 = longer
    if (!saverOn()) return;
    var i = STEPS.indexOf(saverSecs()); i = Math.max(0, Math.min(STEPS.length - 1, i + dir));
    set("vue-saver-secs", String(STEPS[i])); if (typeof window.resetIdle === "function") window.resetIdle(); build();
  }
  function stepLeagueCount(dir) { setLeagueCount(leagueCount() + (dir > 0 ? 1 : -1)); note(""); build(); }
  function deleteRow(r) {
    if (!r) return;
    if (r.id === "favteam") { if (typeof window.VUE_CLEAR_FAV === "function") window.VUE_CLEAR_FAV(1); note("تم حذف الفريق الأول"); }
    else if (r.id === "favteam2") { if (typeof window.VUE_CLEAR_FAV === "function") window.VUE_CLEAR_FAV(2); note("تم حذف الفريق الثاني"); }
    else if (r.id && r.id.indexOf("lgslot:") === 0) { removeSlot(+r.id.slice(7)); note("تم حذف الدوري"); }
    build();
  }
  function openPanel() { open = true; idx = 0; view = "main"; note(""); build(); applyLight(); panel.classList.add("open"); gearFocus = false; gear.classList.remove("focused"); }
  function close() { open = false; applyLight(); panel.classList.remove("open"); if (typeof window.resetIdle === "function") window.resetIdle(); }
  function refresh() { if (open) build(); }   // came back from the device's Home settings

  function setGearFocus(on) {
    gearFocus = on; gear.classList.toggle("focused", on);
    var t = document.getElementById("system-switch"); if (on && t) t.classList.remove("focused");
  }
  function key(k) {   // true = handled here
    if (open) {
      if (k === 27 || k === 461 || k === 8) { close(); return true; }
      if (k === 37 && rows[idx] && rows[idx].del) { deleteRow(rows[idx]); return true; }
      if ((k === 37 || k === 39) && rows[idx] && rows[idx].id !== "saver" && rows[idx].id !== "light" && rows[idx].id !== "lgcount") { geoMove(k); return true; }
      if (k === 38 || k === 40) { geoMove(k); return true; } else if (k === 13) { act(); return true; }
      else if ((k === 37 || k === 39) && rows[idx] && rows[idx].id === "lgcount") { stepLeagueCount(k === 37 ? 1 : -1); return true; }
      else if ((k === 37 || k === 39) && rows[idx] && rows[idx].id === "saver") { stepTime(k === 37 ? 1 : -1); return true; }
      else if ((k === 37 || k === 39) && rows[idx] && rows[idx].id === "light") { setLight(lightLevel() + (k === 37 ? 1 : -1)); return true; }   // ◀ = darker (RTL) else return true;
      build(); return true;
    }
    if (gearFocus) {
      if (k === 13) { openPanel(); return true; }
      if (k === 39 || k === 37) { setGearFocus(false); var t = document.getElementById("system-switch"); if (t) t.classList.add("focused"); return true; }
      if (k === 40 || k === 27) { setGearFocus(false); return false; }   // let the page move on from «اختر مودك»
      return true;
    }
    var trig = document.getElementById("system-switch"), menu = document.getElementById("vue-mode-menu");
    if (trig && trig.classList.contains("focused") && !(menu && menu.classList.contains("open"))) {
      if (k === 37) { setGearFocus(true); return true; }
    }
    return false;
  }

  function wrapRemote() {
    var orig = window.VUE_REMOTE_KEY; if (typeof orig !== "function" || orig._vueSet) return;
    var w = function (type, code, repeat) { lastAct = Date.now(); if (type !== "keyup" && key(+code)) return "settings"; return orig.apply(this, arguments); };
    w._vueSet = true; window.VUE_REMOTE_KEY = w;
  }
  // keyboard / browser keys (car units with a keyboard, testing)
  // window + capture: on webOS this file loads first in <head>, so the open panel gets the remote before the page
  window.addEventListener("keydown", function (e) { var k = e.keyCode || e.which; if (key(k)) { e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); } }, true);

  function init() {
    if (document.documentElement.className.indexOf("vue-kids-mode") >= 0) return;   // not inside VUE Kids
    document.body.appendChild(gear); document.body.appendChild(panel);
    gear.onclick = openPanel; panel.onclick = function (e) { if (e.target === panel) close(); };
    place(); setInterval(place, 2000); window.addEventListener("resize", place);
    applyLight();
    hook(); wrapRemote(); setTimeout(function () { hook(); wrapRemote(); place(); }, 1500);
    // VUE Car: press and hold the clock for 1 s to open Settings (a way in even if «اختر مودك» is hidden on a head unit)
    if (window.VUE_CAR) {
      var holdT = 0;
      var startHold = function (e) { var c = e.target && e.target.closest && e.target.closest("#home-clock,#head-date"); if (!c) return; clearTimeout(holdT); holdT = setTimeout(openPanel, 900); };
      var endHold = function () { clearTimeout(holdT); };
      ["touchstart", "mousedown", "pointerdown"].forEach(function (ev) { document.addEventListener(ev, startHold, true); });
      ["touchend", "touchcancel", "mouseup", "pointerup", "pointercancel"].forEach(function (ev) { document.addEventListener(ev, endHold, true); });
    }
    document.addEventListener("visibilitychange", function () { if (!document.hidden) refresh(); });
    window.addEventListener("focus", refresh);
  }
  window.VUE_SETTINGS = { open: openPanel, close: close, overlayResult: overlayResult, homeResult: homeResult, homeStage: homeStage, restoreResult: restoreResult, refresh: function (ok) {
    var h = homeState();
    if (h.def) note("تم ✓ VUE صار الواجهة الرئيسية الثابتة للجهاز.");
    else if (ok === false) note("ما تمت الموافقة. اضغط الزر مرة ثانية ووافق، أو اختر VUE من إعدادات الجهاز ← التطبيقات ← التطبيقات الافتراضية ← الشاشة الرئيسية.");
    refresh(); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
