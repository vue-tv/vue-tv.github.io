/* VUE Car: larger touch layout; the screen saver follows the ⚙ switch and is fitted to the car screen. */
(function () {
  document.documentElement.classList.add("vue-car", /sport[^/]*\.html/i.test(location.href) ? "vue-car-sport" : "vue-car-home");
  function off() {
    if (!document.querySelector(".vue-car-tag") && document.body) { var t = document.createElement("div"); t.className = "vue-car-tag"; t.textContent = "VUE · نسخة شاشات السيارات"; document.body.appendChild(t); }
  }
  // Car screens come in many shapes (1024x600, 1280x720, wide 1920x720...): platform-android.js already
  // fits the whole 1920x1080 canvas inside the screen; an extra scale here used to push it past the edges.
  // Sport: one card in the middle, in this order: the team's next match first (8 s) → league 1, where its 4
  // matches flip one after another to their official broadcaster → league 2 the same → back to the match.
  // VUE Car drives these flips itself (car-back), in order, instead of the page's random 4-second flips.
  function sportRotate() {
    if (!/sport[^/]*\.html/i.test(location.href) || !document.getElementById("home-match")) return;
    var root = document.documentElement;
    function busy() { return !!document.querySelector("#league-picker.open,#team-picker.open,.open[id$='-picker']") || window.idleSaverActive || document.hidden; }
    function wait(ms, next) { setTimeout(function step() { if (busy()) { setTimeout(step, 1000); return; } next(); }, ms); }
    function face(f, next) {
      root.classList.add("car-flip");
      setTimeout(function () {
        root.classList.remove("car-face-match", "car-face-l0", "car-face-l1"); root.classList.add("car-face-" + f);
        if (f !== "match" && typeof window.setLeagueCarousel === "function") { try { clearInterval(window.leagueCarouselTimer); window.setLeagueCarousel(f === "l0" ? 0 : 1); } catch (e) {} }
        root.classList.remove("car-flip"); next();
      }, 300);
    }
    function flipCards(i, next) {   // league i: its 4 matches flip to their broadcaster one by one
      var games = document.querySelectorAll("#highlights-games-" + i + " .highlight-game"), list = [];
      for (var k = 0; k < games.length && list.length < 4; k++) if (!games[k].classList.contains("highlight-placeholder")) list.push(games[k]);
      var n = 0, flipped = 0;
      (function one() {
        if (n >= list.length) { wait(flipped ? 600 : 8000, next); return; }   // no broadcasters known: show the league 8 s
        var c = list[n++];
        if (!c.querySelector(".hg-back")) { one(); return; }
        flipped++;
        c.classList.add("car-turn");
        setTimeout(function () { c.classList.add("car-back"); c.classList.remove("car-turn"); }, 290);
        wait(3200, function () {
          c.classList.add("car-turn");
          setTimeout(function () { c.classList.remove("car-back", "car-turn"); wait(500, one); }, 290);
        });
      })();
    }
    // the team's match card also flips to its official broadcaster (league found from its Arabic name in the
    // broadcasters list that the sport page keeps; a per-match channel from "_matches" is shown when listed)
    var BMAP = { "ksa.1": { name: "ثمانية", brand: "thmanyah" }, "esp.1": { name: "beIN SPORTS", brand: "bein" }, "eng.1": { name: "beIN SPORTS", brand: "bein" },
      "ita.1": { name: "beIN SPORTS", brand: "bein" }, "fra.1": { name: "beIN SPORTS", brand: "bein" }, "uefa.champions": { name: "beIN SPORTS", brand: "bein" }, "fifa.world": { name: "beIN SPORTS", brand: "bein" },
      "afc.elite": { name: "beIN SPORTS", brand: "bein" } };   // AFC Champions League Elite: beIN SPORTS (MENA 2025-32)
    var BLOGO = { bein: "assets/broadcasters/bein.jpg", thmanyah: "assets/broadcasters/thmanyah.jpg" };
    function esc(t) { return String(t || "").replace(/[<>&"]/g, ""); }
    function teamBroadcaster() {
      var map = {}, k0; for (k0 in BMAP) map[k0] = BMAP[k0];
      try { var c = JSON.parse(localStorage.getItem("vue-broadcasters") || "null"); if (c && c.map) for (k0 in c.map) map[k0] = c.map[k0]; } catch (e) {}
      var comp = (document.getElementById("match-competition") || {}).textContent || "", key = null;
      if (typeof window.arabicLeague === "function") for (var k in map) if (k.charAt(0) !== "_" && window.arabicLeague(k) === comp.trim()) { key = k; break; }
      if (!key) return null;
      var b = map[key], ch = b.ch || "";
      var home = ((document.getElementById("match-home-name") || {}).textContent || "").trim(), away = ((document.getElementById("match-away-name") || {}).textContent || "").trim();
      (map._matches || []).forEach(function (m) {
        var names = [m.home, m.away].map(function (x) { return typeof window.arabicTeam === "function" ? window.arabicTeam(x || "") : x; });
        if (names.indexOf(home) >= 0 && names.indexOf(away) >= 0 && m.ch) ch = m.ch;
      });
      return { b: b, ch: ch };
    }
    // The official broadcaster is now a small fixed chip under the teams (set by the sport page), so the car no
    // longer flips the match card over to a broadcaster face. Keep the hook as a no-op: the match simply stays
    // shown with its chip, and teamFace() just waits.
    function teamFlip() { return false; }
    function teamFace(next) {   // 3.5 s the match, 3.2 s its broadcaster, then the match again
      wait(3500, function () {
        if (!teamFlip(true)) { wait(4500, next); return; }
        wait(3200, function () { teamFlip(false); wait(1600, next); });
      });
    }
    function loop() {
      face("match", function () { teamFace(function () {
        face("l0", function () { wait(1500, function () { flipCards(0, function () {
          face("l1", function () { wait(1500, function () { flipCards(1, loop); }); });
        }); }); });
      }); });
    }
    root.classList.add("car-face-match");   // the team's match is the first thing shown
    loop();
  }
  window.addEventListener("load", function () { setTimeout(sportRotate, 800); });
  // Screen saver in the car: the car prayer instead of the home one, and the whole block always fits the
  // screen (some head units are shorter than the 1080 canvas, which cut the clock off at the top)
  var CAR_DUA = "( سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ )";
  function saverFit() {
    var sv = document.getElementById("idle-saver"), st = sv && sv.querySelector(".idle-saver-stack");
    var dua = sv && sv.querySelector(".idle-saver-dua");
    if (dua && dua.textContent !== CAR_DUA) dua.textContent = CAR_DUA;
    // the travel prayer on ONE line: no wrapping, scaled down to the width of the block when needed
    if (dua && dua.offsetWidth) {
      dua.style.setProperty("white-space", "nowrap", "important");
      dua.style.setProperty("transform", "none", "important");
      var dk = Math.min(1, (dua.clientWidth - 4) / (dua.scrollWidth || 1));
      dua.style.setProperty("transform-origin", "100% 50%", "important");
      dua.style.setProperty("transform", dk < 0.995 ? "scale(" + dk.toFixed(3) + ")" : "none", "important");
    }
    if (!st || !sv.classList.contains("open")) return;
    // the page sets top with !important, so ours must be important too
    function put(t, tr) { st.style.setProperty("top", t, "important"); st.style.setProperty("transform", tr, "important"); }
    put("47%", "translate(-50%,-50%)");
    var r = st.getBoundingClientRect(), vh = window.innerHeight; if (!r.height || !vh) return;
    var hint = sv.querySelector(".idle-saver-hint"), bottom = hint ? hint.getBoundingClientRect().top - 6 : vh - 40;
    // many head units draw their own status bar over the top of the app: keep the top 9% clear
    var safe = Math.max(14, Math.round(vh * 0.09));
    var room = Math.min(vh, bottom) - safe;
    var k = Math.min(1, room / r.height);
    var tr = k < 1 ? "translate(-50%,-50%) scale(" + k.toFixed(3) + ")" : "translate(-50%,-50%)";
    put("47%", tr);
    r = st.getBoundingClientRect();
    var page = (r.height / st.offsetHeight) / k || 1;   // the page's own scale (canvas fitted to the screen)
    if (r.top < safe) put("calc(47% + " + Math.ceil((safe - r.top) / page) + "px)", tr);
  }
  setInterval(saverFit, 700);
  // Home: a long verse stays on one line and is scaled down to fit its box (it used to spill over the prayer
  // times). A transform, not font-size: quote-typography.js resets font-size whenever the verse resizes.
  function fitQuote() {
    var q = document.getElementById("daily-quote"); if (!q || !q.offsetHeight) return;
    q.style.setProperty("transform", "none", "important");
    var k = Math.min(1, (q.clientWidth - 4) / (q.scrollWidth || 1));
    q.style.setProperty("transform", k < 0.995 ? "scale(" + k.toFixed(3) + ")" : "none", "important");
  }
  setInterval(fitQuote, 800);
  // «اختر مودك» and the ⚙ next to it sit near the right edge of the real screen (within the driver's reach),
  // not at the edge of the 1920x1080 page, which on wide head units is centred with empty space on the sides
  function placePicker() {
    var p = document.getElementById("vue-mode-picker"); if (!p || !p.offsetWidth) return;
    p.style.removeProperty("right"); p.style.removeProperty("top");
    var pr = p.getBoundingClientRect(), cs = getComputedStyle(p), baseR = parseFloat(cs.right) || 0, baseT = parseFloat(cs.top) || 0;
    // the real visible screen (some head units report a wider page than what is shown)
    var vw = Math.min(window.innerWidth || 9999, document.documentElement.clientWidth || 9999), vh = window.innerHeight || 0;
    // never further right than the page's own right edge (seen on screen: «VUE · نسخة شاشات السيارات» sits there);
    // some head units report a wider window than the part that is really shown
    var br0 = document.body.getBoundingClientRect(); if (br0.right > 0) vw = Math.min(vw, br0.right);
    if (!vw || !vh || !pr.width) return;
    // how far one unit of right/top moves it on screen (page scale x the picker's own zoom)
    p.style.setProperty("right", (baseR - 100) + "px", "important");
    var per = (p.getBoundingClientRect().right - pr.right) / 100;
    if (!(per > 0.05 && per < 5)) { p.style.removeProperty("right"); return; }   // unreadable layout: keep the page default
    var right = baseR - ((vw - 34) - pr.right) / per;           // 34 screen px from the right edge of the screen
    p.style.setProperty("right", Math.round(right) + "px", "important");
    // below the head unit's own status bar (top 9% of the screen kept clear)
    var safe = Math.round(vh * 0.09) + 6;
    if (pr.top < safe) p.style.setProperty("top", Math.round(baseT + (safe - pr.top) / per) + "px", "important");
    var r = p.getBoundingClientRect();
    if (r.left < 0 || r.right > vw + 2 || r.bottom > vh) { p.style.removeProperty("right"); p.style.removeProperty("top"); }   // never off screen
  }
  // «اختر مودك» + ⚙ live in their own layer pinned on the screen (outside the page), on top of everything, so
  // nothing drawn later can cover them; re-pinned every 2 s. (The old placePicker measured the screen and, on
  // head units that report a wider screen than they show, pushed them out of view after 1.5 s; no longer used.)
  function pinPicker() {
    var p = document.getElementById("vue-mode-picker"); if (!p) return;
    if (p.parentNode !== document.documentElement) document.documentElement.appendChild(p);
    var b = document.body.getBoundingClientRect(), s = b.width ? b.width / 1920 : 1, vh = window.innerHeight;
    var vw = Math.min(window.innerWidth || 9999, document.documentElement.clientWidth || 9999);
    var right = Math.max(0, vw - Math.min(b.right, vw)) + 40 * s;     // near the page's right edge, never past the screen
    var top = Math.max(Math.round(vh * 0.09) + 6, b.top + 30 * s);   // below a head unit's status bar
    var set = function (k, v) { p.style.setProperty(k, v, "important"); };
    var z = +(1.35 * s).toFixed(3);                                   // zoom also scales top/right: give them in zoomed units
    set("position", "fixed"); set("left", "auto"); set("right", Math.round(right / z) + "px"); set("top", Math.round(top / z) + "px");
    set("z-index", "2147483640"); set("transform", "none"); set("zoom", String(z)); set("direction", "rtl");
    set("visibility", "visible"); set("opacity", "1"); set("margin", "0");
    set("font-family", "'Thmanyah Sans',sans-serif"); set("color", "#fff");   // outside the page it no longer inherits these
  }
  setInterval(pinPicker, 2000);
  document.addEventListener("DOMContentLoaded", function () { setTimeout(pinPicker, 300); });
  // Screen saver without internet: the Quran saved in VUE Car (Sheikh Maher Al-Muaiqly) plays instead of the
  // radio stream - As-Sajdah, Ya-Sin, Ad-Dukhan, Qaf, Ar-Rahman, Al-Waqi'ah, Al-Mulk, An-Naba, Al-Ikhlas,
  // Al-Falaq, An-Nas - and each time it goes on from where it stopped last time (light bitrate; the very long
  // surahs stream online). As soon as the live stream plays again (internet back), the saved recitation stops.
  var OQ = ["032", "036", "044", "050", "055", "056", "067", "078", "112", "113", "114"], oq = null, oqOn = false, saverSince = 0, streamT = -1, streamMoved = 0, oqErr = 0;
  function oqGet() { try { var v = JSON.parse(localStorage.getItem("vue-car-quran") || "{}"); return { i: +v.i || 0, t: +v.t || 0 }; } catch (e) { return { i: 0, t: 0 }; } }
  function oqSave() { if (oq && oqOn) try { localStorage.setItem("vue-car-quran", JSON.stringify({ i: oq._i, t: Math.floor(oq.currentTime || 0) })); } catch (e) {} }
  function oqLoad(i, t) {
    oq._i = ((i % OQ.length) + OQ.length) % OQ.length;
    oq.src = "assets/quran/" + OQ[oq._i] + ".mp3";
    oq.onloadedmetadata = function () { oqErr = 0; if (t > 0 && t < (oq.duration || 0) - 3) try { oq.currentTime = t; } catch (e) {} };
    oq.onended = function () { oqErr = 0; oqLoad(oq._i + 1, 0); };
    // a missing/corrupt surah must never stop the recitation: skip to the next one (with a guard against a tight loop if all fail)
    oq.onerror = function () { if (!oqOn) return; if (++oqErr > OQ.length) { oqErr = 0; return; } setTimeout(function () { if (oqOn) oqLoad(oq._i + 1, 0); }, 500); };
    var p = oq.play(); if (p && p.catch) p.catch(function () {});
  }
  var oqT = -1, oqMoved = 0;
  function oqPlay() { if (oqOn) return; oqOn = true; oqMoved = Date.now(); if (!oq) { oq = new Audio(); oq.preload = "auto"; } var s = oqGet(); oqLoad(s.i, s.t); }
  function oqStop() { if (!oqOn) return; oqSave(); oqOn = false; oqMoved = 0; try { oq.pause(); } catch (e) {} }
  // watchdog: if the saved recitation is meant to play but its position has not advanced for 8s
  // (a decode hang or a blocked play that fires neither "error" nor "ended"), jump to the next surah so it never stays silent.
  function oqWatch() {
    if (!oqOn || !oq) return;
    var ct = +oq.currentTime || 0;
    if (!oq.paused && ct !== oqT) oqMoved = Date.now();
    oqT = ct;
    if (oqMoved && Date.now() - oqMoved > 8000) { oqMoved = Date.now(); oqErr = 0; oqLoad(oq._i + 1, 0); }
  }
  setInterval(function () {
    var sv = document.getElementById("idle-saver"), open = !!(sv && sv.classList.contains("open"));
    var want = open && localStorage.getItem("vue-saver-quran") !== "0";
    if (!want) { saverSince = 0; oqStop(); return; }
    if (!saverSince) saverSince = Date.now();
    var v = document.getElementById("saver-video-guard"), t = v ? +v.currentTime || 0 : 0;
    if (v && !v.paused && t !== streamT) streamMoved = Date.now(); streamT = t;
    var streaming = Date.now() - streamMoved < 4000;          // the live stream is really playing
    if (streaming) { if (oqOn && v) try { v.muted = false; } catch (e) {} oqStop(); return; }
    if (!navigator.onLine || Date.now() - saverSince > 10000) oqPlay();   // no internet, or the stream did not start
    if (oqOn && v && !v.paused && !streaming) try { v.muted = true; } catch (e) {}
    oqWatch();   // make sure the saved recitation never stalls silently
  }, 1000);
  setInterval(oqSave, 5000); window.addEventListener("resize", pinPicker);
  document.addEventListener("DOMContentLoaded", saverFit);
  document.addEventListener("DOMContentLoaded", function () { off(); });
  window.addEventListener("load", function () { off(); setTimeout(function () { off(); }, 1500); });

  // ---- Car screen-saver dashboard ---------------------------------------------------------------
  // A light side column drawn in the screen saver: weather, the next prayer countdown, the favourite
  // team's next match + last result, and "how long until" counters (salary, Ramadan, Eid al-Fitr).
  // It reads the data the page already keeps (W, T, MATCH, CITY, favoriteTeam) — no extra work on the
  // main screens — and the last result is fetched once from the team's ESPN schedule and cached.
  function dsh() {
    function ad(s) { return String(s == null ? "" : s).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".charAt(+d); }); }
    function esc(t) { return String(t == null ? "" : t).replace(/[<>&"]/g, ""); }
    var PNAME = { Fajr: "الفجر", Dhuhr: "الظهر", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" };
    function hm12(hhmm) { var p = String(hhmm).split(":"), h = +p[0] || 0, m = +p[1] || 0, am = h < 12, x = h % 12 || 12; return ad(x + ":" + (m < 10 ? "0" : "") + m) + " " + (am ? "ص" : "م"); }
    function nextPrayer() {
      var T = window.T; if (!T || !T.Fajr) return null;
      var now = new Date(), cur = now.getHours() * 60 + now.getMinutes(), ks = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"], nx = null, i, v;
      for (i = 0; i < ks.length; i++) { v = String(T[ks[i]]).split(":"); v = +v[0] * 60 + +v[1]; if (v > cur) { nx = [ks[i], v]; break; } }
      if (!nx) { v = String(T.Fajr).split(":"); nx = ["Fajr", +v[0] * 60 + +v[1] + 1440]; }
      var left = nx[1] - cur, hh = Math.floor(left / 60), mm = left % 60;
      return { name: PNAME[nx[0]] || nx[0], at: hm12(T[nx[0]]), left: hh ? ad(hh) + ":" + (mm < 10 ? "0" : "") + ad(mm) : ad(mm) + " د" };
    }
    function weather() {
      var W = window.W; if (!W || !W.current) return null;
      var c = +W.current.weather_code, t = Math.round(W.current.temperature_2m);
      var ic = c <= 1 ? "☀️" : c <= 3 ? "⛅" : c < 50 ? "🌫️" : c < 70 ? "🌧️" : c < 80 ? "❄️" : "⛈️";
      var dmax = W.daily && W.daily.temperature_2m_max, dmin = W.daily && W.daily.temperature_2m_min;
      return { t: t, text: (typeof window.wc === "function") ? window.wc(c) : "", ic: ic,
        hi: dmax ? Math.round(dmax[0]) : null, lo: dmin ? Math.round(dmin[0]) : null, city: window.CITY || "" };
    }
    function bmap() { var m = { "ksa.1": { name: "ثمانية", brand: "thmanyah", ch: "1" }, "esp.1": { name: "beIN SPORTS", brand: "bein" }, "eng.1": { name: "beIN SPORTS", brand: "bein" }, "ita.1": { name: "beIN SPORTS", brand: "bein" }, "fra.1": { name: "beIN SPORTS", brand: "bein" }, "uefa.champions": { name: "beIN SPORTS", brand: "bein" }, "fifa.world": { name: "beIN SPORTS", brand: "bein" }, "afc.elite": { name: "beIN SPORTS", brand: "bein" } }; try { var c = JSON.parse(localStorage.getItem("vue-broadcasters") || "null"); if (c && c.map) m = c.map; } catch (e) {} return m; }
    var BLOGO = { bein: "assets/broadcasters/bein.jpg", thmanyah: "assets/broadcasters/thmanyah.jpg" };
    function chip(leagueId) {
      var b = bmap()[leagueId]; if (!b) return "";
      var ch = b.ch || "", br = b.brand || "x";
      var logo = BLOGO[b.brand] ? '<img src="' + BLOGO[b.brand] + '" alt="">' : '<span class="cl-nm">' + esc(b.name) + '</span>';
      return '<span class="cl-chip">' + logo + (ch ? '<b class="cl-cn cl-cn-' + esc(br) + '">' + esc(ch) + '</b>' : "") + '</span>';
    }
    function nextMatch() {
      var M = window.MATCH; if (!M || !M.date) return null;
      var at = window.arabicTeam || function (x) { return x; }, aL = window.arabicLeague || function (x) { return x; };
      var d = new Date(M.date); if (isNaN(d.getTime())) return null;
      var day = new Intl.DateTimeFormat("ar", { weekday: "short", day: "numeric", month: "long", calendar: "gregory", numberingSystem: "arab" }).format(d);
      var tm = hm12(d.getHours() + ":" + (d.getMinutes() < 10 ? "0" : "") + d.getMinutes());
      return { fav: at((window.favoriteTeam && window.favoriteTeam.teamName) || ""), opp: at(M.opponent || M.away || ""),
        when: day + " · " + tm, leagueId: M.league || (window.favoriteTeam && window.favoriteTeam.league) || "" };
    }
    function hp(date) { var o = {}; new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric" }).formatToParts(date).forEach(function (p) { if (p.type === "day" || p.type === "month" || p.type === "year") o[p.type] = +p.value; }); return o; }
    function toHijri(mon, day) { var base = new Date(); base.setHours(12, 0, 0, 0); for (var i = 0; i < 460; i++) { var h = hp(new Date(base.getTime() + i * 86400000)); if (h.month === mon && h.day === day) return i; } return null; }
    function toSalary() { var day = +(localStorage.getItem("vue-car-salary-day") || 27) || 27; var n = new Date(); n.setHours(0, 0, 0, 0); var t = new Date(n.getFullYear(), n.getMonth(), day); if (t < n) t = new Date(n.getFullYear(), n.getMonth() + 1, day); return Math.round((t - n) / 86400000); }
    function lastKey() { return "vue-car-last-" + ((window.favoriteTeam && window.favoriteTeam.teamId) || "x"); }
    function cachedLast() { try { return JSON.parse(localStorage.getItem(lastKey()) || "null"); } catch (e) { return null; } }

    var sv = document.getElementById("idle-saver"); if (!sv) return;
    var el = document.getElementById("car-dash");
    if (!sv.classList.contains("open")) { if (el) el.style.display = "none"; return; }
    if (!el) { el = document.createElement("div"); el.id = "car-dash"; el.className = "car-dash"; sv.appendChild(el); }
    el.style.display = "";
    var st = sv.querySelector(".idle-saver-stack"); if (st) st.style.setProperty("left", "61%", "important");
    var h = "", w = weather();
    if (w) h += '<div class="cd-card"><div class="cd-w"><div class="cd-w-ic">' + w.ic + '</div><div class="cd-w-t">' + ad(w.t) + '°</div><div class="cd-w-r"><div class="cd-w-c">' + esc(w.text) + '</div>' + (w.hi != null ? '<div class="cd-w-m">' + ad(w.hi) + '° / ' + ad(w.lo) + '°</div>' : '') + '<div class="cd-w-city">' + esc(w.city) + '</div></div></div></div>';
    var p = nextPrayer();
    if (p) h += '<div class="cd-card"><div class="cd-h">الصلاة القادمة</div><div class="cd-np"><div><div class="cd-np-n">' + esc(p.name) + '</div><div class="cd-np-s">' + p.at + (w && w.city ? ' · ' + esc(w.city) : '') + '</div></div><div class="cd-np-cd">بعد ' + p.left + '</div></div></div>';
    var nm = nextMatch(), last = cachedLast();
    if (nm) {
      h += '<div class="cd-card"><div class="cd-h">فريقك · ' + esc(nm.fav) + '</div>';
      h += '<div class="cd-row"><span class="cd-lab">القادمة</span><span class="cd-m">' + esc(nm.opp) + ' <i>×</i> ' + esc(nm.fav) + '</span></div>';
      h += '<div class="cd-row cd-sub"><span class="cd-when">' + esc(nm.when) + '</span>' + chip(nm.leagueId) + '</div>';
      if (last && last.hs !== "" && last.hs != null) h += '<div class="cd-row"><span class="cd-lab">الأخيرة</span><span class="cd-m">' + esc(last.a) + ' <b class="cd-score">' + ad(last.as) + ' - ' + ad(last.hs) + '</b> ' + esc(last.h) + '</span></div>';
      h += '</div>';
    }
    var sal = toSalary(), ram = toHijri(9, 1), fitr = toHijri(10, 1);
    h += '<div class="cd-card"><div class="cd-h">كم باقي</div><div class="cd-cd"><span>الراتب</span><b>' + ad(sal) + ' <small>يوم</small></b></div>' + (ram != null ? '<div class="cd-cd"><span>رمضان</span><b>' + ad(ram) + ' <small>يوم</small></b></div>' : '') + (fitr != null ? '<div class="cd-cd"><span>عيد الفطر</span><b>' + ad(fitr) + ' <small>يوم</small></b></div>' : '') + '</div>';
    el.innerHTML = h;
  }
  function fetchLast() {
    var t = window.favoriteTeam; if (!t || !t.teamId || !t.league) return;
    var url = "https://site.api.espn.com/apis/site/v2/sports/soccer/" + encodeURIComponent(t.league) + "/teams/" + encodeURIComponent(t.teamId) + "/schedule";
    fetch(url).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var evs = (j && j.events) || [], best = null;
      evs.forEach(function (e) { var c = e.competitions && e.competitions[0]; if (!c) return; var ty = c.status && c.status.type, st = ty && (ty.state || ""), d = new Date(e.date).getTime(); if ((st === "post" || (ty && ty.completed)) && d < Date.now()) { if (!best || d > best.d) best = { c: c, d: d }; } });
      if (!best) return;
      var cs = best.c.competitors || [], H = cs.filter(function (x) { return x.homeAway === "home"; })[0] || cs[0], A = cs.filter(function (x) { return x.homeAway === "away"; })[0] || cs[1];
      if (!H || !A) return;
      function sc(x) { return x && x.score != null ? (x.score.value != null ? x.score.value : (x.score.displayValue != null ? x.score.displayValue : x.score)) : ""; }
      var at = window.arabicTeam || function (x) { return x; };
      var out = { h: at((H.team && (H.team.displayName || H.team.shortDisplayName)) || ""), a: at((A.team && (A.team.displayName || A.team.shortDisplayName)) || ""), hs: sc(H), as: sc(A) };
      try { localStorage.setItem("vue-car-last-" + t.teamId, JSON.stringify(out)); } catch (e) {}
    }).catch(function () {});
  }
  var dshFetched = 0;
  setInterval(function () {
    var sv = document.getElementById("idle-saver");
    if (sv && sv.classList.contains("open")) { try { dsh(); } catch (e) {} if (Date.now() - dshFetched > 6 * 3600 * 1000) { dshFetched = Date.now(); fetchLast(); } }
    else { var el = document.getElementById("car-dash"); if (el) el.style.display = "none"; }
  }, 1500);
  window.addEventListener("load", function () { setTimeout(fetchLast, 6000); });
})();
