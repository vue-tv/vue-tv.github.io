/* VUE offline Quran for the TV / LG webOS home screen.
 * When the screen saver is open and the live Quran stream is NOT playing (no internet, or the stream did not
 * start), the recitation saved inside the app plays instead - Sheikh Maher Al-Muaiqly:
 *   As-Sajdah, Ya-Sin, Ad-Dukhan, Qaf, Ar-Rahman, Al-Waqi'ah, Al-Mulk, An-Naba, Al-Ikhlas, Al-Falaq, An-Nas -
 *   resuming from where it stopped last time. Kept at a light bitrate; the very long surahs stream online.
 * As soon as the live stream plays again (internet back), the saved recitation stops. VUE Car has its own
 * copy of this behaviour in vue-car.js, so this module stays out of its way. */
(function () {
  "use strict";
  if (window.VUE_CAR) return;                 // VUE Car handles its own offline Quran
  var OQ = ["032", "036", "044", "050", "055", "056", "067", "078", "112", "113", "114"];
  var oq = null, oqOn = false, saverSince = 0, streamT = -1, streamMoved = 0, oqErr = 0;
  function oqGet() { try { var v = JSON.parse(localStorage.getItem("vue-tv-quran") || "{}"); return { i: +v.i || 0, t: +v.t || 0 }; } catch (e) { return { i: 0, t: 0 }; } }
  function oqSave() { if (oq && oqOn) try { localStorage.setItem("vue-tv-quran", JSON.stringify({ i: oq._i, t: Math.floor(oq.currentTime || 0) })); } catch (e) {} }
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
  // watchdog: if the offline recitation is meant to be playing but its position has not advanced for 8s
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
  setInterval(oqSave, 5000);
})();
