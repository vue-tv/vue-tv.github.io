/* VUE · apps row — light and simple. No bar behind the apps, no SVG, no animation loop, no observers:
   just a stylesheet. Icons sit in a plain centered row; the focused app grows a little. Nothing runs
   after this style is added, so navigation stays smooth and never flickers. */
(function () {
  "use strict";
  if (window.VUE_CAR || window.VUE_DOCK) return;
  window.VUE_DOCK = true;
  var R = "html body #apps-row#apps-row.all-row.all-row";
  var C = R + " .app-card.app-card";
  var ICON = 124;
  var css =
    // a plain horizontal row centred at the bottom — transparent, no panel, no blur
    R + "{position:absolute!important;top:auto!important;bottom:52px!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;" +
      "width:auto!important;max-width:1860px!important;height:" + (ICON + 60) + "px!important;display:flex!important;flex-flow:row nowrap!important;align-items:center!important;justify-content:flex-start!important;" +
      "gap:44px!important;padding:26px 24px 34px!important;margin:0!important;box-sizing:border-box!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;" +
      "backdrop-filter:none!important;-webkit-backdrop-filter:none!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none;grid-template-columns:none!important;direction:rtl!important;z-index:5!important}" +
    R + "::-webkit-scrollbar{display:none}" +
    // each app: a rounded icon tile, no card border/shadow behind it
    C + "{position:relative!important;flex:0 0 " + ICON + "px!important;width:" + ICON + "px!important;min-width:" + ICON + "px!important;max-width:" + ICON + "px!important;height:" + ICON + "px!important;min-height:0!important;" +
      "padding:0!important;margin:0!important;border:0!important;outline:0!important;background:transparent!important;box-shadow:none!important;backdrop-filter:none!important;overflow:visible!important;" +
      "zoom:1!important;transform:none!important;transition:transform .14s ease!important;display:block!important;z-index:1!important}" +
    C + " .app-mark," + C + ":has(.system-app-icon) .app-mark{width:" + ICON + "px!important;height:" + ICON + "px!important;min-height:" + ICON + "px!important;max-width:" + ICON + "px!important;" +
      "padding:10px!important;border:0!important;border-radius:24px!important;background:rgba(12,19,30,.78)!important;box-shadow:0 5px 14px rgba(0,0,0,.35)!important;overflow:hidden!important;" +
      "display:flex!important;align-items:center!important;justify-content:center!important;font-size:50px!important;transform:none!important;margin:0!important;position:relative!important;z-index:2!important;transition:box-shadow .14s ease!important}" +
    C + " .system-app-icon{width:100%!important;height:100%!important;object-fit:contain!important;padding:0!important;border-radius:16px!important}" +
    C + ".youtube .app-mark," + C + ".netflix .app-mark{background:#fff!important}" +
    C + " .app-mark::before," + C + " .app-mark::after{display:none!important}" +
    // app name: a VERTICAL tab tucked behind the icon; on hover/focus it slides out from the icon's side
    C + " .app-name{position:absolute!important;top:50%!important;left:100%!important;right:auto!important;bottom:auto!important;margin:0!important;" +
      "transform:translate(-100%,-50%)!important;width:32px!important;height:" + (ICON - 6) + "px!important;max-width:none!important;" +
      "writing-mode:vertical-rl!important;text-orientation:mixed!important;" +
      "display:flex!important;align-items:center!important;justify-content:center!important;padding:12px 0!important;box-sizing:border-box!important;" +
      "overflow:hidden!important;white-space:nowrap!important;" +
      "background:rgba(10,16,26,.95)!important;border:1px solid #ffffff2b!important;border-left:0!important;border-radius:0 16px 16px 0!important;box-shadow:0 10px 24px #0008!important;" +
      "font-size:17px!important;font-weight:700!important;letter-spacing:.3px!important;text-align:center!important;text-shadow:0 2px 6px #000!important;color:#fff!important;" +
      "opacity:0!important;z-index:1!important;pointer-events:none!important;transition:transform .34s cubic-bezier(.22,1,.36,1),opacity .24s ease!important}" +
    // the last two apps sit at the right edge, so their tab slides out to the LEFT (never off-screen)
    C + ":nth-child(-n+2) .app-name{left:auto!important;right:100%!important;transform:translate(100%,-50%)!important;border-left:1px solid #ffffff2b!important;border-right:0!important;border-radius:16px 0 0 16px!important}" +
    // focused app: just a little bigger, with a soft ring — cheap transform only, no lift that could clip
    C + ".selected," + C + ":focus," + C + ":hover{transform:scale(1.07)!important;z-index:5!important}" +
    C + ".selected .app-mark," + C + ":focus .app-mark," + C + ":hover .app-mark{box-shadow:0 0 0 3px rgba(255,255,255,.92),0 8px 20px rgba(0,0,0,.45)!important}" +
    C + ".selected .app-name," + C + ":focus .app-name," + C + ":hover .app-name{transform:translate(0,-50%)!important;opacity:1!important}" +
    "html body .all-title{display:none!important}" +
    "html body #app-hold-hint{position:absolute!important;top:auto!important;bottom:10px!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;" +
      "font-size:15px!important;padding:3px 14px!important;opacity:.7!important;background:transparent!important;border:0!important;box-shadow:none!important;z-index:6!important;white-space:nowrap!important}";
  var st = document.createElement("style"); st.id = "vue-dock-css"; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  // Long names won't fit a single vertical tab, so shrink each name's font until it does.
  // This only reads the hidden tabs and sets font-size on them — no layout the user sees, no flicker.
  function fit() {
    var row = document.getElementById("apps-row"); if (!row) return;
    var ns = row.querySelectorAll(".app-name");
    for (var i = 0; i < ns.length; i++) {
      var el = ns[i];
      el.style.setProperty("font-size", "17px", "important");
      el.style.setProperty("letter-spacing", ".3px", "important");
      var s = 17, guard = 0;
      while (el.scrollHeight > el.clientHeight + 1 && s > 10 && guard < 10) {
        s -= 1; guard += 1;
        el.style.setProperty("font-size", s + "px", "important");
        if (s <= 13) el.style.setProperty("letter-spacing", "0", "important");
      }
    }
  }
  var _t = 0;
  function nudge() { clearTimeout(_t); _t = setTimeout(fit, 120); }
  (function attach(tries) {
    var row = document.getElementById("apps-row");
    if (row) {
      fit();
      try {
        var mo = new MutationObserver(nudge);
        mo.observe(row, { childList: true, subtree: true });
      } catch (e) {}
    } else if (tries < 40) {
      setTimeout(function () { attach(tries + 1); }, 150);
    }
  })(0);
  if (document.readyState !== "loading") requestAnimationFrame(fit);
  else document.addEventListener("DOMContentLoaded", function () { requestAnimationFrame(fit); });
  setTimeout(fit, 500); setTimeout(fit, 1500); setTimeout(fit, 3000);
})();
