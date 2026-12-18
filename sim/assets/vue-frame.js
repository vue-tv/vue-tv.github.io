/* VUE · «برواز» screensaver: a framed picture (a painting from the VUE site, or the user's own photos from
   the phone) on a soft gallery wall, gently moving so the screen never looks frozen, with the clock,
   prayer times and adhkar under it (each can be turned off). Settings ⚙ → «شاشة التوقف: برواز». */
(function () {
  "use strict";
  if (window.VUE_FRAME || window.VUE_CAR) return;
  var A = window.AndroidTV || null;
  var SITE = "https://vue-tv.github.io/assets/content/frames/";
  var PAINTINGS = window.VUE_FRAME_PAINTINGS || [];   // [{f:"f-1.jpg", t:"name"}], filled from the site list
  var KEY = "vue-frame";
  // calm views that ship inside the app (work offline, no download)
  var BUILTIN = [["abha-asir", "أبها"], ["diriyah-turaif", "الدرعية"], ["alula-elephant-rock", "العلا"], ["riyadh-kingdom-centre", "الرياض"], ["saudi-jeddah-corniche-2", "كورنيش جدة"], ["jeddah-albalad", "جدة البلد"]]
    .map(function (b) { return { f: "assets/backgrounds/" + b[0] + ".jpg", t: b[1] }; });
  var exitCb = null;

  function call(fn) { try { return A && typeof A[fn] === "function" ? A[fn].apply(A, Array.prototype.slice.call(arguments, 1)) : undefined; } catch (e) { return undefined; } }
  function conf() {
    var c = {}; try { c = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
    return { on: !!c.on, src: c.src || "all", clock: c.clock !== false, prayer: c.prayer !== false, adhkar: c.adhkar !== false };
  }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }

  // the painting list lives on the site (new paintings without an app update); kept on the TV for offline use
  try { var kept = JSON.parse(localStorage.getItem("vue-frame-list") || "null"); if (kept && kept.length) PAINTINGS = kept; } catch (e) {}
  function refreshList() {
    try {
      var x = new XMLHttpRequest(); x.open("GET", SITE + "list.json?d=" + Math.floor(Date.now() / 864e5));
      x.onload = function () { try { var d = JSON.parse(x.responseText); if (d && d.length) { PAINTINGS = d; localStorage.setItem("vue-frame-list", JSON.stringify(d)); } } catch (e) {} };
      x.send();
    } catch (e) {}
  }
  setTimeout(refreshList, 6000);

  var ADHKAR = [
    "سبحان الله وبحمده، سبحان الله العظيم",
    "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير",
    "اللهم صلِّ وسلم على نبينا محمد",
    "أستغفر الله العظيم وأتوب إليه",
    "لا حول ولا قوة إلا بالله",
    "سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر",
    "حسبي الله لا إله إلا هو، عليه توكلت وهو رب العرش العظيم",
    "رضيت بالله ربًا، وبالإسلام دينًا، وبمحمد ﷺ نبيًا",
    "اللهم إني أسألك العفو والعافية في الدنيا والآخرة",
    "يا حي يا قيوم برحمتك أستغيث، أصلح لي شأني كله"
  ];

  var css = document.createElement("style"); css.id = "vue-frame-css";
  css.textContent =
    "#vf{position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:40;display:none;overflow:hidden;" +
      "background:radial-gradient(ellipse 70% 60% at 50% 32%,#2a2420 0%,#15110e 55%,#0a0807 100%);font-family:inherit;color:#f3ead8}" +
    "html.vf-on #idle-saver.open #vf{display:block}" +
    "html.vf-on #idle-saver.open>*:not(#vf):not(video){visibility:hidden!important}" +
    "#vf .vf-light{display:none}" +
    // full screen picture, dimmed and calm (explicit left/top/right/bottom — older TV WebViews ignore `inset`)
    "#vf .vf-frame{position:absolute;left:0;top:0;right:0;bottom:0;padding:0;background:none;box-shadow:none}" +
    "#vf .vf-mat{position:absolute;left:0;top:0;right:0;bottom:0;padding:0;background:none;box-shadow:none}" +
    "#vf .vf-pic{position:absolute;left:0;top:0;right:0;bottom:0;overflow:hidden;background:#05070c}" +
    "#vf .vf-pic:after{content:'';position:absolute;left:0;top:0;right:0;bottom:0;z-index:3;pointer-events:none;" +
      "background:radial-gradient(ellipse 85% 80% at 50% 42%,rgba(0,0,0,0) 48%,rgba(0,0,0,.5) 100%),linear-gradient(180deg,rgba(0,0,0,.22) 0%,rgba(0,0,0,0) 24%,rgba(0,0,0,0) 56%,rgba(0,0,0,.6) 100%)}" +
    "#vf .vf-edge{position:absolute;left:26px;top:26px;right:26px;bottom:26px;z-index:4;pointer-events:none;border:2px solid rgba(214,180,110,.5)}" +
    "#vf .vf-edge:before{content:'';position:absolute;left:9px;top:9px;right:9px;bottom:9px;border:1px solid rgba(214,180,110,.26)}" +
    "#vf .vf-edge i{position:absolute;width:46px;height:46px;border:2px solid rgba(232,200,130,.68)}" +
    "#vf .vf-edge i:nth-child(1){top:-8px;right:-8px;border-left:0;border-bottom:0}#vf .vf-edge i:nth-child(2){top:-8px;left:-8px;border-right:0;border-bottom:0}" +
    "#vf .vf-edge i:nth-child(3){bottom:-8px;right:-8px;border-left:0;border-top:0}#vf .vf-edge i:nth-child(4){bottom:-8px;left:-8px;border-right:0;border-top:0}" +
    "#vf .vf-back{position:absolute;left:-40px;top:-40px;right:-40px;bottom:-40px;background-size:cover;background-position:center;filter:blur(30px) brightness(.4);opacity:0;transition:opacity 2s ease}" +
    "#vf .vf-back.on{opacity:1}" +
    // the picture fills the screen and very slowly breathes (zoom in/out) so the panel never stays perfectly still
    "#vf .vf-img{position:absolute;left:0;top:0;width:100%;height:100%;background-size:cover;background-position:center 42%;background-repeat:no-repeat;opacity:0;transition:opacity 2s ease;filter:brightness(.72) saturate(.95);" +
      "animation:vfDrift 110s ease-in-out infinite alternate;will-change:transform}" +
    "#vf .vf-img.on{opacity:1}#vf .vf-img.tall{background-size:contain;background-position:center}" +
    "@keyframes vfDrift{0%{transform:scale(1.05) translate(0,0)}100%{transform:scale(1.11) translate(-1%,.7%)}}" +
    // stars only: faint white points that twinkle gently (no sheen, no golden dust)
    "#vf .vf-stars{position:absolute;left:0;top:0;right:0;bottom:0;z-index:2;pointer-events:none;overflow:hidden}" +
    "#vf .vf-star{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95),rgba(255,255,255,0) 70%);opacity:.4;animation:vfTwinkle ease-in-out infinite alternate;will-change:opacity,transform}" +
    "@keyframes vfTwinkle{0%{opacity:.12;transform:scale(.7)}100%{opacity:.85;transform:scale(1.15)}}" +
    // clock sits at the top of the screen; day/date + prayer times stay together at the bottom
    "#vf .vf-top{position:absolute;left:0;right:0;top:150px;z-index:5;text-align:center;direction:rtl;transition:transform 2s ease}" +
    "#vf .vf-under{position:absolute;left:0;right:0;bottom:170px;z-index:5;text-align:center;direction:rtl;transition:transform 2s ease}" +
    "#vf .vf-clock{font-size:122px;font-weight:800;letter-spacing:1px;line-height:1;color:#f6eede;text-shadow:0 2px 20px rgba(0,0,0,.8)}" +
    "#vf .vf-clock .vf-ampm{font-size:.38em;font-weight:700;opacity:.82;margin:0 8px;letter-spacing:0}" +
    "#vf .vf-date{font-size:33px;font-weight:700;color:#e4d8bc;margin-top:0;text-shadow:0 1px 10px #000}" +
    "#vf .vf-date i{font-style:normal;opacity:.5;margin:0 12px}" +
    // each prayer in its own small matching box, set side by side
    "#vf .vf-pr{margin-top:26px;display:flex;gap:16px;justify-content:center;direction:rtl}" +
    "#vf .vf-pr .pr{min-width:148px;padding:12px 14px 11px;border:1px solid rgba(255,255,255,.2);border-radius:16px;background:rgba(9,15,25,.42);display:flex;flex-direction:column;align-items:center;gap:5px}" +
    "#vf .vf-pr .pr b{font-size:25px;font-weight:700;color:#e7d6ab}" +
    "#vf .vf-pr .pr span{font-size:31px;font-weight:800;color:#f6eede}" +
    "#vf .vf-pr .pr.next{border-color:rgba(255,224,150,.8);background:rgba(66,52,22,.5)}" +
    "#vf .vf-pr .pr.next b{color:#ffd98a}#vf .vf-pr .pr.next span{color:#ffe7a6}" +
    "#vf .vf-dh{margin-top:24px;font-size:35px;font-weight:700;color:#f1e4c6;text-shadow:0 1px 12px #000;opacity:0;transition:opacity 1.2s ease;min-height:34px}" +
    "#vf .vf-dh.on{opacity:.92}";
  document.head.appendChild(css);

  var root = null, imgs = [], picIdx = 0, rotT = 0, tickT = 0, dhT = 0, dhI = 0, list = [], shift = 0;
  function build() {
    if (root) return root;
    root = document.createElement("div"); root.id = "vf";
    var stars = "";
    for (var si = 0; si < 46; si++) {
      var sx = Math.round(Math.random() * 100), sy = Math.round(Math.random() * 62),   // mostly upper sky
          sz = (Math.random() * 2.4 + 1.3).toFixed(1), du = (Math.random() * 3 + 2.4).toFixed(1), de = (-Math.random() * 6).toFixed(1);
      stars += '<i class="vf-star" style="left:' + sx + '%;top:' + sy + '%;width:' + sz + 'px;height:' + sz + 'px;animation-duration:' + du + 's;animation-delay:' + de + 's"></i>';
    }
    root.innerHTML = '<div class="vf-frame"><div class="vf-mat"><div class="vf-pic"><div class="vf-back"></div><div class="vf-img"></div><div class="vf-img"></div><div class="vf-stars">' + stars + '</div></div></div></div><div class="vf-edge"><i></i><i></i><i></i><i></i></div>' +
      '<div class="vf-top"><div class="vf-clock"></div></div>' +
      '<div class="vf-under"><div class="vf-date"></div><div class="vf-pr"></div><div class="vf-dh"></div></div>';
    imgs = root.querySelectorAll(".vf-img");
    return root;
  }
  function sources(c) {
    if (c.src === "mine") {
      var out = [], n = +(call("userSaverCount") || 0);
      for (var i = 1; i <= Math.min(3, n); i++) { var u = call("getUserSaver", i); if (u) out.push(u); }
      if (out.length) return out;
    }
    if (/^p\d+$/.test(c.src)) { var p = PAINTINGS[+c.src.slice(1) - 1]; if (p) return [SITE + p.f]; }
    if (/^b\d+$/.test(c.src)) { var bi = BUILTIN[+c.src.slice(1) - 1]; if (bi) return [bi.f]; }
    return BUILTIN.map(function (x) { return x.f; }).concat(PAINTINGS.map(function (p) { return SITE + p.f; }));
  }
  // the frame takes the picture's own shape (portrait paintings stay portrait), inside the free space
  function fit(url, cb) {
    var im = new Image();
    im.onload = function () { cb(true, (im.naturalWidth / im.naturalHeight || 16 / 9) < 1.3); };
    im.onerror = function () { cb(false); };
    im.src = url;
  }
  function show(i) {
    if (!list.length) return;
    var url = list[i % list.length], next = imgs[0].classList.contains("on") ? imgs[1] : imgs[0], cur = next === imgs[0] ? imgs[1] : imgs[0];
    fit(url, function (ok, tall) {
      if (!ok) return;
      next.style.backgroundImage = "url(\"" + url + "\")"; next.classList.toggle("tall", !!tall);
      var bk = root.querySelector(".vf-back"); if (tall) bk.style.backgroundImage = "url(\"" + url + "\")"; bk.classList.toggle("on", !!tall);
      next.classList.add("on"); cur.classList.remove("on");
    });
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    if (!root) return;
    var c = conf(), d = new Date(), el;
    el = root.querySelector(".vf-clock"); el.style.display = c.clock ? "" : "none";
    try { var _ts = d.toLocaleTimeString("ar-SA", { hour: "numeric", minute: "2-digit" }); el.innerHTML = _ts.replace(/\s*([ء-ي]+)\s*$/, ' <span class="vf-ampm">$1</span>'); } catch (e) { el.textContent = d.getHours() + ":" + pad(d.getMinutes()); }
    el = root.querySelector(".vf-date"); el.style.display = c.clock ? "" : "none";
    try { el.innerHTML = "<span>" + d.toLocaleDateString("ar-SA-u-ca-gregory", { weekday: "long", day: "numeric", month: "long" }) + "</span><i>|</i><span>" + d.toLocaleDateString("ar-SA-u-ca-islamic-umalqura", { day: "numeric", month: "long" }) + "</span>"; } catch (e) {}
    el = root.querySelector(".vf-pr"); el.style.display = c.prayer ? "" : "none";
    var T = window.T, names = [["Fajr", "الفجر"], ["Dhuhr", "الظهر"], ["Asr", "العصر"], ["Maghrib", "المغرب"], ["Isha", "العشاء"]];
    if (c.prayer && T && T.Fajr) {
      var now = d.getHours() * 60 + d.getMinutes(), nextK = "", html = "";
      names.forEach(function (n) { var t = String(T[n[0]] || "").slice(0, 5).split(":"); if (!nextK && (+t[0] * 60 + +t[1]) > now) nextK = n[0]; });
      if (!nextK) nextK = "Fajr";
      names.forEach(function (n) {
        var t = String(T[n[0]] || "").slice(0, 5).split(":"), h = +t[0], m = +t[1];
        var shown = ((h % 12) || 12) + ":" + pad(m);
        try { shown = new Date(2000, 0, 1, h, m).toLocaleTimeString("ar-SA", { hour: "numeric", minute: "2-digit" }); } catch (e) {}
        html += '<div class="pr' + (n[0] === nextK ? " next" : "") + '"><b>' + n[1] + "</b><span>" + shown + "</span></div>";
      });
      el.innerHTML = html;
    }
    // a few pixels of movement every minute: nothing stays burnt on the screen
    shift = (shift + 1) % 6; var _sy = [0, -4, -8, -6, -2, 2][shift]; root.querySelector(".vf-under").style.transform = "translateY(" + _sy + "px)"; var _tp = root.querySelector(".vf-top"); if (_tp) _tp.style.transform = "translateY(" + (-_sy) + "px)";
  }
  function nextDhikr() {
    if (!root) return; var c = conf(), el = root.querySelector(".vf-dh");
    el.style.display = c.adhkar ? "" : "none"; if (!c.adhkar) return;
    el.classList.remove("on");
    setTimeout(function () { el.textContent = ADHKAR[dhI++ % ADHKAR.length]; el.classList.add("on"); }, 1300);
  }
  function start() {
    var c = conf(), saver = document.getElementById("idle-saver");
    if (!c.on || !saver) return;
    if (!root || root.parentNode !== saver) saver.appendChild(build());
    document.documentElement.classList.add("vf-on");
    list = sources(c); picIdx = Math.floor(Math.random() * Math.max(1, list.length));
    show(picIdx); tick(); nextDhikr();
    clearInterval(rotT); clearInterval(tickT); clearInterval(dhT);
    if (list.length > 1) rotT = setInterval(function () { show(++picIdx); }, 180000);
    tickT = setInterval(tick, 20000); dhT = setInterval(nextDhikr, 20000);
  }
  function stop() {
    document.documentElement.classList.remove("vf-on");
    if (exitCb) { var cb = exitCb; exitCb = null; setTimeout(cb, 250); }
    clearInterval(rotT); clearInterval(tickT); clearInterval(dhT);
  }
  function watch() {
    var saver = document.getElementById("idle-saver"); if (!saver) { setTimeout(watch, 1500); return; }
    var open = false;
    new MutationObserver(function () {
      var o = /(^|\s)open(\s|$)/.test(saver.className);
      if (o !== open) { open = o; if (o) start(); else stop(); }
    }).observe(saver, { attributes: true, attributeFilter: ["class"] });
  }
  watch();

  window.VUE_FRAME = {
    conf: conf, save: save,
    paintings: function () { return PAINTINGS; },
    site: SITE,
    hasMine: function () { return +(call("userSaverCount") || 0) > 0; },
    builtins: function () { return BUILTIN; },
    mineThumb: function () { return call("getUserSaver", 1) || ""; },
    // opens the screensaver now; any button closes it (normal saver behaviour) and then runs onExit
    preview: function (onExit) { exitCb = typeof onExit === "function" ? onExit : null; if (typeof window.startIdleSaver === "function") try { window.startIdleSaver(); } catch (e) {} }
  };
})();
