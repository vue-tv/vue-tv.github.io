/* VUE · Arab and Islamic domestic leagues that ESPN does not carry, served from TheSportsDB (free tier).
   The sports code keeps asking ESPN; for league ids "tsdb.<id>" this file answers those requests itself,
   in ESPN's shape (scoreboard, scoreboard?dates, teams, team schedule, news), so nothing else had to change.
   Light on the network: a league is a few matchdays fetched once and kept (memory 20 min, storage 3 h). */
(function () {
  "use strict";
  if (window.VUE_LEAGUES) return;
  var API = "https://www.thesportsdb.com/api/v1/json/123/";
  var RX = /site\.api\.espn\.com\/apis\/site\/v2\/sports\/soccer\/tsdb\.(\d+)\/([^?]*)(\?(.*))?$/;
  var AR = {
    "Al Ahly": "الأهلي", "Zamalek": "الزمالك", "Pyramids": "بيراميدز", "Al Masry": "المصري", "Ismaily": "الإسماعيلي", "Smouha": "سموحة",
    "Al Ittihad Alexandria": "الاتحاد السكندري", "ENPPI": "إنبي", "Ceramica Cleopatra": "سيراميكا كليوباترا", "Modern Sport": "مودرن سبورت",
    "National Bank of Egypt": "البنك الأهلي", "Wadi Degla": "وادي دجلة", "ZED": "زد", "El Gouna": "الجونة", "Ghazl El Mahalla": "غزل المحلة",
    "Al Mokawloon": "المقاولون العرب", "Talaea El Gaish": "طلائع الجيش", "Pharco": "فاركو", "Haras El Hodood": "حرس الحدود", "Petrojet": "بتروجت", "Asyut Petroleum": "بترول أسيوط", "Kahrabaa Ismailia": "كهرباء الإسماعيلية", "Al Masry SC": "المصري", "El Mokawloon": "المقاولون العرب",
    "Al Ain": "العين", "Shabab Al Ahli": "شباب الأهلي", "Al Wahda": "الوحدة", "Al Jazira": "الجزيرة", "Sharjah": "الشارقة", "Al Sharjah": "الشارقة",
    "Al Wasl": "الوصل", "Al Nasr": "النصر", "Ajman": "عجمان", "Baniyas": "بني ياس", "Kalba": "كلباء", "Khor Fakkan": "خورفكان", "Al Bataeh": "البطائح",
    "Al Sadd": "السد", "Al Duhail": "الدحيل", "Al Rayyan": "الريان", "Al Gharafa": "الغرافة", "Al Arabi": "العربي", "Qatar SC": "قطر", "Al Wakrah": "الوكرة",
    "Umm Salal": "أم صلال", "Al Ahli Doha": "الأهلي", "Al Shamal": "الشمال", "Al Khor": "الخور", "Al Sailiya": "السيلية", "Al Shahania": "الشحانية",
    "Wydad Casablanca": "الوداد", "Raja Casablanca": "الرجاء", "AS FAR": "الجيش الملكي", "RS Berkane": "نهضة بركان", "FUS Rabat": "الفتح الرباطي",
    "Esperance de Tunis": "الترجي", "Club Africain": "الإفريقي", "Etoile du Sahel": "النجم الساحلي", "CS Sfaxien": "الصفاقسي", "US Monastir": "الاتحاد المنستيري",
    "MC Alger": "مولودية الجزائر", "JS Kabylie": "شبيبة القبائل", "CR Belouizdad": "شباب بلوزداد", "USM Alger": "اتحاد العاصمة", "ES Setif": "وفاق سطيف",
    "Al Kuwait": "الكويت", "Kuwait SC": "الكويت", "Al Qadsia": "القادسية", "Qadsia": "القادسية", "Al Salmiya": "السالمية", "Kazma": "كاظمة",
    "Al Zawraa": "الزوراء", "Al Shorta": "الشرطة", "Al Quwa Al Jawiya": "القوة الجوية", "Al Talaba": "الطلبة", "Erbil": "أربيل",
    "Al Faisaly": "الفيصلي", "Al Wehdat": "الوحدات", "Al Hussein": "الحسين", "Al Ramtha": "الرمثا",
    "Al Muharraq": "المحرق", "Al Riffa": "الرفاع", "Al Khaldiya": "الخالدية", "Al Seeb": "السيب", "Dhofar": "ظفار", "Al Nahda": "النهضة",
    "Al Ansar": "الأنصار", "Al Nejmeh": "النجمة", "Al Ahed": "العهد", "Al Ittihad Tripoli": "الاتحاد", "Al Ahly Tripoli": "أهلي طرابلس", "Al Ahly Benghazi": "أهلي بنغازي",
    "Al Hilal Omdurman": "الهلال", "Al Merrikh": "المريخ", "Al Wahda Damascus": "الوحدة", "Al Karamah": "الكرامة", "Tishreen": "تشرين", "Al Jaish": "الجيش",
    "Persepolis": "بيرسبوليس", "Esteghlal": "استقلال", "Sepahan": "سباهان", "Tractor": "تراكتور", "Foolad": "فولاد",
    "Pakhtakor": "باختاكور", "Nasaf": "ناساف", "Navbahor": "نافباهور"
  };
  var en = function () { try { return window.VUE_LANG && VUE_LANG.get() === "en"; } catch (e) { return false; } };
  var mem = {}, live = {};
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem("vl-" + k) || "null"); localStorage.setItem("vl-" + k, JSON.stringify(v)); } catch (e) { return null; } }
  function get(path) {
    return new Promise(function (ok) {
      try {
        var x = new XMLHttpRequest(); x.open("GET", API + path, true); x.timeout = 15000;
        x.onload = function () { try { ok(JSON.parse(x.responseText) || {}); } catch (e) { ok({}); } };
        x.onerror = x.ontimeout = function () { ok({}); }; x.send();
      } catch (e) { ok({}); }
    });
  }
  function name(n, alt) {
    if (en() || !n) return n || "";
    if (AR[n]) return AR[n];
    var a = String(alt || "").split(",").map(function (s) { return s.trim(); }).filter(function (s) { return /[؀-ۿ]/.test(s); })[0];
    return a ? a.replace(/^نادي\s+/, "").replace(/\s+(الرياضي|للرياضة البدنية)$/, "").replace(/‎/g, "") : n;
  }
  function badge(u) { return u ? (/\/(tiny|small|medium)$/.test(u) ? u : u + "/small") : ""; }
  function state(s) {
    s = String(s || "NS").toUpperCase();
    if (s === "NS" || s === "TBD" || s === "") return "pre";
    if (/^(FT|AET|PEN|AWD|WO|CANC|ABD)$/.test(s) || s.indexOf("FINISH") >= 0) return "post";
    if (/^(PST|POST|SUSP)$/.test(s)) return "pre";
    return "in";
  }
  function event(e, lid) {
    var st = state(e.strStatus), ts = e.strTimestamp ? e.strTimestamp.replace(/\+00:00$/, "") + (/[zZ+]/.test(e.strTimestamp.slice(10)) ? "" : "Z") : (e.dateEvent + "T" + (e.strTime || "00:00:00") + "Z");
    var detail = st === "post" ? "FT" : st === "in" ? (e.strProgress ? e.strProgress + "'" : e.strStatus) : (/PST|POST/i.test(e.strStatus || "") ? "Postponed" : "");
    var status = { type: { state: st, completed: st === "post", description: detail, detail: detail, shortDetail: detail } };
    function side(h) {
      var p = h ? "Home" : "Away", sc = e["int" + p + "Score"], other = e["int" + (h ? "Away" : "Home") + "Score"];
      var nm = name(e["str" + p + "Team"]);
      return { id: String(e["id" + p + "Team"]), homeAway: h ? "home" : "away", score: sc == null ? "" : String(sc), winner: st === "post" && sc != null && +sc > +other,
        team: { id: String(e["id" + p + "Team"]), displayName: nm, name: nm, shortDisplayName: nm, abbreviation: nm, logo: badge(e["str" + p + "TeamBadge"]), logos: [{ href: badge(e["str" + p + "TeamBadge"]) }] } };
    }
    return { id: "tsdb" + e.idEvent, uid: "tsdb" + e.idEvent, date: ts, name: e.strEvent, shortName: e.strEvent, status: status, vueLeague: "tsdb." + lid,
      competitions: [{ id: "tsdb" + e.idEvent, date: ts, status: status, venue: { fullName: e.strVenue || "" }, competitors: [side(true), side(false)] }] };
  }
  // a league = the season's current matchday plus its neighbours (≈ 5 weeks of fixtures)
  function league(lid) {
    var now = Date.now(), m = mem[lid];
    if (m && now - m.t < 20 * 60000) return Promise.resolve(m);
    if (live[lid]) return live[lid];
    var saved = store("L" + lid);
    if (saved && now - saved.t < 3 * 3600000) { mem[lid] = saved; return Promise.resolve(saved); }
    live[lid] = get("eventsnextleague.php?id=" + lid).then(function (j) {
      var nx = (j.events || [])[0];
      return nx ? nx : get("eventspastleague.php?id=" + lid).then(function (p) { return (p.events || [])[0]; });
    }).then(function (ref) {
      if (!ref) return { t: now, ev: [] };
      var r = +ref.intRound || 0, season = ref.strSeason, rounds = r ? [r - 1, r, r + 1, r + 2] : [];
      return Promise.all(rounds.filter(function (x) { return x > 0; }).map(function (x) { return get("eventsround.php?id=" + lid + "&r=" + x + "&s=" + encodeURIComponent(season)); }))
        .then(function (all) {
          var seen = {}, ev = [];
          [[ref]].concat(all.map(function (a) { return a.events || []; })).forEach(function (list) { list.forEach(function (e) { if (e && e.idEvent && !seen[e.idEvent]) { seen[e.idEvent] = 1; ev.push(e); } }); });
          ev.sort(function (a, b) { return String(a.strTimestamp || a.dateEvent).localeCompare(String(b.strTimestamp || b.dateEvent)); });
          return { t: now, ev: ev, season: season };
        });
    }).then(function (d) { mem[lid] = d; if (d.ev.length) store("L" + lid, d); live[lid] = null; return d; }, function () { live[lid] = null; return { t: now, ev: [] }; });
    return live[lid];
  }
  function stamp(e) { var d = new Date(event(e, 0).date); return d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2); }
  function answer(lid, rest, q) {
    var qs = {}; String(q || "").split("&").forEach(function (p) { var kv = p.split("="); if (kv[0]) qs[kv[0]] = decodeURIComponent(kv[1] || ""); });
    if (rest === "news") return Promise.resolve({ articles: [] });
    var tm = /^teams\/(\d+)\/schedule/.exec(rest);
    if (tm && +tm[1] < 100000) return Promise.resolve({ events: [] });            // an ESPN team id: not ours
    if (tm && !mem[lid] && !store("L" + lid)) return Promise.resolve({ events: [] }); // never opened this league: skip, keeps requests low
    return league(lid).then(function (d) {
      var ev = d.ev;
      if (rest === "scoreboard" || rest === "scoreboard/") {
        if (qs.dates) ev = ev.filter(function (e) { return stamp(e) === qs.dates; });
        else {
          var soon = ev.filter(function (e) { return state(e.strStatus) !== "post"; });
          var r = soon.length ? soon[0].intRound : (ev[ev.length - 1] || {}).intRound;
          ev = ev.filter(function (e) { return e.intRound === r; });
        }
        return { leagues: [{ id: "tsdb." + lid }], events: ev.map(function (e) { return event(e, lid); }) };
      }
      if (tm) return { events: ev.filter(function (e) { return String(e.idHomeTeam) === tm[1] || String(e.idAwayTeam) === tm[1]; }).map(function (e) { return event(e, lid); }) };
      if (/^teams/.test(rest)) {
        var seen = {}, teams = [];
        ev.forEach(function (e) { [["Home"], ["Away"]].forEach(function (p) {
          var id = String(e["id" + p[0] + "Team"]); if (!id || seen[id]) return; seen[id] = 1;
          var nm = name(e["str" + p[0] + "Team"]);
          teams.push({ team: { id: id, displayName: nm, name: nm, shortDisplayName: nm, logos: [{ href: badge(e["str" + p[0] + "TeamBadge"]) }] } });
        }); });
        return { sports: [{ leagues: [{ id: "tsdb." + lid, teams: teams }] }] };
      }
      return {};
    });
  }
  window.VUE_LEAGUES = { answer: answer };

  // network hook: fetch (used first by the sports code) and XHR (its fallback)
  var of = window.fetch;
  if (of) window.fetch = function (u) {
    var m = typeof u === "string" && RX.exec(u);
    if (!m) return of.apply(this, arguments);
    return answer(m[1], m[2], m[4]).then(function (d) {
      var body = JSON.stringify(d);
      try { return new Response(body, { status: 200, headers: { "Content-Type": "application/json" } }); }
      catch (e) { return { ok: true, status: 200, json: function () { return Promise.resolve(d); }, text: function () { return Promise.resolve(body); } }; }
    });
  };
  var XO = XMLHttpRequest.prototype.open, XS = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (meth, u) { this.__vl = typeof u === "string" && RX.exec(u); return XO.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function () {
    var x = this, m = x.__vl; if (!m) return XS.apply(this, arguments);
    answer(m[1], m[2], m[4]).then(function (d) {
      var t = JSON.stringify(d);
      try { Object.defineProperty(x, "readyState", { value: 4 }); Object.defineProperty(x, "status", { value: 200 }); Object.defineProperty(x, "responseText", { value: t }); Object.defineProperty(x, "response", { value: t }); } catch (e) {}
      if (x.onreadystatechange) x.onreadystatechange(); if (x.onload) x.onload();
    });
  };
})();
