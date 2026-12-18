(function () {
  "use strict";

  var targets = ["daily-quote", "idle-saver-verse"];
  var extraMarks = /[\u0610-\u061A\u06D6-\u06ED]/;
  var haraka = /[\u064B-\u0650\u0652-\u065F\u0670]/;
  var shadda = "\u0651";

  function makeLight(text) {
    text = String(text || "").replace(/\u0640/g, "");
    var letters = (text.match(/[\u0621-\u064A]/g) || []).length;
    var marks = (text.match(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g) || []).length;
    var dense = marks > Math.max(7, Math.ceil(letters * 0.15));
    return text.split(/(\s+)/).map(function (part) {
      if (!dense && !extraMarks.test(part)) return part;
      var keptVowel = false;
      return part.split("").filter(function (ch) {
        if (extraMarks.test(ch)) return false;
        if (!haraka.test(ch)) return true;
        if (ch === shadda) return true;
        if (keptVowel) return false;
        keptVowel = true;
        return true;
      }).join("");
    }).join("");
  }

  function lineCount(el) {
    if (!el || !el.getClientRects().length) return 0;
    try {
      var range = document.createRange();
      range.selectNodeContents(el);
      var rects = range.getClientRects(), rows = [];
      for (var i = 0; i < rects.length; i++) {
        if (rects[i].width < 1 || rects[i].height < 1) continue;
        var top = Math.round(rects[i].top);
        if (!rows.some(function (known) { return Math.abs(known - top) <= 2; })) rows.push(top);
      }
      return rows.length || 1;
    } catch (_) { return 1; }
  }

  function sizeForLines(el) {
    var base = Number(el.__vueBaseFontSize) || parseFloat(getComputedStyle(el).fontSize) || 0;
    if (!base) return;
    var rows = lineCount(el);
    if (rows > 1) {
      var scale = rows > 2 ? 0.86 : 0.90;
      el.style.setProperty("font-size", Math.round(base * scale) + "px", "important");
    } else {
      el.style.removeProperty("font-size");
    }
  }

  function update(el, refreshBase) {
    if (!el) return;
    var original = el.textContent || "", light = makeLight(original);
    if (light !== original) {
      el.textContent = light;
      original = light;
    }
    if (refreshBase || !el.__vueBaseFontSize) {
      el.style.removeProperty("font-size");
      el.__vueBaseFontSize = parseFloat(getComputedStyle(el).fontSize) || 0;
    }
    sizeForLines(el);
  }

  function init() {
    targets.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var queued = false;
      function queue(refreshBase) {
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () {
          queued = false;
          update(el, refreshBase);
        });
      }
      new MutationObserver(function () { queue(true); }).observe(el, { childList: true, characterData: true, subtree: true });
      if (window.ResizeObserver) new ResizeObserver(function () { queue(false); }).observe(el);
      queue(true);
    });

    var saver = document.getElementById("idle-saver");
    if (saver) new MutationObserver(function () {
      var verse = document.getElementById("idle-saver-verse");
      if (verse) requestAnimationFrame(function () { update(verse, true); });
    }).observe(saver, { attributes: true, attributeFilter: ["class", "style"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
