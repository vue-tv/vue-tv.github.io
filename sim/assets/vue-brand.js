/* VUE developer credit: small, faint, two lines in the bottom-left corner. It fades in for a
   few seconds now and then, and opens an "our accounts" card when clicked. ES5. */
(function () {
  "use strict";
  var sig = document.getElementById("author-signature"); if (!sig) return;
  var AND = !!(window.IS_ANDROID_TV || window.AndroidTV), HANDLE = "iaoili", NAME = "أحمد بن سعيد";
  var css = document.createElement("style");
  css.textContent =
    "html body #author-signature#author-signature{position:absolute!important;left:"+(AND?"46px":"22px")+"!important;bottom:"+(AND?"30px":"10px")+"!important;z-index:9!important;display:block!important;direction:rtl;text-align:right;font-family:'Thmanyah Sans',sans-serif!important;line-height:1.25!important;color:"+(AND?"rgba(232,238,250,.82)":"#fff")+"!important;font-size:inherit!important;font-weight:inherit!important;text-shadow:0 1px 4px rgba(0,0,0,.7)!important;opacity:0!important;transition:opacity 1.6s ease!important;pointer-events:auto!important;cursor:pointer}" +
    "html body #author-signature#author-signature.vb-on{opacity:"+(AND?".9":".5")+"!important}" +
    "html body #author-signature#author-signature:hover{opacity:.9!important}" +
    "#author-signature .vb-k{display:block;font-size:12px;font-weight:500;opacity:.85}" +
    "#author-signature .vb-n{display:block;font-size:14px;font-weight:700;direction:rtl}" +
    "html.vk-playing body #author-signature#author-signature{display:none!important}" +
    "#vue-brand-card{position:fixed;inset:0;z-index:2147483600;display:grid;place-items:center;background:rgba(3,6,18,.6);direction:rtl;font-family:'Thmanyah Sans',sans-serif}" +
    "#vue-brand-card .vb-box{min-width:460px;padding:28px 32px;border-radius:26px;background:#0d1433;border:1px solid rgba(255,255,255,.16);box-shadow:0 30px 80px rgba(0,0,0,.6);color:#fff;text-align:center}" +
    "#vue-brand-card h3{margin:0;font-size:22px;font-weight:700;color:#e7b84a}" +
    "#vue-brand-card .vb-name{margin:6px 0 18px;font-size:32px;font-weight:900}" +
    "#vue-brand-card ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}" +
    "#vue-brand-card li{display:flex;justify-content:space-between;align-items:center;gap:24px;padding:12px 16px;border-radius:14px;background:rgba(255,255,255,.07);font-size:21px}" +
    "#vue-brand-card li b{direction:ltr;font-weight:700;color:#cfe8ff}" +
    "#vue-brand-card .vb-hint{margin-top:14px;font-size:15px;opacity:.6}";
  document.head.appendChild(css);
  sig.removeAttribute("aria-hidden");
  sig.innerHTML = '<span class="vb-k">تطوير وبرمجة</span><span class="vb-n">' + NAME + ' · <bdi>@' + HANDLE + '</bdi></span>';

  // Show for 10 s, hide for ~50 s, repeat (first appearance after 4 s).
  function cycle() { sig.classList.add("vb-on"); setTimeout(function () { sig.classList.remove("vb-on"); }, 10000); }
  setTimeout(function () { cycle(); setInterval(cycle, 60000); }, 4000);

  var card = null;
  function openCard() {
    if (card) return;
    card = document.createElement("div"); card.id = "vue-brand-card";
    var rows = [["إنستغرام", "@" + HANDLE], ["واتساب", HANDLE], ["سناب شات", "@" + HANDLE], ["إكس", "@" + HANDLE]];
    var li = ""; for (var i = 0; i < rows.length; i++) li += "<li><span>" + rows[i][0] + "</span><b>" + rows[i][1] + "</b></li>";
    card.innerHTML = '<div class="vb-box"><h3>حساباتنا</h3><div class="vb-name">' + NAME + "</div><ul>" + li + '</ul><div class="vb-hint">اضغط رجوع للإغلاق</div></div>';
    card.onclick = closeCard; document.body.appendChild(card);
  }
  function closeCard() { if (card && card.parentNode) card.parentNode.removeChild(card); card = null; }
  sig.onclick = function (e) { e.stopPropagation(); openCard(); };
  function key(k) { if (!card) return false; closeCard(); return true; } // any key closes it
  window.addEventListener("keydown", function (e) { if (!key(e.keyCode || e.which)) return; e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); }, true);
  function hookAndroid() {
    var orig = window.VUE_REMOTE_KEY; if (typeof orig !== "function" || orig._vueBrand) return;
    var w = function (type, code) { if (type === "keydown" && key(+code)) return "brand"; return orig.apply(this, arguments); };
    w._vueBrand = true; w._vueNews = orig._vueNews; window.VUE_REMOTE_KEY = w;
  }
  hookAndroid(); setTimeout(hookAndroid, 2000);

  // Website counters (CountAPI): each install AND each update is one "download" (counted once per
  // version), and each device that opens VUE is counted once per day (Saudi time) as "active today".
  (function counters() {
    var API = "https://countapi.mileshilliard.com/api/v1/hit/";
    function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
    function hit(key, done, tries) {
      tries = tries || 1;
      try {
        var x = new XMLHttpRequest(); x.open("GET", API + key, true); x.timeout = 15000;
        x.onload = function () { if (x.status === 200) done(); else again(); };
        x.onerror = x.ontimeout = again; x.send();
      } catch (e) { again(); }
      function again() { if (tries < 4) setTimeout(function () { hit(key, done, tries + 1); }, tries * 20000); }
    }
    var meta = document.querySelector('meta[name="vue-app-version"]'), ver = meta ? meta.getAttribute("content") : "";
    // Already counted by the previous build (one flag for the install): do not count this version twice.
    if (!store("vue-dl-counted-ver") && store("vue-install-counted")) store("vue-dl-counted-ver", ver);
    function checkDownload() { if (ver && store("vue-dl-counted-ver") !== ver) hit("vue-tv-sa-app-downloads", function () { store("vue-dl-counted-ver", ver); }); }
    function today() { return new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10).replace(/-/g, ""); }
    function checkActive() { var d = today(); if (store("vue-active-day") !== d) hit("vue-tv-sa-active-" + d, function () { store("vue-active-day", d); }); }
    // all-time devices: every TV / car / LG that opens VUE counts once in its life (devices already using VUE
    // count once when they get this update, new ones on first launch)
    function checkDevice() { if (!store("vue-device-counted")) hit("vue-tv-sa-devices", function () { store("vue-device-counted", "1"); }); }
    setTimeout(function () { checkDownload(); checkActive(); checkDevice(); }, 8000);
    setInterval(checkActive, 60 * 60 * 1000);   // a TV left on past midnight counts for the new day too
  })();
})();
