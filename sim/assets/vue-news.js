/* VUE news ticker — headlines + source for the chosen country, under the apps row
   on the general page. Data: https://vue-tv.github.io/news/<cc>.json (refreshed every
   2 hours on GitHub). Shared by LG webOS and Android TV. ES5. */
(function () {
  "use strict";
  if (window.VUE_MODE === "kids" || window.VUE_MODE === "sport") return;
  var BASE = "https://vue-tv.github.io/news/", KEY = "vue-news-country", CACHE = "vue-news-cache-";
  // Fallback list; the live list is loaded from news/countries.json (refreshed on GitHub) so new
  // Arab/Islamic countries appear without a client update. Every country with a news file is offered.
  var COUNTRIES = [["sa", "السعودية"], ["kw", "الكويت"], ["ae", "الإمارات"], ["qa", "قطر"], ["bh", "البحرين"], ["om", "عُمان"], ["eg", "مصر"], ["jo", "الأردن"],
    ["lb", "لبنان"], ["sy", "سوريا"], ["ps", "فلسطين"], ["iq", "العراق"], ["ye", "اليمن"], ["sd", "السودان"], ["ly", "ليبيا"],
    ["tn", "تونس"], ["dz", "الجزائر"], ["ma", "المغرب"], ["mr", "موريتانيا"], ["so", "الصومال"], ["dj", "جيبوتي"], ["tr", "تركيا"],
    ["ir", "إيران"], ["pk", "باكستان"], ["af", "أفغانستان"], ["bd", "بنغلاديش"], ["id", "إندونيسيا"], ["my", "ماليزيا"], ["bn", "بروناي"],
    ["mv", "المالديف"], ["az", "أذربيجان"], ["kz", "كازاخستان"], ["uz", "أوزبكستان"], ["tm", "تركمانستان"], ["kg", "قيرغيزستان"], ["tj", "طاجيكستان"],
    ["al", "ألبانيا"], ["ng", "نيجيريا"], ["ne", "النيجر"], ["ml", "مالي"], ["td", "تشاد"], ["sn", "السنغال"], ["gm", "غامبيا"], ["gn", "غينيا"], ["bf", "بوركينا فاسو"], ["sl", "سيراليون"]];
  var COLS = 4;
  (function loadCountryList() {
    try {
      var x = new XMLHttpRequest();
      x.open("GET", BASE + "countries.json?t=" + Math.floor(Date.now() / 3600000), true); x.timeout = 15000;
      x.onload = function () {
        if (x.status !== 200) return;
        try {
          var arr = JSON.parse(x.responseText);
          if (arr && arr.length) {
            var list = [];
            for (var i = 0; i < arr.length; i++) if (arr[i] && arr[i].code && arr[i].name) list.push([String(arr[i].code), String(arr[i].name)]);
            if (list.length) { COUNTRIES = list; if (picker) { closePicker(); openPicker(); } }
          }
        } catch (e) {}
      };
      x.send();
    } catch (e) {}
  })();
  var country = "sa", focused = false, picker = null, timer = null;
  try {
    country = localStorage.getItem(KEY) || "";
    if (!country) { var loc = JSON.parse(localStorage.getItem("tv-location") || localStorage.getItem("general-weather-city") || "null"); var cc = loc && (loc.cc || loc.countryCode); country = cc ? String(cc).toLowerCase() : "sa"; }
  } catch (e) { country = country || "sa"; }
  if (!nameOf(country)) country = "sa";
  function nameOf(cc) { for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i][0] === cc) return COUNTRIES[i][1]; return null; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // Styles live in assets/vue-news.css (linked in <head>, so no old layout flashes at start-up).

  var bar = document.createElement("div");
  bar.id = "vue-news"; bar.setAttribute("aria-label", "شريط الأخبار");
  bar.innerHTML = '<div class="vn-chip"><span id="vn-label">أخبار</span> <span id="vn-country"></span> ▾</div><div class="vn-view"><div class="vn-track" id="vn-track"></div></div>';
  (document.getElementById("home") || document.body).appendChild(bar);
  bar.querySelector(".vn-chip").onclick = openPicker;

  // One headline at a time, swapped every 7 s with a short fade (no continuous animation = light on TVs).
  var list = [], pos = 0, rotor = null, allItems = null, BREAK_MS = 90 * 60 * 1000;
  function freshBreaking(items) {
    var now = Date.now(), out = [];
    for (var i = 0; i < (items || []).length; i++) { var x = items[i]; if (x && x.b && x.p && now - x.p * 1000 < BREAK_MS && now - x.p * 1000 > -600000) out.push(x); }
    return out;
  }
  function show() {
    var track = document.getElementById("vn-track"); if (!list.length) return;
    if (bar.classList.contains("vn-breaking") && !freshBreaking(list).length) { render(allItems); return; } // breaking time is over
    var it = list[pos % list.length]; pos++;
    track.classList.add("vn-out");
    setTimeout(function () { track.classList.remove("vn-long");
      track.innerHTML = '<span class="vn-item">' + (it.b ? "<i>عاجل / </i>" : "") + esc(it.t) + "</span>" + (it.s ? '<span class="vn-src">' + esc(it.s === "عاجل" ? "صحيفة عاجل" : it.s) + "</span>" : "");
      var span = track.firstChild; if (span && span.scrollWidth > span.clientWidth + 2) track.classList.add("vn-long"); // too long for one line: two smaller lines
      // the box never changes size: a headline that still does not fit in two lines gets a smaller font
      var view = track.parentNode, src = track.querySelector(".vn-src");
      if (span && view && track.classList.contains("vn-long")) {
        var avail = view.clientHeight - (src ? src.offsetHeight + 4 : 0) - 2, fs = parseFloat(getComputedStyle(span).fontSize) || 26, min = 17;
        while (span.scrollHeight > Math.min(avail, span.clientHeight + 1) && fs > min) { fs--; span.style.setProperty("font-size", fs + "px", "important"); span.style.setProperty("line-height", Math.round(fs * 1.4) + "px", "important"); }
        while (track.scrollHeight > view.clientHeight + 1 && fs > min) { fs--; span.style.setProperty("font-size", fs + "px", "important"); span.style.setProperty("line-height", Math.round(fs * 1.4) + "px", "important"); }
      }
      track.classList.remove("vn-out"); }, 600);
  }
  function render(items) {
    document.getElementById("vn-country").textContent = nameOf(country);
    var track = document.getElementById("vn-track");
    clearInterval(rotor);
    if (!items || !items.length) { list = []; track.innerHTML = '<span class="vn-item">جارٍ تحميل أخبار ' + nameOf(country) + '…</span>'; return; }
    allItems = items;
    var brk = freshBreaking(items);
    bar.classList.toggle("vn-breaking", brk.length > 0);
    document.getElementById("vn-label").textContent = brk.length ? "عاجل ·" : "أخبار";
    list = brk.length ? brk : items; pos = 0; show(); rotor = setInterval(show, 7000);
  }
  function load() {
    var cc = country, cached = null;
    try { cached = JSON.parse(localStorage.getItem(CACHE + cc) || "null"); } catch (e) {}
    render(cached && cached.items);
    try {
      var x = new XMLHttpRequest(); x.open("GET", BASE + cc + ".json?t=" + Math.floor(Date.now() / 300000), true); x.timeout = 15000;
      x.onload = function () { if (x.status !== 200 || cc !== country) return; try { var d = JSON.parse(x.responseText); if (d && d.items && d.items.length) { localStorage.setItem(CACHE + cc, x.responseText); render(d.items); } } catch (e) {} };
      x.send();
    } catch (e) {}
  }
  function setFocus(on) { focused = on; bar.classList.toggle("vn-focus", on); }

  // City + weather as one small chip at the end of the prayer-times line (replaces the big weather card).
  var wx = document.createElement("button"); wx.type = "button"; wx.id = "vn-wx";
  var title = document.querySelector("#home .home-prayer-title"); if (title) title.appendChild(wx);
  var wxFocused = false;
  function paintWx() {
    var city = typeof CITY !== "undefined" ? CITY : "";
    wx.textContent = "📍 " + (city || "اختر المدينة") + " ▾";   // the place for the prayer times (no weather here)
  }
  wx.onclick = function (e) { if (e && e.stopPropagation) e.stopPropagation(); if (typeof openCityPicker === "function") openCityPicker(); };
  function setWx(on) {
    wxFocused = on; wx.classList.toggle("vn-focus", on);
    if (on) { window.activeArea = "vn-wx"; } if (typeof refreshFocus === "function") try { refreshFocus(); } catch (e) {}
  }
  function toApps() { window.activeArea = "apps"; if (typeof refreshFocus === "function") try { refreshFocus(); } catch (e) {} }
  function toModeButton() {
    var sw = document.getElementById("system-switch"), list = typeof getHomeControls === "function" ? getHomeControls() : null;
    if (list && list.length) { window.activeArea = "controls"; var i = list.indexOf ? list.indexOf(sw) : 0; window.focusIndex = i < 0 ? 0 : i; }
    else window.activeArea = "system-switch";
    if (typeof refreshFocus === "function") try { refreshFocus(); } catch (e) {}
  }
  var origRender = window.renderHomeWeather;
  if (typeof origRender === "function") window.renderHomeWeather = function () { var r = origRender.apply(this, arguments); paintWx(); return r; };
  paintWx(); setInterval(paintWx, 60000);

  function openPicker() {
    var host = document.createElement("div"); host.id = "vue-news-picker";
    var btns = "";
    for (var i = 0; i < COUNTRIES.length; i++) btns += '<button type="button" data-cc="' + COUNTRIES[i][0] + '" class="' + (COUNTRIES[i][0] === country ? "on" : "") + '">' + COUNTRIES[i][1] + "</button>";
    host.innerHTML = '<div class="vn-card"><h3>اختر دولة الأخبار</h3><div class="vn-grid">' + btns + "</div></div>";
    (document.getElementById("home") || document.body).appendChild(host);
    var list = host.querySelectorAll("button"), idx = 0;
    for (var j = 0; j < list.length; j++) { if (list[j].className === "on") idx = j; (function (b) { b.onclick = function () { choose(b.getAttribute("data-cc")); }; })(list[j]); }
    picker = { host: host, list: list, idx: idx }; paintPicker();
  }
  function paintPicker() {
    for (var i = 0; i < picker.list.length; i++) picker.list[i].classList.toggle("vn-focus", i === picker.idx);
    var cur = picker.list[picker.idx];
    if (cur && cur.scrollIntoView) { try { cur.scrollIntoView({ block: "nearest" }); } catch (e) { try { cur.scrollIntoView(false); } catch (e2) {} } }
  }
  function closePicker() { if (picker && picker.host.parentNode) picker.host.parentNode.removeChild(picker.host); picker = null; }
  // The news follows the country picked for the prayer times (the news button can still pick another one).
  function prayerCC() {
    try { var loc = JSON.parse(localStorage.getItem("tv-location") || "null"); if (loc && loc.cc) return String(loc.cc).toLowerCase(); } catch (e) {}
    try { if (window.CITY_COUNTRY_CODE) return String(window.CITY_COUNTRY_CODE).toLowerCase(); } catch (e) {}
    return "";
  }
  function followPrayer() {
    var cc = prayerCC(); if (!cc) return;
    var seen = ""; try { seen = localStorage.getItem("vue-news-follow-cc") || ""; } catch (e) {}
    if (cc === seen) return;
    try { localStorage.setItem("vue-news-follow-cc", cc); } catch (e) {}
    if (nameOf(cc) && cc !== country) { country = cc; try { localStorage.setItem(KEY, cc); } catch (e) {} load(); }
  }
  setTimeout(followPrayer, 1500); setInterval(followPrayer, 3000);
  function choose(cc) { country = cc; try { localStorage.setItem(KEY, cc); } catch (e) {} closePicker(); load(); }

  // Remote: Up from the apps row reaches the news box (it sits above the apps); OK opens the country list.
  function key(k) {
    if (picker) {
      var n = picker.list.length, col = picker.idx % COLS;
      if (k === 27 || k === 461 || k === 8) closePicker();
      else if (k === 37 && col < COLS - 1 && picker.idx + 1 < n) picker.idx++;
      else if (k === 39 && col > 0) picker.idx--;
      else if (k === 40 && picker.idx + COLS < n) picker.idx += COLS;
      else if (k === 38 && picker.idx >= COLS) picker.idx -= COLS;
      else if (k === 13) { choose(picker.list[picker.idx].getAttribute("data-cc")); return true; }
      if (picker) paintPicker(); return true;
    }
    if (window.idleSaverActive) return false;
    var cityPk = document.getElementById("city-picker"); if (cityPk && /(^|\s)open(\s|$)/.test(cityPk.className)) return false;
    var modeMenu = document.getElementById("vue-mode-menu");
    if (modeMenu && /(^|\s)open(\s|$)/.test(modeMenu.className)) return false; // the mode list handles its own keys
    if (wxFocused) {
      if (k === 13) { setWx(false); toApps(); wx.onclick(); return true; }
      if (k === 40) { setWx(false); window.activeArea = "apps"; setFocus(true); if (typeof refreshFocus === "function") try { refreshFocus(); } catch (e) {} return true; }
      if (k === 38) { setWx(false); toModeButton(); return true; }
      if (k === 27 || k === 461 || k === 8) { setWx(false); toApps(); return true; }
      return true;
    }
    if (focused) {
      if (k === 40 || k === 27 || k === 461 || k === 8) { setFocus(false); return true; }
      if (k === 38) { setFocus(false); if (hid("prayer")) toModeButton(); else setWx(true); return true; }
      if (k === 13) { openPicker(); return true; }
      return k === 37 || k === 39;
    }
    if (k === 38 && window.activeArea === "apps") { if (!hid("news")) setFocus(true); else if (!hid("prayer")) setWx(true); else toModeButton(); return true; }
    var a = window.activeArea, sw = document.getElementById("system-switch");
    if (k === 40 && (a === "system-switch" || (a === "controls" && typeof getHomeControls === "function" && getHomeControls()[window.focusIndex] === sw))) { if (!hid("prayer")) setWx(true); else if (!hid("news")) setFocus(true); else return false; return true; }
    return false;
  }
  function hid(id) { return document.documentElement.classList.contains("vue-hide-" + id); }
  function wake() { if (typeof window.resetIdle === "function") window.resetIdle(); }
  window.addEventListener("keydown", function (e) {
    var k = e.keyCode || e.which; if (!key(k)) return; wake();
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
  }, true);
  // Android delivers remote keys through VUE_REMOTE_KEY instead of DOM events.
  function hookAndroid() {
    var orig = window.VUE_REMOTE_KEY; if (typeof orig !== "function" || orig._vueNews) return;
    var wrapped = function (type, code) { if (type === "keydown" && key(+code)) { wake(); return "news"; } return orig.apply(this, arguments); };
    wrapped._vueNews = true; window.VUE_REMOTE_KEY = wrapped;
  }
  hookAndroid(); setTimeout(hookAndroid, 1500);

  // Same width/height as the verse box, and the same gap below the prayer times as between
  // the verse box and the prayer times.
  function fit(noLayout) {
    var home = document.getElementById("home"), msg = document.querySelector("#home .home-message"), pr = document.querySelector("#home .home-prayers");
    if (!home || !msg || !pr || !home.offsetWidth) return;
    var h = home.getBoundingClientRect(), k = h.width / home.offsetWidth || 1, m = msg.getBoundingClientRect(), r = pr.getBoundingClientRect();
    if (!m.width || !r.height) return;
    var gap = Math.max(16, (r.top - m.bottom) / k), top = (r.bottom - h.top) / k + gap;
    bar.style.left = Math.round((m.left - h.left) / k) + "px"; bar.style.width = Math.round(m.width / k) + "px"; bar.style.marginLeft = "0";
    bar.style.height = Math.round(m.height / k + 26) + "px"; bar.style.top = Math.round(top) + "px"; // half a line taller than the verse box, for the source line
    var g = msg.querySelector(".quote-glass"); if (g) { var rad = getComputedStyle(g).borderRadius; if (rad && rad !== "0px") bar.style.borderRadius = rad; }
    if (noLayout !== true && typeof window.VUE_LAYOUT_PARTS === "function") window.VUE_LAYOUT_PARTS();
  }
  window.VUE_NEWS_FIT = fit;
  setTimeout(fit, 300); setTimeout(fit, 2000); setTimeout(fit, 6000); setInterval(fit, 60000);
  window.addEventListener("resize", fit);

  load();
  timer = setInterval(load, 10 * 60 * 1000);
})();

/* Screen saver: the verse and the dua boxes keep one fixed size (room for two lines); longer text
   gets a smaller font instead of making the box grow and shake the rest of the screen. */
(function () {
  function fit(el, lines) {
    if (!el || !el.offsetWidth) return;
    el.style.removeProperty("font-size"); el.style.removeProperty("line-height"); el.style.removeProperty("min-height");
    var cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight); if (!fs) return;
    el.style.removeProperty("min-height"); var ratio = lh && lh > fs ? lh / fs : 1.45, box = Math.max(Math.ceil(fs * ratio * lines) + 2, parseFloat(getComputedStyle(el).minHeight) || 0), min = fs * 0.55;
    el.style.setProperty("min-height", box + "px", "important"); el.style.setProperty("display", "flex", "important");
    el.style.setProperty("align-items", "center", "important"); el.style.setProperty("justify-content", "center", "important");
    while (el.scrollHeight > box + 1 && fs > min) { fs--; el.style.setProperty("font-size", fs + "px", "important"); el.style.setProperty("line-height", (fs * ratio).toFixed(1) + "px", "important"); }
  }
  function all() { fit(document.getElementById("idle-saver-verse"), 2); fit(document.querySelector(".idle-saver-dua"), 2); }
  var t = null; function soon() { clearTimeout(t); t = setTimeout(all, 60); }
  function watch() {
    if (!window.MutationObserver) return;
    var s = document.getElementById("idle-saver"), v = document.getElementById("idle-saver-verse"), d = document.querySelector(".idle-saver-dua");
    var mo = new MutationObserver(soon);
    if (s) mo.observe(s, { attributes: true, attributeFilter: ["class"] });
    [v, d].forEach(function (e) { if (e) mo.observe(e, { childList: true, characterData: true, subtree: true }); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
})();
