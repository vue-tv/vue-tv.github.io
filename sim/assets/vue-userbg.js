/* «خلفيتك من جوالك» — a small photo icon beside «اختر مودك». OK opens a panel with a QR code and a
   short link; the phone opens it on the same Wi-Fi, picks a photo, and it becomes the dimmed home
   background at once (the TV crops it around faces). «رجّع الصور الأصلية» brings the moving photos back.
   Android TV only (the TV runs the tiny upload page itself; the photo stays inside the home network). ES5. */
(function () {
  "use strict";
  var A = window.AndroidTV;
  if (!A || typeof A.startBgServer !== "function" || window.VUE_CAR || window.VUE_MODE === "kids") return;
  function call(fn) { try { return A[fn].apply(A, Array.prototype.slice.call(arguments, 1)); } catch (e) { return undefined; } }

  var css = document.createElement("style"); css.id = "vue-userbg-css";
  css.textContent =
    "#vub-icon{position:absolute;top:50%;left:calc(100% + 12px);margin-top:-24px;width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.08);border:1px solid #ffffff38;cursor:pointer;opacity:.85;z-index:5}" +
    "#vub-icon svg{width:26px;height:26px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}" +
    "#vub-icon.focused{opacity:1;background:#31d7ff;border-color:#fff;box-shadow:0 0 0 3px #31d7ff66}#vub-icon.focused svg{stroke:#04121a}" +
    "#vub-layer,#vub-layer2{position:absolute;inset:0;background-size:cover;background-position:center;display:none;pointer-events:none;transition:opacity 1.6s ease}" +
    "html.vub-on #vub-layer,html.vub-on #vub-layer2{display:block}#vub-layer2{opacity:0}" +
    "#vub-panel{position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:120;display:flex;align-items:center;justify-content:center;background:rgba(3,6,18,.78);direction:rtl;font-family:'Thmanyah Sans',sans-serif;color:#fff}" +
    "#vub-panel .vub-card{display:flex;gap:44px;align-items:center;width:1180px;padding:44px 48px;border-radius:30px;background:linear-gradient(160deg,#18204d,#0f1433);border:1px solid #ffffff2e;box-shadow:0 30px 80px #000c}" +
    "#vub-panel .vub-qr{flex:none;width:300px;height:300px;border-radius:22px;background:#fff;display:flex;align-items:center;justify-content:center}" +
    "#vub-panel .vub-qr img{width:276px;height:276px;image-rendering:pixelated}" +
    "#vub-panel h2{margin:0 0 10px;font-size:40px}#vub-panel p{margin:6px 0;font-size:24px;color:#c9d2ff;line-height:1.6}" +
    "#vub-panel .vub-url{direction:ltr;text-align:right;font:700 40px 'Thmanyah Sans',sans-serif;color:#3ee0ff;margin:10px 0 6px;letter-spacing:.5px}" +
    "#vub-panel .vub-status{min-height:38px;font-size:26px;color:#ffd57a;margin-top:12px}" +
    "#vub-panel .vub-btns{display:flex;gap:14px;margin-top:20px}" +
    "#vub-panel .vub-btns button{height:62px;padding:0 30px;border:0;border-radius:16px;background:rgba(255,255,255,.1);color:#fff;font:700 24px 'Thmanyah Sans',sans-serif}" +
    "#vub-panel .vub-btns button.on{background:linear-gradient(90deg,#3ee0ff,#8b5cf6);color:#0b0d2e;box-shadow:0 0 0 3px #ffffff88}";
  document.head.appendChild(css);

  // ---- the background layer, just above the moving photos ----
  // Up to two photos from the phone; with two they take turns every 20 s (soft fade, no blink).
  var layer = document.createElement("div"); layer.id = "vub-layer";
  var layer2 = document.createElement("div"); layer2.id = "vub-layer2";
  var pics = [], picIdx = 0, front = layer, rot = 0;
  function placeLayer() {
    var walls = document.querySelectorAll(".wall"), last = walls[walls.length - 1];
    if (!last || layer.parentNode === last.parentNode) return !!last;
    last.parentNode.insertBefore(layer, last.nextSibling);
    last.parentNode.insertBefore(layer2, layer.nextSibling);
    layer.style.zIndex = layer2.style.zIndex = "2";   // above the moving photos (same level, later in the page), still under #home (z 2, comes after)
    return true;
  }
  function bg(url) { return "linear-gradient(rgba(5,9,22,.48),rgba(5,9,22,.62)),url(" + url + ")"; }
  function apply(list) {
    clearInterval(rot); pics = (list || []).filter(Boolean); picIdx = 0;
    if (!pics.length) { document.documentElement.classList.remove("vub-on"); layer.style.backgroundImage = layer2.style.backgroundImage = ""; return; }
    placeLayer();
    layer.style.backgroundImage = bg(pics[0]); layer2.style.opacity = "0"; front = layer;
    document.documentElement.classList.add("vub-on");
    if (pics.length > 1) rot = setInterval(function () {
      picIdx = (picIdx + 1) % pics.length;
      if (front === layer) { layer2.style.backgroundImage = bg(pics[picIdx]); layer2.style.opacity = "1"; front = layer2; }
      else { layer.style.backgroundImage = bg(pics[picIdx]); layer2.style.opacity = "0"; front = layer; }
    }, 20000);
  }
  function userPics() { return [call("getUserBg"), typeof A.getUserBg2 === "function" ? call("getUserBg2") : ""]; }
  if (call("hasUserBg")) setTimeout(function () { apply(userPics()); }, 300);

  // ---- the icon beside «اختر مودك» ----
  var icon = document.createElement("div"); icon.id = "vub-icon"; icon.setAttribute("role", "button"); icon.setAttribute("aria-label", "خلفيتك من جوالك");
  icon.innerHTML = '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="15" height="13" rx="2.5"/><circle cx="8" cy="9.5" r="1.4"/><path d="M3.5 16l4.2-4.2 3.3 3.3 2.2-2.2 4.3 4.3"/><path d="M20 2.5v5M17.5 5h5"/></svg>';
  icon.onclick = function () { openPanel(); };
  function placeIcon() {
    var picker = document.getElementById("vue-mode-picker");
    if (picker && icon.parentNode !== picker) picker.appendChild(icon);
  }
  placeIcon(); setTimeout(placeIcon, 800); setTimeout(placeIcon, 3000); setInterval(placeIcon, 15000);
  var iconFocus = false;
  function setIconFocus(on) {
    iconFocus = on; icon.classList.toggle("focused", on);
    var t = document.getElementById("system-switch"); if (t) t.classList.toggle("focused", !on);
  }

  // ---- the panel ----
  var panel = null, stopTimer = null;
  function loadQr(cb) {
    if (window.qrcode) { cb(); return; }
    var s = document.createElement("script"); s.src = "assets/qrcode.min.js"; s.onload = cb; s.onerror = cb; document.head.appendChild(s);
  }
  function status(t) { if (panel) panel.host.querySelector(".vub-status").textContent = t || ""; }
  function paintBtns() { if (!panel) return; for (var i = 0; i < panel.btns.length; i++) panel.btns[i].classList.toggle("on", i === panel.idx); }
  function openPanel() {
    if (panel) return;
    setIconFocus(false);
    var url = call("startBgServer") || "";
    var host = document.createElement("div"); host.id = "vub-panel";
    var has = !!call("hasUserBg");
    host.innerHTML = '<div class="vub-card"><div class="vub-qr"></div><div style="flex:1">' +
      "<h2>خلفيتك من جوالك</h2>" +
      (url ? "<p>١. خلّ جوالك على نفس الواي فاي حق التلفزيون</p><p>٢. صوّر الرمز بكاميرا الجوال، أو اكتب الرابط:</p>" +
        '<div class="vub-url">' + url.replace("http://", "") + "</div><p>٣. اختر «خلفية الواجهة» (صورتين تتبدل) أو «شاشة التوقف» (لين ٣ صور ببرواز)</p><p style=\"font-size:17px;opacity:.75\">🔒 الرمز خاص بهذا التلفزيون ويتغير كل مرة</p>"
        : "<p>التلفزيون مو متصل بشبكة البيت الحين. وصّله بالواي فاي وجرّب مرة ثانية.</p>") +
      '<div class="vub-status"></div><div class="vub-btns">' +
      (has ? '<button type="button" data-a="reset">رجّع الصور الأصلية</button>' : "") +
      '<button type="button" data-a="close">إغلاق</button></div></div></div>';
    (document.getElementById("home") || document.body).appendChild(host);
    var btns = host.querySelectorAll("button");
    panel = { host: host, btns: btns, idx: btns.length - 1 };
    for (var i = 0; i < btns.length; i++) (function (b) { b.onclick = function () { action(b.getAttribute("data-a")); }; })(btns[i]);
    paintBtns();
    if (url) loadQr(function () {
      if (!window.qrcode || !panel) return;
      try { var q = window.qrcode(0, "M"); q.addData(url); q.make(); panel.host.querySelector(".vub-qr").innerHTML = '<img alt="" src="' + q.createDataURL(8, 2) + '">'; } catch (e) {}
    });
    clearTimeout(stopTimer); stopTimer = setTimeout(closePanel, 10 * 60 * 1000);   // the upload page closes by itself after 10 min
    if (typeof window.resetIdle === "function") try { window.resetIdle(); } catch (e) {}
  }
  function closePanel() {
    clearTimeout(stopTimer); call("stopBgServer");
    if (panel && panel.host.parentNode) panel.host.parentNode.removeChild(panel.host);
    panel = null;
    if (typeof window.resetIdle === "function") try { window.resetIdle(); } catch (e) {}
  }
  function action(a) {
    if (a === "close") { closePanel(); return; }
    if (a === "reset") { call("clearUserBg"); apply(""); status("رجعت الصور الأصلية ✓"); setTimeout(closePanel, 1500); }
  }
  window.VUE_BG_RECEIVED = function (ok) {
    if (!ok) { status("ما قدرت أفتح الصورة، جرّب صورة ثانية"); return; }
    apply(userPics());
    status("وصلت الصورة ✓ · تقدر ترسل الصورة الثانية من نفس الصفحة");
    clearTimeout(stopTimer); stopTimer = setTimeout(closePanel, 3 * 60 * 1000);
  };

  // ---- remote ----
  function key(k) {
    if (panel) {
      if (k === 27 || k === 461 || k === 8) closePanel();
      else if (k === 37 && panel.idx + 1 < panel.btns.length) panel.idx++;       // RTL: ◀ moves to the next button
      else if (k === 39 && panel.idx > 0) panel.idx--;
      else if (k === 13) action(panel.btns[panel.idx].getAttribute("data-a"));
      paintBtns(); return true;
    }
    if (window.idleSaverActive) return false;
    var cp = document.getElementById("city-picker"); if (cp && /(^|\s)open(\s|$)/.test(cp.className)) return false;
    if (iconFocus) {
      if (k === 13) { openPanel(); return true; }
      if (k === 37 || k === 27 || k === 461 || k === 8) { setIconFocus(false); return true; }
      if (k === 40) { setIconFocus(false); return false; }   // the page moves down from «اختر مودك»
      return true;
    }
    var trig = document.getElementById("system-switch"), menu = document.getElementById("vue-mode-menu");
    if (k === 39 && trig && trig.classList.contains("focused") && !(menu && menu.classList.contains("open")) && icon.parentNode) { setIconFocus(true); return true; }
    return false;
  }
  window.addEventListener("keydown", function (e) {
    if (!key(e.keyCode || e.which)) return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
  }, true);
  function hook() {
    var orig = window.VUE_REMOTE_KEY; if (typeof orig !== "function" || orig._vub) return;
    var w = function (type, code) { if (type === "keydown" && key(+code)) return "userbg"; return orig.apply(this, arguments); };
    w._vub = true; window.VUE_REMOTE_KEY = w;
  }
  hook(); setTimeout(hook, 1600); setTimeout(hook, 4000);
  window.VUE_USERBG = { open: openPanel, close: closePanel };
})();
