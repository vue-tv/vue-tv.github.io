/* VUE Kids — animated cartoon world, kids apps, videos and remote-playable games.
   Shared by LG webOS and Android TV. ES5 only (older TV WebViews).
   Loaded after vue-modes.js; active only when window.VUE_MODE === "kids". */
(function () {
  "use strict";
  // Android: while the Kids lock is on, VUE also answers the Home button (see MainActivity).
  function homeGuard(on) {
    try { if (window.AndroidTV && typeof window.AndroidTV.setKidsHomeGuard === "function") window.AndroidTV.setKidsHomeGuard(!!on); } catch (e) {}
    if (on) setTimeout(askLockService, 700);
  }
  // Android: when VUE is the TV's Home app, Home cannot leave a locked VUE Kids (VUE asks for the PIN;
  // outside Kids it forwards Home to the TV's own launcher). While the lock is on and VUE is not the
  // Home app yet, explain to the parent how to choose it.
  var serviceCardShown = false;
  function askLockService() {
    var tv = window.AndroidTV;
    if (serviceCardShown || !tv || typeof tv.isKidsLockServiceOn !== "function") return;
    try { if (tv.isKidsLockServiceOn()) return; } catch (e) { return; }
    serviceCardShown = true;
    var css = document.createElement("style");
    css.textContent = "#vk-svc{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:rgba(10,8,40,.72);direction:rtl;font-family:'Thmanyah Sans',sans-serif}" +
      "#vk-svc .c{width:940px;padding:40px 48px;border-radius:34px;background:#fff;color:#2b1d6b;box-shadow:0 30px 80px rgba(0,0,0,.45)}#vk-svc h3{margin:0 0 12px;font-size:42px;font-weight:900;color:#5b34d6}" +
      "#vk-svc p{margin:0 0 14px;font-size:27px;line-height:1.55}#vk-svc ol{margin:0 0 18px;padding-right:34px;font-size:28px;line-height:1.7}#vk-svc b{color:#e2456f}" +
      "#vk-svc .row{display:flex;gap:18px;justify-content:center;margin-top:10px}#vk-svc button{padding:14px 34px;border:0;border-radius:20px;font:900 28px 'Thmanyah Sans',sans-serif;background:#efeaff;color:#3b2a8f}" +
      "#vk-svc button.f{background:#5b34d6;color:#fff;box-shadow:0 0 0 5px #31d7ff}";
    document.head.appendChild(css);
    var el = document.createElement("div"); el.id = "vk-svc";
    var canPick = true; try { if (typeof tv.canPickHome === "function") canPick = !!tv.canPickHome(); } catch (e) {}
    if (!canPick) { if (el.parentNode) el.parentNode.removeChild(el); return; }   // Google TV: no technical steps for customers
    if (false) {
      var today = new Date().toISOString().slice(0, 10);
      try { if (localStorage.getItem("vk-home-hint") === today) return; localStorage.setItem("vk-home-hint", today); } catch (e) {}
      // Google TV: no "Choose Home app" list on the TV; it is done once from a computer.
      el.innerHTML = '<div class="c"><h3>قفل زر الهوم يحتاج خطوة من الكمبيوتر</h3>' +
        '<p>جهازك (Google TV) ما يعرض قائمة اختيار تطبيق الهوم. عشان زر الهوم ما يطلّع الطفل إلا بالرمز السري، شغّل أمر واحد من الكمبيوتر وهو يسوي كل شي:</p>' +
        '<ol><li>فعّل <b>خيارات المطوّر</b> و<b>تصحيح الأخطاء اللاسلكي</b> في التلفزيون.</li><li>افتح موقع <b>vue-tv.github.io</b> من الكمبيوتر، قسم «قفل زر الهوم»، وانسخ الأمر.</li></ol>' +
        '<p>وإلى ذلك الوقت يبقى القفل شغال لزر الرجوع وتبديل الأنظمة.</p>' +
        '<div class="row"><button type="button" class="f" data-a="later">تمام</button></div></div>';
    } else
    el.innerHTML = '<div class="c"><h3>خطوة أخيرة لقفل زر الهوم</h3>' +
      '<p>عشان زر الهوم ما يطلّع الطفل من عالم الأطفال إلا بالرمز السري، اختر VUE كتطبيق الهوم مرة وحدة:</p>' +
      '<ol><li>اضغط <b>اختيار تطبيق الهوم</b> تحت.</li><li>من القائمة اختر <b>VUE</b>، ثم <b>دائماً</b>.</li></ol>' +
      '<p>برا عالم الأطفال، زر الهوم يوديك للشاشة الرئيسية حق التلفزيون مثل العادة.</p>' +
      '<div class="row"><button type="button" class="f" data-a="open">اختيار تطبيق الهوم</button><button type="button" data-a="later">لاحقاً</button></div></div>';
    document.body.appendChild(el);
    var btns = el.querySelectorAll("button"), idx = 0;
    function paintB() { for (var i = 0; i < btns.length; i++) btns[i].className = i === idx ? "f" : ""; }
    function act(a) { close(); if (a === "open") try { tv.openKidsLockSettings(); } catch (e) {} }
    function close() { if (el.parentNode) el.parentNode.removeChild(el); window.removeEventListener("keydown", key, true); window.__vkSvcKey = null; }
    function key(e) { var k = e.keyCode || e.which; e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); handle(k); }
    function handle(k) { if (k === 37 || k === 39) { idx = (idx + 1) % btns.length; paintB(); } else if (k === 13) act(btns[idx].getAttribute("data-a")); else if (k === 27 || k === 461 || k === 8) close(); }
    for (var i = 0; i < btns.length; i++) (function (b) { b.onclick = function () { act(b.getAttribute("data-a")); }; })(btns[i]);
    window.addEventListener("keydown", key, true);
    window.__vkSvcKey = handle;   // Android remote keys arrive through VUE_REMOTE_KEY (see key routing below)
  }
  function kidsActive(on) { try { if (window.AndroidTV && typeof window.AndroidTV.setKidsActive === "function") window.AndroidTV.setKidsActive(!!on); } catch (e) {} }
  if (window.VUE_MODE !== "kids") { homeGuard(false); kidsActive(false); return; }
  kidsActive(true);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) kidsActive(true); });

  var IS_ANDROID = !!(window.AndroidTV && typeof window.AndroidTV.launchApp === "function");
  var DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return DIGITS[+d]; }); }
  function $(id) { return document.getElementById(id); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function shuffle(list) { for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = list[i]; list[i] = list[j]; list[j] = t; } return list; }
  function toast(msg) { if (typeof window.showToast === "function") window.showToast(msg); }

  /* ---------- Cartoon characters (inline SVG, no external assets) ---------- */
  var EYES = function (x1, x2, y, r) { return '<circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="#1d1b2e"/><circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="#1d1b2e"/><circle cx="' + (x1 + r * .35) + '" cy="' + (y - r * .35) + '" r="' + r * .35 + '" fill="#fff"/><circle cx="' + (x2 + r * .35) + '" cy="' + (y - r * .35) + '" r="' + r * .35 + '" fill="#fff"/>'; };
  var ART = {
    bunny: '<g><ellipse cx="38" cy="22" rx="8" ry="22" fill="#fff"/><ellipse cx="38" cy="24" rx="4" ry="15" fill="#ffb3c8"/><ellipse cx="62" cy="22" rx="8" ry="22" fill="#fff"/><ellipse cx="62" cy="24" rx="4" ry="15" fill="#ffb3c8"/><ellipse cx="50" cy="80" rx="28" ry="22" fill="#fff"/><circle cx="50" cy="55" r="22" fill="#fff"/>' + EYES(42, 58, 52, 4) + '<ellipse cx="50" cy="61" rx="4" ry="3" fill="#ff7aa2"/><circle cx="36" cy="62" r="4" fill="#ffc6d6"/><circle cx="64" cy="62" r="4" fill="#ffc6d6"/></g>',
    bear: '<g><circle cx="30" cy="30" r="12" fill="#b9733f"/><circle cx="70" cy="30" r="12" fill="#b9733f"/><circle cx="30" cy="30" r="6" fill="#e9a970"/><circle cx="70" cy="30" r="6" fill="#e9a970"/><ellipse cx="50" cy="82" rx="30" ry="20" fill="#b9733f"/><circle cx="50" cy="52" r="27" fill="#c98446"/><ellipse cx="50" cy="62" rx="13" ry="10" fill="#f1c08d"/>' + EYES(40, 60, 47, 4) + '<ellipse cx="50" cy="58" rx="5" ry="3.5" fill="#3a2418"/><path d="M45 66q5 4 10 0" stroke="#3a2418" stroke-width="2" fill="none" stroke-linecap="round"/></g>',
    chick: '<g><ellipse cx="50" cy="62" rx="32" ry="30" fill="#ffd93b"/><path d="M50 30q-6-12 2-16q-2 8 6 10" fill="#ffd93b"/>' + EYES(40, 60, 54, 4.5) + '<path d="M44 64l6 8l6-8z" fill="#ff8a1f"/><ellipse cx="22" cy="66" rx="8" ry="14" fill="#ffc400" transform="rotate(25 22 66)"/><ellipse cx="78" cy="66" rx="8" ry="14" fill="#ffc400" transform="rotate(-25 78 66)"/><circle cx="35" cy="66" r="4" fill="#ffad6b"/><circle cx="65" cy="66" r="4" fill="#ffad6b"/></g>',
    fish: '<g><path d="M14 50l-12-16v32z" fill="#ff7b54" transform="translate(4 0)"/><ellipse cx="52" cy="50" rx="36" ry="26" fill="#ff9f43"/><path d="M40 26q12-12 26 2" fill="#ff7b54"/><path d="M38 34v32M50 30v40" stroke="#ffc48a" stroke-width="5" opacity=".7"/>' + '<circle cx="70" cy="44" r="7" fill="#fff"/><circle cx="72" cy="45" r="4" fill="#1d1b2e"/><path d="M80 58q-6 4-10 0" stroke="#7a3412" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>',
    frog: '<g><ellipse cx="50" cy="66" rx="34" ry="26" fill="#58c95e"/><circle cx="33" cy="38" r="13" fill="#58c95e"/><circle cx="67" cy="38" r="13" fill="#58c95e"/><circle cx="33" cy="38" r="8" fill="#fff"/><circle cx="67" cy="38" r="8" fill="#fff"/><circle cx="34" cy="39" r="4.5" fill="#1d1b2e"/><circle cx="68" cy="39" r="4.5" fill="#1d1b2e"/><path d="M32 66q18 14 36 0" stroke="#2e7d32" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="30" cy="62" r="4" fill="#8be08f"/><circle cx="70" cy="62" r="4" fill="#8be08f"/><ellipse cx="50" cy="80" rx="18" ry="8" fill="#a6eaa9"/></g>',
    cat: '<g><path d="M24 40l4-26l18 16z" fill="#ff9d5c"/><path d="M76 40l-4-26l-18 16z" fill="#ff9d5c"/><path d="M29 34l2-12l9 8z" fill="#ffc9d6"/><path d="M71 34l-2-12l-9 8z" fill="#ffc9d6"/><circle cx="50" cy="56" r="30" fill="#ffad6e"/>' + EYES(39, 61, 52, 4.5) + '<path d="M47 62l3 3l3-3z" fill="#ff6f91"/><path d="M50 65q-4 5-8 2M50 65q4 5 8 2" stroke="#7a3f1d" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M20 60h14M20 66l14-2M80 60h-14M80 66l-14-2" stroke="#7a3f1d" stroke-width="1.6"/></g>',
    rocket: '<g><path d="M50 8q22 18 18 58h-36q-4-40 18-58z" fill="#f4f6ff"/><path d="M32 66l-12 16l14-4zM68 66l12 16l-14-4z" fill="#ff5d7a"/><circle cx="50" cy="40" r="10" fill="#5ad1ff" stroke="#3b6fd9" stroke-width="4"/><path d="M40 70h20l-4 10h-12z" fill="#9aa6c8"/><path d="M44 80q6 18 12 0" fill="#ffb02e"/><path d="M47 80q3 10 6 0" fill="#ffe36e"/><path d="M50 8q8 6 13 16h-26q5-10 13-16z" fill="#ff5d7a"/></g>',
    sun: '<g><g class="vk-spin"><path d="M50 2v14M50 84v14M2 50h14M84 50h14M16 16l10 10M74 74l10 10M84 16l-10 10M26 74l-10 10" stroke="#ffcf3f" stroke-width="7" stroke-linecap="round"/></g><circle cx="50" cy="50" r="27" fill="#ffd84d"/>' + EYES(41, 59, 46, 3.5) + '<path d="M40 57q10 9 20 0" stroke="#c76a00" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="35" cy="56" r="4" fill="#ffab5e"/><circle cx="65" cy="56" r="4" fill="#ffab5e"/></g>'
  };
  function art(name, cls) { return '<svg class="vk-art ' + (cls || '') + '" viewBox="0 0 100 100" aria-hidden="true">' + ART[name] + '</svg>'; }

  /* ---------- Animated backgrounds: meadow, ocean, space ---------- */
  function cloud(x, y, s, d) { return '<g class="vk-drift" style="animation-duration:' + d + 's;animation-delay:-' + rand(0, d).toFixed(1) + 's"><g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><circle cx="0" cy="20" r="26" fill="#fff"/><circle cx="34" cy="8" r="34" fill="#fff"/><circle cx="72" cy="22" r="24" fill="#fff"/><rect x="-6" y="20" width="84" height="26" rx="13" fill="#fff"/></g></g>'; }
  function placed(name, x, y, size, cls, delay) { return '<g transform="translate(' + x + ' ' + y + ')"><g class="' + cls + '" style="animation-delay:-' + (delay || 0) + 's"><svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" x="' + (-size / 2) + '" y="' + (-size) + '">' + ART[name] + '</svg></g></g>'; }
  function butterfly(x, y, c, delay) { return '<g transform="translate(' + x + ' ' + y + ')"><g class="vk-flutter" style="animation-delay:-' + delay + 's"><ellipse cx="-12" cy="-6" rx="13" ry="16" fill="' + c + '"/><ellipse cx="12" cy="-6" rx="13" ry="16" fill="' + c + '"/><ellipse cx="-9" cy="12" rx="9" ry="10" fill="' + c + '" opacity=".8"/><ellipse cx="9" cy="12" rx="9" ry="10" fill="' + c + '" opacity=".8"/><rect x="-2.5" y="-14" width="5" height="32" rx="2.5" fill="#3b2a4f"/></g></g>'; }
  function meadow() {
    var s = '<svg class="vk-scene-svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="vk-grad-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cc8ff"/><stop offset=".65" stop-color="#b8ecff"/><stop offset="1" stop-color="#e8fbff"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#vk-grad-sky)"/>';
    s += '<g transform="translate(1235 -6) scale(1.35)">' + ART.sun + '</g>';
    s += cloud(120, 120, 1.3, 70) + cloud(700, 70, 1, 90) + cloud(1200, 170, 1.15, 80);
    s += '<path d="M0 760q240-120 520-40t560-20t520 30t320-40V1080H0z" fill="#8edb6e"/><path d="M0 860q300-90 640-10t620-10t660 10V1080H0z" fill="#63c552"/>';
    s += '<g fill="#ff8fb8"><circle cx="180" cy="900" r="10"/><circle cx="430" cy="960" r="9"/><circle cx="1480" cy="920" r="10"/><circle cx="1760" cy="980" r="9"/></g><g fill="#ffe14d"><circle cx="300" cy="1000" r="9"/><circle cx="1620" cy="1010" r="10"/><circle cx="980" cy="1030" r="8"/></g>';
    s += placed('bunny', 260, 905, 170, 'vk-hop', 0) + placed('bear', 1680, 925, 200, 'vk-sway', 1) + placed('chick', 520, 990, 120, 'vk-hop', .6) + placed('frog', 1420, 1010, 130, 'vk-hop', 1.2) + placed('cat', 760, 1065, 140, 'vk-sway', 2);
    s += butterfly(860, 420, '#ff7ad9', 0) + butterfly(1300, 520, '#ffb340', 1.4) + butterfly(420, 520, '#8c7bff', .7);
    return s + '</svg>';
  }
  function fishAt(y, size, dur, delay, hue) { return '<g class="vk-swim" style="animation-duration:' + dur + 's;animation-delay:-' + delay + 's"><svg x="0" y="' + y + '" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" style="filter:hue-rotate(' + hue + 'deg)">' + ART.fish + '</svg></g>'; }
  function ocean() {
    var s = '<svg class="vk-scene-svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="vk-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fd0ff"/><stop offset="1" stop-color="#0a4fa8"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#vk-sea)"/>';
    s += '<g opacity=".18" fill="#fff"><path d="M200 0l140 0l-260 1080h-60z"/><path d="M820 0l110 0l-120 1080h-80z"/><path d="M1450 0l120 0l60 1080h-90z"/></g>';
    s += fishAt(300, 150, 26, 0, 0) + fishAt(520, 110, 20, 8, 160) + fishAt(180, 90, 32, 15, 260) + fishAt(640, 130, 24, 4, 90) + fishAt(420, 80, 18, 11, 300);
    for (var i = 0; i < 18; i++) s += '<circle class="vk-bubble" cx="' + Math.round(rand(40, 1880)) + '" cy="1100" r="' + Math.round(rand(6, 18)) + '" fill="none" stroke="#ffffffb0" stroke-width="3" style="animation-duration:' + rand(7, 14).toFixed(1) + 's;animation-delay:-' + rand(0, 14).toFixed(1) + 's"/>';
    s += '<path d="M0 940q200-50 420 0t480 0t520 10t500-20V1080H0z" fill="#f3d58d"/>';
    var weeds = [120, 210, 760, 1120, 1560, 1690, 1790];
    for (var w = 0; w < weeds.length; w++) s += '<path class="vk-weed" style="animation-delay:-' + w * .6 + 's" d="M' + weeds[w] + ' 980q-30-80 0-160t0-160" stroke="' + (w % 2 ? '#2fbf71' : '#1f9d5a') + '" stroke-width="18" fill="none" stroke-linecap="round"/>';
    s += '<g transform="translate(960 975)"><g class="vk-sway"><ellipse cx="0" cy="0" rx="62" ry="38" fill="#ff5d5d"/><circle cx="-22" cy="-52" r="12" fill="#fff"/><circle cx="22" cy="-52" r="12" fill="#fff"/><circle cx="-20" cy="-50" r="6" fill="#1d1b2e"/><circle cx="24" cy="-50" r="6" fill="#1d1b2e"/><path d="M-22-40v10M22-40v10" stroke="#ff5d5d" stroke-width="6"/><path d="M-60-10q-40-20-30-50l20 12zM60-10q40-20 30-50l-20 12z" fill="#ff5d5d"/><path d="M-14 6q14 10 28 0" stroke="#8a1c1c" stroke-width="4" fill="none" stroke-linecap="round"/></g></g>';
    s += '<g fill="#ff9ec1"><path d="M330 960l18-40l18 40l40 4l-30 26l10 40l-38-22l-38 22l10-40l-30-26z"/></g>';
    return s + '</svg>';
  }
  function space() {
    var s = '<svg class="vk-scene-svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="vk-space" cx=".5" cy=".3" r=".9"><stop offset="0" stop-color="#5b3fc4"/><stop offset=".6" stop-color="#2a1a6e"/><stop offset="1" stop-color="#120a35"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#vk-space)"/>';
    for (var i = 0; i < 36; i++) s += '<circle class="vk-twinkle" cx="' + Math.round(rand(0, 1920)) + '" cy="' + Math.round(rand(0, 1080)) + '" r="' + rand(1.5, 4.5).toFixed(1) + '" fill="#fff" style="animation-delay:-' + rand(0, 3).toFixed(1) + 's"/>';
    s += '<g transform="translate(1600 260)"><g class="vk-sway"><circle r="120" fill="#ff9f68"/><circle cx="-40" cy="-30" r="22" fill="#ff7b45" opacity=".7"/><circle cx="35" cy="40" r="16" fill="#ff7b45" opacity=".7"/><ellipse rx="200" ry="38" fill="none" stroke="#ffe08a" stroke-width="14" transform="rotate(-18)"/></g></g>';
    s += '<g transform="translate(260 230)"><circle r="80" fill="#f2f0ff"/><circle cx="-24" cy="-14" r="14" fill="#d8d3f5"/><circle cx="26" cy="22" r="18" fill="#d8d3f5"/>' + '<circle cx="-18" cy="10" r="6" fill="#3a2f6b"/><circle cx="18" cy="10" r="6" fill="#3a2f6b"/><path d="M-14 32q14 10 28 0" stroke="#3a2f6b" stroke-width="5" fill="none" stroke-linecap="round"/></g>';
    s += '<g class="vk-fly"><g transform="rotate(35)"><svg x="-90" y="-90" width="180" height="180" viewBox="0 0 100 100">' + ART.rocket + '</svg></g></g>';
    s += '<g transform="translate(1250 860)"><g class="vk-hop"><circle r="56" fill="#7ae38b"/><circle cx="0" cy="-74" r="8" fill="#ffe14d"/><path d="M0-56v-12" stroke="#7ae38b" stroke-width="6"/><circle cx="-18" cy="-8" r="12" fill="#fff"/><circle cx="18" cy="-8" r="12" fill="#fff"/><circle cx="-16" cy="-6" r="6" fill="#1d1b2e"/><circle cx="20" cy="-6" r="6" fill="#1d1b2e"/><path d="M-18 20q18 14 36 0" stroke="#1f6b2c" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>';
    s += '<path d="M0 1000q480-90 960 0t960 0V1080H0z" fill="#3b2c86"/>';
    return s + '</svg>';
  }

  /* ---------- Content ---------- */
  // Kids channels: videos come from the daily list on the VUE site and play
  // inside VUE (no YouTube app, search or suggestions).
  var FEED_URL = "https://vue-tv.github.io/kids/videos.json", PLAYER_URL = "https://vue-tv.github.io/kids/player.html";
  var CATS = [
    { id: "spacetoon", name: "سبيستون", art: "rocket", color: "#ff7a3d", videos: [] },
    { id: "toyor", name: "طيور الجنة", art: "chick", color: "#7c5cff", videos: [] },
    { id: "songs", name: "أناشيد وأغاني", art: "bunny", color: "#ff5c9a", videos: [] },
    { id: "learn", name: "تعلّم وقصص", art: "bear", color: "#22b8a8", videos: [] }
  ];
  var GAMES = [
    { id: "memory", name: "ذاكرة الحيوانات", art: "bear", color: "#ff9f1c" },
    { id: "balloons", name: "فرقع البالونات", art: "chick", color: "#ff4d8d" },
    { id: "count", name: "عدّ معي", art: "fish", color: "#2ec4b6" },
    { id: "whack", name: "اصطد الحيوان", art: "frog", color: "#3cb54a" },
    { id: "colors", name: "عالم الألوان", art: "cat", color: "#4e7bff" }
  ];
  var LEARN = [
    { id: "ayah", name: "أكمل الآية", art: "sun", color: "#1aa37a" },
    { id: "math", name: "حساب ممتع", art: "chick", color: "#ff7a3d" },
    { id: "letters", name: "أول حرف", art: "bunny", color: "#7c5cff" }
  ];

  /* ---------- Home layout & focus ---------- */
  var topCol = 0, rows = [], focusRow = 1, focusCol = 0, scenes = [], sceneIndex = 0, game = null;
  function tile(kind, item, index) {
    var body;
    body = art(item.art, "vk-tile-art");
    return '<button type="button" class="vk-tile vk-k-' + kind + '" data-kind="' + kind + '" data-index="' + index + '" style="--vk-c:' + item.color + '">' + body + '<span class="vk-tile-name">' + item.name + '</span>' + (kind === "game" ? '<span class="vk-tile-tag">العب ▶</span>' : '') + '</button>';
  }
  function row(title, icon, kind, items) {
    var h = '<section class="vk-row"><div class="vk-row-title"><span>' + icon + '</span>' + title + '</div><div class="vk-row-tiles">';
    for (var i = 0; i < items.length; i++) h += tile(kind, items[i], i);
    return h + '</div></section>';
  }
  var built = false;
  function build() {
    var view = $("kids-view"); if (!view || built) return; built = true;
    view.className = "vk-on";
    view.innerHTML =
      '<div class="vk-bg"><div class="vk-scene active">' + meadow() + '</div><div class="vk-scene">' + ocean() + '</div><div class="vk-scene">' + space() + '</div></div>' +
      '<div class="vk-main"><div class="vk-logo" role="heading" aria-level="1" aria-label="عالم الأطفال"><img src="assets/vk-logo.png" alt="عالم الأطفال"></div><div class="vk-head"><div class="vk-sub">شاهد، العب، وتعلّم — كل شيء بالريموت</div></div>' +
      row("قنوات الأطفال", '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#fff"/><path d="M10 7.5v9l7-4.5z" fill="#ff4d8d"/></svg>', "video", CATS) + row("ألعاب", '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.5l7 .8l-5.2 4.8l1.4 7L12 17.6L5.8 21l1.4-7L2 9.3l7-.8z" fill="#ffd93b"/></svg>', "game", GAMES) + row("تعلّم والعب", '<svg viewBox="0 0 24 24"><path d="M3 6l9-4l9 4l-9 4z" fill="#fff"/><path d="M7 9v5c0 2 10 2 10 0V9" fill="none" stroke="#fff" stroke-width="2"/></svg>', "learn", LEARN) + '</div>' +
      '<div class="vk-game" id="vk-game" hidden></div><div class="vk-pad" id="vk-pad" hidden></div>' +
      '<button type="button" class="vk-lock-chip" id="vk-lock-chip"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="3" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.4" fill="none"/></svg><span></span></button>';
    scenes = view.querySelectorAll(".vk-scene");
    rows = [];
    var rowEls = view.querySelectorAll(".vk-row-tiles");
    for (var r = 0; r < rowEls.length; r++) rows.push(Array.prototype.slice.call(rowEls[r].querySelectorAll(".vk-tile")));
    // Magic-remote pointer: hovering a tile moves the remote focus there too.
    view.addEventListener("mouseover", function (e) { var t = e.target; while (t && t !== view && !(t.classList && t.classList.contains("vk-tile"))) t = t.parentNode; if (!t || t === view || game || pad || vids) return; for (var r = 0; r < rows.length; r++) { var c = rows[r].indexOf(t); if (c >= 0) { focusRow = r + 1; focusCol = c; paint(); return; } } });
    view.addEventListener("click", function (e) { var t = e.target; while (t && t !== view && !(t.classList && t.classList.contains("vk-tile"))) t = t.parentNode; if (t && t !== view) activate(t); });
    $("vk-lock-chip").onclick = chipAction; refreshChip(); homeGuard(isLocked()); markGameOfDay(); loadFeed();
    setInterval(nextScene, 20000);
    focusRow = 1; focusCol = 0; paint();
  }
  function nextScene() { if (!scenes.length) return; scenes[sceneIndex].classList.remove("active"); sceneIndex = (sceneIndex + 1) % scenes.length; scenes[sceneIndex].classList.add("active"); }
  function paint() {
    var trigger = $("system-switch");
    if (trigger) trigger.classList.toggle("focused", focusRow === 0 && topCol === 0);
    var chip = $("vk-lock-chip"); if (chip) chip.classList.toggle("vk-focus", focusRow === rows.length + 1);
    for (var r = 0; r < rows.length; r++) for (var c = 0; c < rows[r].length; c++) rows[r][c].classList.toggle("vk-focus", focusRow === r + 1 && focusCol === c);
  }
  function activate(el) {
    var kind = el.getAttribute("data-kind"), i = +el.getAttribute("data-index");
    el.classList.add("vk-press"); setTimeout(function () { el.classList.remove("vk-press"); }, 260);
    if (kind === "video") openChannel(i);
    else if (kind === "learn") openGame(LEARN[i].id);
    else openGame(GAMES[i].id);
  }
  function homeKey(k) {
    if (k === 38) { if (focusRow > 0) { focusRow--; if (focusRow === 0) topCol = 0; if (focusRow > 0) focusCol = Math.min(focusCol, rows[focusRow - 1].length - 1); } paint(); return true; }
    if (focusRow === rows.length + 1) { if (k === 13) chipAction(); return k === 13 || k === 37 || k === 39 || k === 40; }
    if (k === 40) { if (focusRow < rows.length) { focusRow++; focusCol = Math.min(focusCol, rows[focusRow - 1].length - 1); } else if (focusRow === rows.length) focusRow = rows.length + 1; paint(); return true; }
    if (focusRow === 0) {
      if (k === 37 || k === 39) return true;
      if (k === 13) { if (typeof window.VUE_MODES_OPEN_MENU === "function") window.VUE_MODES_OPEN_MENU(); return true; }
      return false;
    }
    var len = rows[focusRow - 1].length;
    // RTL: the first tile is on the right, so Left moves forward.
    if (k === 37) { focusCol = Math.min(len - 1, focusCol + 1); paint(); return true; }
    if (k === 39) { focusCol = Math.max(0, focusCol - 1); paint(); return true; }
    if (k === 13) { activate(rows[focusRow - 1][focusCol]); return true; }
    return false;
  }

  /* ---------- Games ---------- */
  function openGame(id) {
    var host = $("vk-game"); host.hidden = false; host.className = "vk-game vk-game-" + id; document.documentElement.classList.add("vk-playing");
    game = id === "memory" ? memoryGame(host) : id === "balloons" ? balloonGame(host) : id === "whack" ? whackGame(host) : id === "colors" ? colorGame(host) : id === "ayah" ? ayahGame(host) : id === "math" ? mathGame(host) : id === "letters" ? letterGame(host) : countGame(host);
  }
  function closeGame() { if (game && game.stop) game.stop(); game = null; var host = $("vk-game"); host.hidden = true; host.innerHTML = ""; document.documentElement.classList.remove("vk-playing"); paint(); }
  function gameFrame(host, title, extra) {
    host.innerHTML = '<div class="vk-game-bar"><button type="button" class="vk-exit">⟵ رجوع</button><h2>' + title + '</h2><div class="vk-score"><span class="vk-star">★</span> <b id="vk-score">٠</b></div></div><div class="vk-game-stage" id="vk-stage">' + (extra || '') + '</div><div class="vk-game-hint">الأسهم للتحرك · OK للاختيار · زر الرجوع للخروج</div>';
    host.querySelector(".vk-exit").onclick = closeGame;
  }
  function setScore(n) { var s = $("vk-score"); if (s) s.textContent = ar(n); }
  function celebrate(host) {
    var box = document.createElement("div"); box.className = "vk-confetti";
    var colors = ["#ff4d8d", "#ffd93b", "#4dd2ff", "#7cff6b", "#b388ff", "#ff9f1c"];
    for (var i = 0; i < 60; i++) { var p = document.createElement("i"); p.style.left = rand(0, 100) + "%"; p.style.background = pick(colors); p.style.animationDelay = rand(0, .8).toFixed(2) + "s"; p.style.animationDuration = rand(1.6, 2.8).toFixed(2) + "s"; box.appendChild(p); }
    host.appendChild(box); setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 3200);
  }
  function exitFocus(host, on) { var b = host.querySelector(".vk-exit"); if (b) b.classList.toggle("vk-focus", on); }

  function memoryGame(host) {
    gameFrame(host, "ذاكرة الحيوانات", '<div class="vk-mem-grid" id="vk-mem"></div><div class="vk-msg" id="vk-msg">اقلب بطاقتين متشابهتين</div>');
    var faces = shuffle(["bunny", "bear", "chick", "fish", "frog", "cat", "bunny", "bear", "chick", "fish", "frog", "cat"]);
    var grid = $("vk-mem"), cards = [], cur = 0, onExit = false, open = [], lock = false, found = 0, moves = 0;
    faces.forEach(function (f, i) {
      var c = document.createElement("button"); c.type = "button"; c.className = "vk-card";
      c.innerHTML = '<span class="vk-card-back">؟</span><span class="vk-card-face">' + art(f) + '</span>';
      c.onclick = function () { cur = i; flip(); }; grid.appendChild(c); cards.push(c);
    });
    function paintG() { for (var i = 0; i < cards.length; i++) cards[i].classList.toggle("vk-focus", !onExit && i === cur); exitFocus(host, onExit); }
    function flip() {
      var c = cards[cur]; if (lock || c.classList.contains("up")) return;
      c.classList.add("up"); open.push(cur);
      if (open.length < 2) return;
      moves++; lock = true;
      var a = open[0], b = open[1]; open = [];
      if (faces[a] === faces[b]) {
        setTimeout(function () { cards[a].classList.add("done"); cards[b].classList.add("done"); found++; setScore(found); sfx("right"); lock = false;
          if (found === 6) { $("vk-msg").textContent = "رائع! أنهيتها في " + ar(moves) + " محاولة! اضغط OK للعب من جديد"; celebrate(host); } }, 350);
      } else setTimeout(function () { cards[a].classList.remove("up"); cards[b].classList.remove("up"); lock = false; }, 900);
    }
    paintG();
    return { key: function (k) {
      if (found === 6 && k === 13 && !onExit) { openGame("memory"); return true; }
      if (onExit) { if (k === 40) { onExit = false; paintG(); } else if (k === 13) closeGame(); return true; }
      var col = cur % 4, rowI = Math.floor(cur / 4);
      if (k === 37 && col < 3) cur++; else if (k === 39 && col > 0) cur--;
      else if (k === 40 && rowI < 2) cur += 4; else if (k === 38) { if (rowI > 0) cur -= 4; else onExit = true; }
      else if (k === 13) flip();
      paintG(); return true;
    } };
  }

  function balloonGame(host) {
    gameFrame(host, "فرقع البالونات", '<div class="vk-sky" id="vk-sky"></div><div class="vk-lanes" id="vk-lanes"></div>');
    var LANES = 6, lane = 2, onExit = false, score = 0, balloons = [], sky = $("vk-sky"), lanesEl = $("vk-lanes"), timer, spawn;
    var colors = ["#ff4d6d", "#ffb703", "#3a86ff", "#8ac926", "#c77dff", "#ff70a6"];
    for (var i = 0; i < LANES; i++) { var l = document.createElement("div"); l.className = "vk-lane"; l.innerHTML = '<span class="vk-pin">▲</span>'; lanesEl.appendChild(l); }
    var laneEls = lanesEl.children;
    function paintB() { for (var i = 0; i < laneEls.length; i++) laneEls[i].classList.toggle("vk-focus", !onExit && i === lane); exitFocus(host, onExit); }
    function add() {
      var b = { lane: Math.floor(Math.random() * LANES), y: -12, speed: rand(.18, .34), el: document.createElement("div") };
      var c = pick(colors); b.el.className = "vk-balloon"; b.el.style.setProperty("--b", c);
      b.el.innerHTML = '<svg viewBox="0 0 60 90" aria-hidden="true"><ellipse cx="30" cy="30" rx="26" ry="30" fill="' + c + '"/><ellipse cx="21" cy="19" rx="6" ry="9" fill="#fff" opacity=".45"/><path d="M27 59l3 6l3-6z" fill="' + c + '"/><path d="M30 65q-6 10 0 24" stroke="#ffffffaa" stroke-width="2" fill="none"/></svg>';
      sky.appendChild(b.el); balloons.push(b); place(b);
    }
    function place(b) { b.el.style.right = ((b.lane + .5) / LANES * 100) + "%"; b.el.style.bottom = b.y + "%"; }
    function tick() { for (var i = balloons.length - 1; i >= 0; i--) { var b = balloons[i]; b.y += b.speed; if (b.y > 105) { sky.removeChild(b.el); balloons.splice(i, 1); } else place(b); } }
    function pop() {
      var best = null; for (var i = 0; i < balloons.length; i++) if (balloons[i].lane === lane && !balloons[i].popped && (!best || balloons[i].y < best.y)) best = balloons[i];
      laneEls[lane].classList.add("vk-shoot"); setTimeout(function () { laneEls[lane] && laneEls[lane].classList.remove("vk-shoot"); }, 200);
      if (!best) return;
      best.popped = true; best.el.classList.add("vk-pop"); score++; setScore(score);
      if (score % 10 === 0) celebrate(host);
      setTimeout(function () { var idx = balloons.indexOf(best); if (idx >= 0) { balloons.splice(idx, 1); if (best.el.parentNode) sky.removeChild(best.el); } }, 300);
    }
    timer = setInterval(tick, 40); spawn = setInterval(add, 1100); add(); paintB();
    return { stop: function () { clearInterval(timer); clearInterval(spawn); }, key: function (k) {
      if (onExit) { if (k === 40) { onExit = false; paintB(); } else if (k === 13) closeGame(); return true; }
      if (k === 37) lane = Math.min(LANES - 1, lane + 1); else if (k === 39) lane = Math.max(0, lane - 1);
      else if (k === 38) onExit = true; else if (k === 13) pop();
      paintB(); return true;
    } };
  }

  function countGame(host) {
    gameFrame(host, "عدّ معي", '<div class="vk-count-q" id="vk-q">كم عدد الحيوانات؟</div><div class="vk-count-field" id="vk-field"></div><div class="vk-count-choices" id="vk-choices"></div>');
    var animals = ["bunny", "bear", "chick", "fish", "frog", "cat"], answer = 0, choice = 0, onExit = false, score = 0, buttons = [], busy = false;
    function round() {
      answer = 1 + Math.floor(Math.random() * 9); var a = pick(animals), f = $("vk-field"), h = "";
      for (var i = 0; i < answer; i++) h += '<span class="vk-count-item" style="animation-delay:' + (i * .08) + 's">' + art(a) + '</span>';
      f.innerHTML = h;
      var opts = [answer]; while (opts.length < 3) { var n = 1 + Math.floor(Math.random() * 9); if (opts.indexOf(n) < 0) opts.push(n); }
      shuffle(opts); var ch = $("vk-choices"); ch.innerHTML = ""; buttons = [];
      opts.forEach(function (n, i) { var b = document.createElement("button"); b.type = "button"; b.className = "vk-num"; b.textContent = ar(n); b.setAttribute("data-n", n); b.onclick = function () { choice = i; answerIt(); }; ch.appendChild(b); buttons.push(b); });
      choice = 1; busy = false; $("vk-q").textContent = "كم عدد الحيوانات؟"; paintC();
    }
    function paintC() { for (var i = 0; i < buttons.length; i++) buttons[i].classList.toggle("vk-focus", !onExit && i === choice); exitFocus(host, onExit); }
    function answerIt() {
      if (busy) return; var b = buttons[choice];
      if (+b.getAttribute("data-n") === answer) { busy = true; b.classList.add("vk-right"); score++; setScore(score); sfx("right"); $("vk-q").textContent = "صح! أحسنت"; celebrate(host); setTimeout(round, 1500); }
      else { b.classList.add("vk-wrong"); sfx("wrong"); $("vk-q").textContent = "حاول مرة ثانية"; setTimeout(function () { b.classList.remove("vk-wrong"); }, 500); }
    }
    round();
    return { key: function (k) {
      if (onExit) { if (k === 40) { onExit = false; paintC(); } else if (k === 13) closeGame(); return true; }
      if (k === 37) choice = Math.min(buttons.length - 1, choice + 1); else if (k === 39) choice = Math.max(0, choice - 1);
      else if (k === 38) onExit = true; else if (k === 13) answerIt();
      paintC(); return true;
    } };
  }



  /* ---------- Kids channels: daily video list + in-app player ---------- */
  var FEED_KEY = "vue-kids-videos-v1", vids = null;
  function applyFeed(data) {
    if (!data || !data.categories) return false;
    for (var i = 0; i < CATS.length; i++) for (var j = 0; j < data.categories.length; j++) {
      var c = data.categories[j]; if (c.id !== CATS[i].id || !c.videos) continue;
      var list = []; for (var k = 0; k < c.videos.length; k++) { var v = c.videos[k]; if (v && /^[A-Za-z0-9_-]{11}$/.test(v.id)) list.push({ id: v.id, t: String(v.t || "").slice(0, 90) }); }
      if (list.length) CATS[i].videos = list;
    }
    return true;
  }
  function loadFeed() {
    try { applyFeed(JSON.parse(localStorage.getItem(FEED_KEY) || "null")); } catch (e) {}
    try {
      var x = new XMLHttpRequest(); x.open("GET", FEED_URL + "?d=" + new Date().toISOString().slice(0, 10), true); x.timeout = 15000;
      x.onload = function () { if (x.status !== 200) return; try { var d = JSON.parse(x.responseText); if (applyFeed(d)) localStorage.setItem(FEED_KEY, x.responseText); } catch (e) {} };
      x.send();
    } catch (e) {}
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function openChannel(i) {
    var cat = CATS[i], host = $("vk-game");
    if (!cat.videos.length) { toast("القائمة تحتاج اتصال إنترنت — حاول بعد قليل"); loadFeed(); return; }
    host.hidden = false; host.className = "vk-game vk-videos"; document.documentElement.classList.add("vk-playing");
    var cards = "";
    for (var k = 0; k < cat.videos.length; k++) cards += '<button type="button" class="vk-vid" data-i="' + k + '"><img alt="" data-src="https://i.ytimg.com/vi/' + cat.videos[k].id + '/mqdefault.jpg"><span>' + esc(cat.videos[k].t) + '</span></button>';
    host.innerHTML = '<div class="vk-game-bar"><button type="button" class="vk-exit">⟵ رجوع</button><h2>' + cat.name + '</h2><div class="vk-score">' + ar(cat.videos.length) + ' فيديو</div></div><div class="vk-vid-grid" id="vk-vid-grid">' + cards + '</div>' +
      '<div class="vk-player" id="vk-player" hidden><iframe id="vk-frame" title="فيديو" allow="autoplay; encrypted-media" tabindex="-1"></iframe><div class="vk-player-bar" id="vk-player-bar"><b id="vk-now"></b><span>OK إيقاف/تشغيل · ◀ ▶ السابق/التالي · ▲ ▼ تقديم/ترجيع · رجوع للقائمة</span></div></div>';
    host.querySelector(".vk-exit").onclick = closeVideos;
    vids = { cat: cat, focus: 0, onExit: false, playing: -1, barTimer: null };
    var btns = host.querySelectorAll(".vk-vid");
    for (var b = 0; b < btns.length; b++) (function (el, idx) { el.onclick = function () { vids.focus = idx; play(idx); }; })(btns[b], b);
    paintVids();
  }
  // Thumbnails load a few rows at a time (visible rows + the next two) to keep TVs fast.
  function loadThumbs() {
    var imgs = $("vk-game").querySelectorAll(".vk-vid img[data-src]"), upto = (Math.floor(vids.focus / 4) + 3) * 4;
    for (var i = 0; i < imgs.length; i++) { var b = imgs[i].parentNode, idx = +b.getAttribute("data-i"); if (idx < upto) { imgs[i].src = imgs[i].getAttribute("data-src"); imgs[i].removeAttribute("data-src"); } }
  }
  function paintVids() {
    loadThumbs();
    var btns = $("vk-game").querySelectorAll(".vk-vid");
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle("vk-focus", !vids.onExit && i === vids.focus);
    exitFocus($("vk-game"), vids.onExit);
    var f = btns[vids.focus]; if (f && !vids.onExit) { var g = $("vk-vid-grid"), top = f.offsetTop - g.offsetTop; if (top < g.scrollTop || top + f.offsetHeight > g.scrollTop + g.clientHeight) g.scrollTop = Math.max(0, top - 30); }
  }
  function showBar() { var bar = $("vk-player-bar"); if (!bar) return; bar.classList.add("show"); clearTimeout(vids.barTimer); vids.barTimer = setTimeout(function () { bar.classList.remove("show"); }, 4000); }
  function send(msg) { var f = $("vk-frame"); try { f.contentWindow.postMessage(msg, "*"); } catch (e) {} }
  function play(idx) {
    var list = vids.cat.videos; idx = (idx + list.length) % list.length; vids.playing = idx; vids.focus = idx;
    var pl = $("vk-player"), f = $("vk-frame"); pl.hidden = false;
    $("vk-now").textContent = list[idx].t;
    if (!f.getAttribute("src")) f.setAttribute("src", PLAYER_URL + "?v=" + list[idx].id);
    else send({ cmd: "load", id: list[idx].id });
    showBar();
  }
  function stopPlayer() { var pl = $("vk-player"); if (!pl || pl.hidden) return; send({ cmd: "stop" }); var f = $("vk-frame"); f.removeAttribute("src"); pl.hidden = true; vids.playing = -1; paintVids(); }
  function closeVideos() { if (!vids) return; stopPlayer(); clearTimeout(vids.barTimer); vids = null; var host = $("vk-game"); host.hidden = true; host.innerHTML = ""; document.documentElement.classList.remove("vk-playing"); paint(); }
  window.addEventListener("message", function (e) {
    var d = e.data; if (!vids || vids.playing < 0 || !d || d.vue !== "player") return;
    if (d.ev === "playing") vids.fails = 0;
    else if (d.ev === "ended") play(vids.playing + 1);
    else if (d.ev === "error") { vids.fails = (vids.fails || 0) + 1; if (vids.fails >= 5) { vids.fails = 0; stopPlayer(); toast("تعذّر تشغيل الفيديوهات الآن — تأكد من الإنترنت"); } else play(vids.playing + 1); }
  });
  function vidKey(k) {
    var playing = vids.playing >= 0;
    if (k === 27 || k === 461 || k === 8) { if (playing) stopPlayer(); else closeVideos(); return true; }
    if (playing) {
      if (k === 13) send({ cmd: "toggle" }); else if (k === 37) play(vids.playing + 1); else if (k === 39) play(vids.playing - 1);
      else if (k === 38) send({ cmd: "seek", by: 15 }); else if (k === 40) send({ cmd: "seek", by: -15 });
      showBar(); return true;
    }
    if (vids.onExit) { if (k === 40) vids.onExit = false; else if (k === 13) { closeVideos(); return true; } paintVids(); return true; }
    var n = vids.cat.videos.length, col = vids.focus % 4;
    if (k === 37 && col < 3 && vids.focus + 1 < n) vids.focus++; else if (k === 39 && col > 0) vids.focus--;
    else if (k === 40 && vids.focus + 4 < n) vids.focus += 4; else if (k === 38) { if (vids.focus >= 4) vids.focus -= 4; else vids.onExit = true; }
    else if (k === 13) { play(vids.focus); return true; }
    paintVids(); return true;
  }

  /* ---------- More games ---------- */
  function whackGame(host) {
    gameFrame(host, "اصطد الحيوان", '<div class="vk-holes" id="vk-holes"></div><div class="vk-msg" id="vk-msg">اضغط OK عندما يظهر الحيوان في الحفرة المحددة</div>');
    var holes = [], cur = 4, onExit = false, score = 0, up = -1, timer, animals = ["bunny", "bear", "chick", "frog", "cat"], grid = $("vk-holes");
    for (var i = 0; i < 9; i++) { var h = document.createElement("div"); h.className = "vk-hole"; h.innerHTML = '<div class="vk-mole"></div><div class="vk-dirt"></div>'; grid.appendChild(h); holes.push(h); }
    function paintW() { for (var i = 0; i < 9; i++) holes[i].classList.toggle("vk-focus", !onExit && i === cur); exitFocus(host, onExit); }
    function pop() {
      if (up >= 0) holes[up].classList.remove("up");
      var next; do { next = Math.floor(Math.random() * 9); } while (next === up);
      up = next; holes[up].querySelector(".vk-mole").innerHTML = art(pick(animals)); holes[up].classList.add("up");
      clearTimeout(timer); timer = setTimeout(pop, Math.max(1100, 2200 - score * 40));
    }
    function hit() {
      if (cur === up) { score++; setScore(score); holes[up].classList.add("hit"); var h = holes[up]; setTimeout(function () { h.classList.remove("hit"); }, 300); if (score % 10 === 0) celebrate(host); pop(); }
      else { holes[cur].classList.add("miss"); var m = holes[cur]; setTimeout(function () { m.classList.remove("miss"); }, 300); }
    }
    pop(); paintW();
    return { stop: function () { clearTimeout(timer); }, key: function (k) {
      if (onExit) { if (k === 40) { onExit = false; paintW(); } else if (k === 13) closeGame(); return true; }
      var col = cur % 3, r = Math.floor(cur / 3);
      if (k === 37 && col < 2) cur++; else if (k === 39 && col > 0) cur--; else if (k === 40 && r < 2) cur += 3;
      else if (k === 38) { if (r > 0) cur -= 3; else onExit = true; } else if (k === 13) hit();
      paintW(); return true;
    } };
  }
  function colorGame(host) {
    var COLORS = [{ n: "الأحمر", c: "#ff3b4e" }, { n: "الأزرق", c: "#2f80ff" }, { n: "الأخضر", c: "#2ecc55" }, { n: "الأصفر", c: "#ffd400" }, { n: "البرتقالي", c: "#ff8a1f" }, { n: "البنفسجي", c: "#9b51e0" }, { n: "الوردي", c: "#ff6fb5" }, { n: "البني", c: "#9a5b2f" }];
    gameFrame(host, "عالم الألوان", '<div class="vk-count-q" id="vk-q"></div><div class="vk-color-hero" id="vk-hero"></div><div class="vk-count-choices" id="vk-choices"></div>');
    var answer = null, buttons = [], choice = 1, onExit = false, score = 0, busy = false, shapes = ["balloon", "star", "heart"];
    function shape(kind, c) {
      if (kind === "star") return '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.5l7 .8l-5.2 4.8l1.4 7L12 17.6L5.8 21l1.4-7L2 9.3l7-.8z" fill="' + c + '"/></svg>';
      if (kind === "heart") return '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z" fill="' + c + '"/></svg>';
      return '<svg viewBox="0 0 60 90"><ellipse cx="30" cy="30" rx="26" ry="30" fill="' + c + '"/><ellipse cx="21" cy="19" rx="6" ry="9" fill="#fff" opacity=".45"/><path d="M30 60q-6 12 0 28" stroke="#fff9" stroke-width="2" fill="none"/></svg>';
    }
    function round() {
      var opts = shuffle(COLORS.slice()).slice(0, 3); answer = opts[Math.floor(Math.random() * 3)];
      $("vk-q").textContent = "أين اللون " + answer.n + "؟";
      $("vk-hero").innerHTML = '<span class="vk-color-word" style="background:' + answer.c + '">' + answer.n + '</span>';
      var ch = $("vk-choices"), sh = pick(shapes); ch.innerHTML = ""; buttons = [];
      opts.forEach(function (o, i) { var b = document.createElement("button"); b.type = "button"; b.className = "vk-num vk-color-btn"; b.innerHTML = shape(sh, o.c); b.setAttribute("data-c", o.c); b.onclick = function () { choice = i; answerIt(); }; ch.appendChild(b); buttons.push(b); });
      choice = 1; busy = false; paintC();
    }
    function paintC() { for (var i = 0; i < buttons.length; i++) buttons[i].classList.toggle("vk-focus", !onExit && i === choice); exitFocus(host, onExit); }
    function answerIt() {
      if (busy) return; var b = buttons[choice];
      if (b.getAttribute("data-c") === answer.c) { busy = true; b.classList.add("vk-right"); score++; setScore(score); sfx("right"); $("vk-q").textContent = "صح! أحسنت"; celebrate(host); setTimeout(round, 1400); }
      else { b.classList.add("vk-wrong"); sfx("wrong"); $("vk-q").textContent = "حاول مرة ثانية"; setTimeout(function () { b.classList.remove("vk-wrong"); }, 500); }
    }
    round();
    return { key: function (k) {
      if (onExit) { if (k === 40) { onExit = false; paintC(); } else if (k === 13) closeGame(); return true; }
      if (k === 37) choice = Math.min(buttons.length - 1, choice + 1); else if (k === 39) choice = Math.max(0, choice - 1);
      else if (k === 38) onExit = true; else if (k === 13) answerIt();
      paintC(); return true;
    } };
  }
  // "لعبة اليوم": a different game is highlighted every day.
  function markGameOfDay() {
    var day = Math.floor(Date.now() / 86400000), i = day % GAMES.length, row = rows[1];
    if (!row || !row[i]) return; var tag = row[i].querySelector(".vk-tile-tag"); if (tag) { tag.textContent = "لعبة اليوم ★"; row[i].classList.add("vk-today"); }
  }


  /* ---------- Soft sounds (generated, no files): gentle clap / soft "uh-oh" ---------- */
  var actx = null;
  function sfx(kind) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      actx = actx || new AC(); if (actx.state === "suspended" && actx.resume) actx.resume();
      var t = actx.currentTime, master = actx.createGain(); master.gain.value = 0.18; master.connect(actx.destination);
      if (kind === "wrong") {
        [[330, 0], [247, 0.16]].forEach(function (n) {
          var o = actx.createOscillator(), g = actx.createGain(); o.type = "triangle"; o.frequency.value = n[0];
          g.gain.setValueAtTime(0.0001, t + n[1]); g.gain.exponentialRampToValueAtTime(0.5, t + n[1] + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + 0.22);
          o.connect(g); g.connect(master); o.start(t + n[1]); o.stop(t + n[1] + 0.25);
        });
        return;
      }
      // soft applause: short filtered noise bursts + a tiny chime
      var len = Math.floor(actx.sampleRate * 0.05), buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      for (var c = 0; c < 9; c++) {
        var src = actx.createBufferSource(), f = actx.createBiquadFilter(), g2 = actx.createGain(), at = t + c * 0.07 + Math.random() * 0.03;
        src.buffer = buf; f.type = "bandpass"; f.frequency.value = 1500 + Math.random() * 900; g2.gain.value = 0.55 - c * 0.04;
        src.connect(f); f.connect(g2); g2.connect(master); src.start(at);
      }
      [[784, 0], [1047, 0.09]].forEach(function (n) {
        var o = actx.createOscillator(), g = actx.createGain(); o.type = "sine"; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t + n[1]); g.gain.exponentialRampToValueAtTime(0.25, t + n[1] + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + 0.35);
        o.connect(g); g.connect(master); o.start(t + n[1]); o.stop(t + n[1] + 0.4);
      });
    } catch (e) {}
  }

  /* ---------- Learn & play: generic 3-choice quiz ---------- */
  function quizGame(host, title, makeRound) {
    gameFrame(host, title, '<div class="vk-count-q vk-quiz-q" id="vk-q"></div><div class="vk-quiz-hero" id="vk-hero"></div><div class="vk-count-choices" id="vk-choices"></div>');
    var cur = null, buttons = [], choice = 1, onExit = false, score = 0, busy = false;
    function round() {
      cur = makeRound(); $("vk-q").textContent = cur.q; $("vk-hero").innerHTML = cur.hero || "";
      var ch = $("vk-choices"); ch.innerHTML = ""; buttons = [];
      cur.options.forEach(function (o, i) { var b = document.createElement("button"); b.type = "button"; b.className = "vk-num vk-quiz-btn"; b.innerHTML = o; b.onclick = function () { choice = i; answerIt(); }; ch.appendChild(b); buttons.push(b); });
      choice = 1; busy = false; paintQ();
    }
    function paintQ() { for (var i = 0; i < buttons.length; i++) buttons[i].classList.toggle("vk-focus", !onExit && i === choice); exitFocus(host, onExit); }
    function answerIt() {
      if (busy) return; var b = buttons[choice];
      if (choice === cur.answer) { busy = true; b.classList.add("vk-right"); score++; setScore(score); sfx("right"); $("vk-q").textContent = cur.praise || "صح! أحسنت"; if (score % 5 === 0) celebrate(host); setTimeout(function () { if ($("vk-q")) round(); }, 1600); }
      else { b.classList.add("vk-wrong"); sfx("wrong"); $("vk-q").textContent = "حاول مرة ثانية"; setTimeout(function () { b.classList.remove("vk-wrong"); var q = $("vk-q"); if (q) q.textContent = cur.q; }, 900); }
    }
    round();
    return { key: function (k) {
      if (onExit) { if (k === 40) { onExit = false; paintQ(); } else if (k === 13) closeGame(); return true; }
      if (k === 37) choice = Math.min(buttons.length - 1, choice + 1); else if (k === 39) choice = Math.max(0, choice - 1);
      else if (k === 38) onExit = true; else if (k === 13) answerIt();
      paintQ(); return true;
    } };
  }
  function threeOptions(correct, pool) {
    var opts = [correct]; var others = shuffle(pool.filter(function (x) { return x !== correct; }));
    while (opts.length < 3 && others.length) opts.push(others.shift());
    shuffle(opts); return { opts: opts, answer: opts.indexOf(correct) };
  }
  // Short, well-known verses; the missing word is the last word.
  var AYAT = [
    { s: "الفاتحة", a: "الْحَمْدُ لِلَّهِ رَبِّ", w: "الْعَالَمِينَ" },
    { s: "الفاتحة", a: "الرَّحْمَٰنِ", w: "الرَّحِيمِ" },
    { s: "الفاتحة", a: "مَالِكِ يَوْمِ", w: "الدِّينِ" },
    { s: "الفاتحة", a: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ", w: "نَسْتَعِينُ" },
    { s: "الإخلاص", a: "قُلْ هُوَ اللَّهُ", w: "أَحَدٌ" },
    { s: "الإخلاص", a: "اللَّهُ", w: "الصَّمَدُ" },
    { s: "الإخلاص", a: "لَمْ يَلِدْ وَلَمْ", w: "يُولَدْ" },
    { s: "الفلق", a: "قُلْ أَعُوذُ بِرَبِّ", w: "الْفَلَقِ" },
    { s: "الناس", a: "مَلِكِ", w: "النَّاسِ" },
    { s: "الكوثر", a: "إِنَّا أَعْطَيْنَاكَ", w: "الْكَوْثَرَ" },
    { s: "الكوثر", a: "فَصَلِّ لِرَبِّكَ", w: "وَانْحَرْ" },
    { s: "العصر", a: "إِنَّ الْإِنسَانَ لَفِي", w: "خُسْرٍ" }
  ];
  function ayahGame(host) {
    var words = AYAT.map(function (x) { return x.w; }), last = -1;
    return quizGame(host, "أكمل الآية", function () {
      var i; do { i = Math.floor(Math.random() * AYAT.length); } while (i === last); last = i;
      var x = AYAT[i], o = threeOptions(x.w, words);
      return { q: "اختر الكلمة التي تكمل الآية", hero: '<div class="vk-ayah">' + x.a + ' <span class="vk-blank">…</span></div><div class="vk-ayah-src">سورة ' + x.s + '</div>', options: o.opts.map(function (w) { return '<span class="vk-word">' + w + '</span>'; }), answer: o.answer, praise: "أحسنت! «" + x.a + " " + x.w + "»" };
    });
  }
  function mathGame(host) {
    var animals = ["bunny", "bear", "chick", "fish", "frog", "cat"];
    return quizGame(host, "حساب ممتع", function () {
      var plus = Math.random() < 0.65, a, b, r, an = pick(animals);
      if (plus) { a = 1 + Math.floor(Math.random() * 5); b = 1 + Math.floor(Math.random() * 4); r = a + b; }
      else { a = 3 + Math.floor(Math.random() * 6); b = 1 + Math.floor(Math.random() * (a - 1)); r = a - b; }
      var pool = []; for (var n = Math.max(0, r - 3); n <= r + 3; n++) pool.push(n);
      var o = threeOptions(r, pool), pics = "";
      for (var k = 0; k < a; k++) pics += '<span class="vk-mini' + (!plus && k >= a - b ? ' vk-gone' : '') + '">' + art(an) + '</span>';
      if (plus) { pics += '<b class="vk-op">+</b>'; for (var m = 0; m < b; m++) pics += '<span class="vk-mini">' + art(an) + '</span>'; }
      return { q: "كم يساوي؟", hero: '<div class="vk-eq">' + ar(a) + (plus ? " + " : " − ") + ar(b) + " = ؟</div><div class=\"vk-pics\">" + pics + "</div>", options: o.opts.map(function (n) { return ar(n); }), answer: o.answer };
    });
  }
  var LETTERS = [{ a: "bunny", w: "أرنب", l: "أ" }, { a: "bear", w: "دب", l: "د" }, { a: "chick", w: "كتكوت", l: "ك" }, { a: "fish", w: "سمكة", l: "س" }, { a: "frog", w: "ضفدع", l: "ض" }, { a: "cat", w: "قطة", l: "ق" }, { a: "rocket", w: "صاروخ", l: "ص" }, { a: "sun", w: "شمس", l: "ش" }];
  function letterGame(host) {
    var all = LETTERS.map(function (x) { return x.l; }).concat(["ب", "ت", "م", "ن", "ر", "ف"]), last = -1;
    return quizGame(host, "أول حرف", function () {
      var i; do { i = Math.floor(Math.random() * LETTERS.length); } while (i === last); last = i;
      var x = LETTERS[i], o = threeOptions(x.l, all);
      return { q: "بأي حرف يبدأ اسم " + x.w + "؟", hero: '<div class="vk-letter-art">' + art(x.a) + '</div>', options: o.opts, answer: o.answer, praise: "صح! " + x.w + " يبدأ بحرف " + x.l };
    });
  }

  /* ---------- Parental lock: 4-digit PIN + one-time 8-digit recovery code ---------- */
  var LOCK_KEY = "vue-kids-lock-v1", pad = null;
  function hash(text) { var h1 = 0x811c9dc5, h2 = 0x01000193; for (var i = 0; i < text.length; i++) { var c = text.charCodeAt(i); h1 = Math.imul ? Math.imul(h1 ^ c, 16777619) >>> 0 : ((h1 ^ c) * 16777619) >>> 0; h2 = Math.imul ? Math.imul(h2 + c, 2246822519) >>> 0 : ((h2 + c) * 2246822519) >>> 0; } return h1.toString(16) + h2.toString(16); }
  function slow(text, salt) { var h = text + "|" + salt; for (var i = 0; i < 2000; i++) h = hash(h + i); return h; }
  function readLock() { try { var v = JSON.parse(localStorage.getItem(LOCK_KEY) || "null"); return v && v.pin ? v : null; } catch (e) { return null; } }
  function writeLock(v) { try { if (v) localStorage.setItem(LOCK_KEY, JSON.stringify(v)); else localStorage.removeItem(LOCK_KEY); } catch (e) {} homeGuard(!!v); }
  function newSalt() { return String(Date.now()) + Math.random().toString(36).slice(2); }
  function makeRecovery() { var s = ""; for (var i = 0; i < 8; i++) s += Math.floor(Math.random() * 10); return s; }
  function isLocked() { return !!readLock(); }

  var KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "del", "0", "ok"];
  function openPad(opts) {
    // opts: {title, sub, length, onDone(value) -> true to close / string error, extra:{label, run}}
    var host = $("vk-pad"); if (!host) return;
    pad = { opts: opts, value: "", focus: 0, extraFocus: false };
    host.hidden = false; document.documentElement.classList.add("vk-playing");
    var keys = ""; for (var i = 0; i < KEYS.length; i++) keys += '<button type="button" class="vk-key" data-k="' + KEYS[i] + '">' + (KEYS[i] === "del" ? "مسح" : KEYS[i] === "ok" ? "تم" : ar(KEYS[i])) + '</button>';
    host.innerHTML = '<div class="vk-pad-card"><div class="vk-pad-lock"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="3" fill="#ffd93b"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="#ffd93b" stroke-width="2.4" fill="none"/><circle cx="12" cy="15.5" r="1.8" fill="#3b2a8f"/></svg></div><h2 id="vk-pad-title"></h2><p id="vk-pad-sub"></p><div class="vk-dots" id="vk-dots"></div><p class="vk-pad-err" id="vk-pad-err"></p><div class="vk-keys">' + keys + '</div>' + (opts.extra ? '<button type="button" class="vk-pad-extra" id="vk-pad-extra">' + opts.extra.label + '</button>' : '') + '<div class="vk-pad-hint">أزرار الأرقام في الريموت تعمل أيضًا · زر الرجوع للإلغاء</div></div>';
    var btns = host.querySelectorAll(".vk-key");
    for (var j = 0; j < btns.length; j++) (function (b, idx) { b.onclick = function () { pad.focus = idx; pad.extraFocus = false; press(KEYS[idx]); }; })(btns[j], j);
    if (opts.extra) $("vk-pad-extra").onclick = function () { opts.extra.run(); };
    renderPad();
  }
  function renderPad() {
    if (!pad) return; var o = pad.opts, dots = "";
    $("vk-pad-title").textContent = o.title; $("vk-pad-sub").textContent = o.sub || "";
    for (var i = 0; i < o.length; i++) dots += '<i class="' + (i < pad.value.length ? "on" : "") + '"></i>';
    $("vk-dots").innerHTML = dots; $("vk-dots").className = "vk-dots" + (o.length > 4 ? " long" : "");
    var btns = $("vk-pad").querySelectorAll(".vk-key");
    for (var j = 0; j < btns.length; j++) btns[j].classList.toggle("vk-focus", !pad.extraFocus && j === pad.focus);
    var ex = $("vk-pad-extra"); if (ex) ex.classList.toggle("vk-focus", pad.extraFocus);
  }
  function padError(msg) { var e = $("vk-pad-err"); if (e) e.textContent = msg; var c = $("vk-pad").querySelector(".vk-pad-card"); c.classList.remove("vk-shake"); void c.offsetWidth; c.classList.add("vk-shake"); }
  function closePad() { pad = null; var host = $("vk-pad"); host.hidden = true; host.innerHTML = ""; if (!game) document.documentElement.classList.remove("vk-playing"); paint(); }
  function press(k) {
    if (!pad) return;
    if (k === "del") { pad.value = pad.value.slice(0, -1); renderPad(); return; }
    if (k === "ok") { if (pad.value.length === pad.opts.length) submit(); return; }
    if (pad.value.length >= pad.opts.length) return;
    pad.value += k; $("vk-pad-err").textContent = ""; renderPad();
    if (pad.value.length === pad.opts.length) setTimeout(submit, 180);
  }
  function submit() {
    if (!pad) return; var v = pad.value, res = pad.opts.onDone(v);
    if (res === true) return;
    if (typeof res === "string") { pad.value = ""; renderPad(); padError(res); }
  }
  function padKey(k) {
    if (pad.info) { if (k === 13 || k === 27 || k === 461 || k === 8) { var d = pad.opts.onCancel; closePad(); if (d) d(); } return true; }
    if (k === 27 || k === 461 || k === 8) { var c = pad.opts.onCancel; closePad(); if (c) c(); return true; }
    if (k >= 48 && k <= 57) { press(String(k - 48)); return true; }
    if (k >= 96 && k <= 105) { press(String(k - 96)); return true; }
    if (pad.extraFocus) { if (k === 38) { pad.extraFocus = false; pad.focus = 10; } else if (k === 13) pad.opts.extra.run(); renderPad(); return true; }
    var col = pad.focus % 3, r = Math.floor(pad.focus / 3);
    if (k === 37 && col < 2) pad.focus++; else if (k === 39 && col > 0) pad.focus--;
    else if (k === 38 && r > 0) pad.focus -= 3; else if (k === 40) { if (r < 3) pad.focus += 3; else if (pad.opts.extra) pad.extraFocus = true; }
    else if (k === 13) { press(KEYS[pad.focus]); return true; }
    renderPad(); return true;
  }

  var attempts = 0, blockedUntil = 0;
  function setupLock(done) {
    var first = "";
    openPad({ title: "تفعيل قفل ولي الأمر", sub: "اختر رمزًا سريًا من ٤ أرقام", length: 4, onDone: function (v) {
      if (!first) { first = v; pad.value = ""; pad.opts.title = "أكّد الرمز"; pad.opts.sub = "أدخل نفس الرمز مرة ثانية"; renderPad(); return; }
      if (v !== first) { first = ""; pad.opts.title = "تفعيل قفل ولي الأمر"; pad.opts.sub = "اختر رمزًا سريًا من ٤ أرقام"; return "الرمزان غير متطابقين، ابدأ من جديد"; }
      var rec = makeRecovery(), salt = newSalt();
      writeLock({ pin: slow(v, salt), rec: slow(rec, salt), salt: salt, at: Date.now() });
      showRecovery(rec, done); return true;
    } });
  }
  function showRecovery(rec, done) {
    closePad();
    var host = $("vk-pad"); host.hidden = false; document.documentElement.classList.add("vk-playing");
    pad = { opts: { length: 0, onDone: function () {}, onCancel: done }, value: "", focus: 0, info: true };
    host.innerHTML = '<div class="vk-pad-card vk-rec"><h2>تم تفعيل القفل</h2><p>هذا <b>رمز الاستعادة</b> — يُعرض مرة واحدة فقط. صوّره بجوالك واحفظه.<br>تحتاجه إذا نسيت الرمز السري.</p><div class="vk-rec-code" dir="ltr"><bdi>' + rec.slice(0, 4) + '</bdi> <bdi>' + rec.slice(4) + '</bdi></div>' + (window.AndroidTV ? '<p class="vk-rec-tip">للخروج من عالم الأطفال: أدخل <b>الرمز السري</b>، أو اضغط زر <b>الهوم</b> في الريموت <b>١٠ مرات متتالية</b>.</p>' : '') + '<button type="button" class="vk-pad-extra vk-focus" id="vk-rec-ok">حفظته، متابعة</button></div>';
    $("vk-rec-ok").onclick = function () { closePad(); if (done) done(); };
  }
  function askPin(title, onOk) {
    var lock = readLock(); if (!lock) { onOk(); return; }
    openPad({ title: title, sub: "أدخل رمز ولي الأمر", length: 4,
      extra: { label: "نسيت الرمز؟", run: function () { closePad(); recover(onOk); } },
      onDone: function (v) {
        var now = Date.now(); if (now < blockedUntil) return "محاولات كثيرة — انتظر " + ar(Math.ceil((blockedUntil - now) / 1000)) + " ثانية";
        if (slow(v, lock.salt) === lock.pin) { attempts = 0; closePad(); onOk(); return true; }
        attempts++; if (attempts >= 5) { attempts = 0; blockedUntil = now + 60000; return "محاولات كثيرة — انتظر دقيقة"; }
        return "الرمز غير صحيح";
      } });
  }
  function recover(onOk) {
    var lock = readLock(); if (!lock) { onOk(); return; }
    openPad({ title: "استعادة القفل", sub: "أدخل رمز الاستعادة المكوّن من ٨ أرقام الذي صوّرته عند التفعيل", length: 8, onDone: function (v) {
      var now = Date.now(); if (now < blockedUntil) return "محاولات كثيرة — انتظر " + ar(Math.ceil((blockedUntil - now) / 1000)) + " ثانية";
      if (slow(v, lock.salt) === lock.rec) { attempts = 0; writeLock(null); closePad(); toast("تم إلغاء القفل — اختر رمزًا جديدًا"); setupLock(onOk); return true; }
      attempts++; if (attempts >= 5) { attempts = 0; blockedUntil = now + 300000; return "محاولات كثيرة — انتظر ٥ دقائق"; }
      return "رمز الاستعادة غير صحيح";
    } });
  }
  function lockChipLabel() { return isLocked() ? "القفل مفعّل" : "تفعيل قفل ولي الأمر"; }
  function refreshChip() { var c = $("vk-lock-chip"); if (c) { c.querySelector("span").textContent = lockChipLabel(); c.classList.toggle("on", isLocked()); } }
  function chipAction() {
    if (!isLocked()) { setupLock(refreshChip); return; }
    askPin("إيقاف القفل", function () { writeLock(null); refreshChip(); toast("تم إيقاف قفل ولي الأمر"); });
  }

  /* ---------- Public API used by vue-modes.js ---------- */
  window.VUE_KIDS = {
    key: function (k) {
      if (pad) return padKey(k);
      if (vids) return vidKey(k);
      if (game) {
        if (k === 27 || k === 461 || k === 8) { closeGame(); return true; }
        return game.key(k);
      }
      // Back on the Kids home: go to the general mode (the parent PIN is asked when the lock is on).
      if ((k === 27 || k === 461 || k === 8) && typeof window.VUE_MODES_GO === "function") { window.VUE_MODES_GO("general"); return true; }
      return homeKey(k);
    },
    isGameOpen: function () { return !!game || !!pad || !!vids; },
    // Called by vue-modes.js before leaving Kids for another mode.
    // Android: Home (or an app button) was pressed while Kids is locked. Ask for the PIN; if it is
    // right, unlock and go to the TV home screen.
    onHomeKey: function () {
      var tv = window.AndroidTV, goHome = function () { homeGuard(false); try { if (tv && tv.goHomeUnlocked) tv.goHomeUnlocked(); } catch (e) {} };
      if (!isLocked()) return;   // not locked: just stay in Kids (Home needs 10 presses, handled natively)
      if (pad) return;
      if (game) try { closeGame(); } catch (e) {}
      askPin("الخروج من عالم الأطفال", goHome);
    },
    guardExit: function (go) { var leave = function () { homeGuard(false); kidsActive(false); go(); }; if (!isLocked()) { leave(); return; } askPin("الخروج من عالم الأطفال", leave); }
  };
  // Android: route remote keys to the lock-service card while it is open.
  function hookSvcKeys() {
    var orig = window.VUE_REMOTE_KEY; if (typeof orig !== "function" || orig._vkSvc) return;
    var w = function (type, code) { if (window.__vkSvcKey) { if (type === "keydown") window.__vkSvcKey(+code); return "kids-svc"; } return orig.apply(this, arguments); };
    w._vkSvc = true; w._vueNews = orig._vueNews; w._vueBrand = orig._vueBrand; window.VUE_REMOTE_KEY = w;
  }
  setTimeout(hookSvcKeys, 1500); setTimeout(hookSvcKeys, 4000);
  // The page calls VUE_KIDS_BUILD right after <section id="kids-view">, so the Kids world is the first thing drawn.
  window.VUE_KIDS_BUILD = build;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
