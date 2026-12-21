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
      "gap:30px!important;padding:26px 24px 34px!important;margin:0!important;box-sizing:border-box!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;" +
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
    // app name: a strip tucked behind the icon; on hover/focus it slides out from the icon's RIGHT side
    C + " .app-name{position:absolute!important;top:50%!important;left:62px!important;right:auto!important;bottom:auto!important;width:auto!important;margin:0!important;" +
      "transform:translateY(-50%)!important;height:44px!important;line-height:44px!important;display:block!important;direction:rtl!important;" +
      "max-width:0!important;overflow:hidden!important;white-space:nowrap!important;box-sizing:border-box!important;padding:0!important;" +
      "background:rgba(10,16,26,.95)!important;border:1px solid #ffffff2b!important;border-left:0!important;border-radius:0 22px 22px 0!important;box-shadow:0 10px 24px #0008!important;" +
      "font-size:18.5px!important;font-weight:700!important;text-align:right!important;text-shadow:0 2px 6px #000!important;color:#fff!important;" +
      "opacity:0!important;z-index:1!important;pointer-events:none!important;transition:max-width .36s cubic-bezier(.22,1,.36,1),opacity .26s ease,padding .36s ease!important}" +
    // the last two apps sit at the right edge, so their strip slides out to the LEFT (never off-screen)
    C + ":nth-child(-n+2) .app-name{left:auto!important;right:62px!important;border-left:1px solid #ffffff2b!important;border-right:0!important;border-radius:22px 0 0 22px!important;text-align:left!important}" +
    // focused app: just a little bigger, with a soft ring — cheap transform only, no lift that could clip
    C + ".selected," + C + ":focus," + C + ":hover{transform:scale(1.14)!important;z-index:5!important}" +
    C + ".selected .app-mark," + C + ":focus .app-mark," + C + ":hover .app-mark{box-shadow:0 0 0 3px rgba(255,255,255,.92),0 8px 20px rgba(0,0,0,.45)!important}" +
    C + ".selected .app-name," + C + ":focus .app-name," + C + ":hover .app-name{max-width:240px!important;opacity:1!important;padding:0 20px 0 74px!important}" +
    C + ":nth-child(-n+2).selected .app-name," + C + ":nth-child(-n+2):focus .app-name," + C + ":nth-child(-n+2):hover .app-name{padding:0 74px 0 20px!important}" +
    "html body .all-title{display:none!important}" +
    "html body #app-hold-hint{position:absolute!important;top:auto!important;bottom:10px!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;" +
      "font-size:15px!important;padding:3px 14px!important;opacity:.7!important;background:transparent!important;border:0!important;box-shadow:none!important;z-index:6!important;white-space:nowrap!important}";
  var st = document.createElement("style"); st.id = "vue-dock-css"; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
})();
