(function () {
  "use strict";
  var ORIGIN = "https://vue-tv.github.io";
  var manifestUrl = ORIGIN + "/updates.json";
  var versionMeta = document.querySelector('meta[name="vue-app-version"]');
  var platformMeta = document.querySelector('meta[name="vue-platform"]');
  var currentVersion = versionMeta ? String(versionMeta.getAttribute("content") || "") : "";
  // On Android, always prefer the package manager's installed version over a
  // possibly stale HTML meta tag. Invalid/missing versions fail closed: no
  // update prompt is shown until the installed version can be compared safely.
  if (window.AndroidTV && typeof window.AndroidTV.getVUEAppVersion === "function") {
    // If Android exposes no trustworthy installed version, fail closed. Falling
    // back to HTML metadata here can falsely advertise an update on a current APK.
    currentVersion = "";
    try {
      var installedVersion = String(window.AndroidTV.getVUEAppVersion() || "");
      if (parseVersion(installedVersion) && compareVersions(installedVersion, "0.0.0") > 0) currentVersion = installedVersion;
    } catch (e) { }
  }
  var platform = window.VUE_CAR ? "androidCar" : window.VUE_TEST ? "androidTest" : (platformMeta ? platformMeta.getAttribute("content") : "");   // the test ring updates only from its own channel   // VUE Car updates from its own APK
  var dialog = null;
  var buttons = [];
  var selected = 1;
  var activeReleaseVersion = "";
  var lastManifestCheck = 0;
  var CHECK_INTERVAL = 12 * 60 * 60 * 1000;

  function parseVersion(value) {
    var text = String(value || "").trim();
    if (!/^\d+(?:\.\d+){1,3}$/.test(text)) return null;
    return text.split(".").map(function (part) { return Number(part); });
  }

  function compareVersions(a, b) {
    var left = parseVersion(a), right = parseVersion(b);
    if (!left || !right) return null;
    var i, x, y;
    for (i = 0; i < Math.max(left.length, right.length); i++) {
      x = left[i] || 0;
      y = right[i] || 0;
      if (x !== y) return x > y ? 1 : -1;
    }
    return 0;
  }

  function validRelease(release) {
    return !!release && typeof release === "object" &&
      parseVersion(release.version) !== null &&
      typeof release.download === "string" &&
      /^\/?downloads\/(?:[A-Za-z0-9_-]+\/)?[A-Za-z0-9._-]+\.(?:apk|ipk)$/i.test(release.download) &&
      release.download.indexOf("..") === -1;
  }

  function addStyles() {
    if (document.getElementById("vue-update-style")) return;
    var style = document.createElement("style");
    style.id = "vue-update-style";
    style.textContent = "#vue-release-dialog{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:28px;background:rgba(1,7,18,.72);backdrop-filter:blur(8px);font-family:inherit;color:#fff;pointer-events:auto;touch-action:manipulation}#vue-release-dialog[hidden]{display:none!important}.vue-release-panel{width:min(690px,92vw);padding:30px 34px;border:1px solid rgba(125,208,255,.42);border-radius:22px;background:rgba(8,20,39,.96);box-shadow:0 24px 80px #0009;text-align:center}.vue-release-panel h2{font-size:32px;margin:0 0 12px}.vue-release-panel p{font-size:21px;line-height:1.6;color:#dce8f4;margin:0 0 24px}.vue-release-actions{display:flex;justify-content:center;gap:16px}.vue-release-actions button{font:inherit;font-size:20px;font-weight:700;color:#fff;background:rgba(42,72,105,.6);border:1px solid rgba(148,210,255,.38);border-radius:13px;padding:12px 26px;min-width:170px;cursor:pointer;pointer-events:auto;position:relative;z-index:1}.vue-release-actions button.is-focused,.vue-release-actions button:focus{outline:3px solid rgba(83,207,255,.78);outline-offset:2px;background:rgba(20,112,169,.8)}";
    document.head.appendChild(style);
  }

  function setFocused(index) {
    if (!buttons.length) return;
    selected = (index + buttons.length) % buttons.length;
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].classList.toggle("is-focused", i === selected);
      buttons[i].tabIndex = i === selected ? 0 : -1;
    }
    try { buttons[selected].focus(); } catch (e) { }
  }

  function rememberDismissal(version) {
    try { localStorage.setItem("vue-update-dismissed-" + platform, String(version)); } catch (e) { }
  }

  function wasDismissed(version) {
    try { return localStorage.getItem("vue-update-dismissed-" + platform) === String(version); } catch (e) { return false; }
  }

  function closeDialog() {
    if (!dialog) return;
    dialog.hidden = true;
    try { document.body.focus(); } catch (e) { }
  }

  function buttonIndexFromTarget(target) {
    while (target && target !== dialog) {
      if (target.tagName === "BUTTON" && target.getAttribute("data-vue-update")) {
        for (var i = 0; i < buttons.length; i++) if (buttons[i] === target) return i;
      }
      target = target.parentNode;
    }
    return -1;
  }

  function bindDialogInput() {
    if (!dialog || dialog.__vueInputBound) return;
    dialog.__vueInputBound = true;
    function hover(e) {
      if (dialog.hidden) return;
      var index = buttonIndexFromTarget(e.target);
      if (index >= 0) setFocused(index);
    }
    dialog.addEventListener("mousemove", hover, true);
    dialog.addEventListener("mouseover", hover, true);
    dialog.addEventListener("click", function (e) {
      if (dialog.hidden) return;
      var index = buttonIndexFromTarget(e.target);
      if (index >= 0) { setFocused(index); return; }
      if (e.preventDefault) e.preventDefault();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (e.stopPropagation) e.stopPropagation();
    }, true);
    document.addEventListener("focusin", function (e) {
      if (!dialog || dialog.hidden || dialog.contains(e.target)) return;
      setFocused(selected);
    }, true);
  }

  function openDownload(url) {
    if (!url || url.indexOf(ORIGIN + "/downloads/") !== 0) return;
    if (window.AndroidTV && typeof window.AndroidTV.openVUEUpdate === "function") {
      try { if (window.AndroidTV.openVUEUpdate(url)) return; } catch (e) { }
    }
    if (window.webOS && window.webOS.service && typeof window.webOS.service.request === "function") {
      try {
        window.webOS.service.request("luna://com.webos.applicationManager", {
          method: "launch",
          parameters: { id: "com.webos.app.browser", params: { target: url, fullMode: true } },
          onFailure: function () { window.open(url, "_blank"); }
        });
        return;
      } catch (e2) { }
    }
    window.open(url, "_blank");
  }

  function showUpdate(platformRelease, force) {
    if (!validRelease(platformRelease) || !parseVersion(currentVersion)) return;
    var versionOrder = compareVersions(platformRelease.version, currentVersion);
    if (versionOrder === null || versionOrder <= 0 || (!force && wasDismissed(platformRelease.version))) return;
    addStyles();
    dialog = document.getElementById("vue-release-dialog");
    if (!dialog) {
      dialog = document.createElement("section");
      dialog.id = "vue-release-dialog";
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.setAttribute("aria-label", "تحديث VUE");
      dialog.tabIndex = -1;
      dialog.hidden = true;
      document.body.appendChild(dialog);
      bindDialogInput();
    }
    var downloadUrl = new URL(platformRelease.download, ORIGIN + "/").href;
    activeReleaseVersion = String(platformRelease.version);
    dialog.innerHTML = "<div class=\"vue-release-panel\"><h2>يتوفر تحديث جديد لـ VUE</h2><p>الإصدار الحالي " + currentVersion + " · الإصدار الجديد " + String(platformRelease.version) + "<br>سيتم فتح صفحة التنزيل؛ أكمل التثبيت بموافقتك على التلفزيون.</p><div class=\"vue-release-actions\"><button type=\"button\" data-vue-update=\"later\">لاحقًا</button><button type=\"button\" data-vue-update=\"download\">تنزيل التحديث</button></div></div>";
    buttons = Array.prototype.slice.call(dialog.querySelectorAll("button"));
    buttons[0].onclick = function () { rememberDismissal(platformRelease.version); closeDialog(); };
    buttons[1].onclick = function () { closeDialog(); openDownload(downloadUrl); };
    dialog.hidden = false;
    setFocused(0);
  }

  function receiveManifest(data) {
    try {
      if (typeof data === "string") data = JSON.parse(data);
      if (!data || !data.platforms) return;
      var release = data.platforms[platform];
      if (forceCb) { report(release); return; }
      if (release && release.available !== false) showUpdate(release);
    } catch (e) { report(null); }
  }
  // «البحث عن تحديث» in Settings ⚙: check now (no 12-hour wait, ignores «لاحقًا»), answer the caller
  var forceCb = null, forceT = 0;
  function report(release) {
    if (!forceCb) return; var cb = forceCb; forceCb = null; clearTimeout(forceT);
    if (!release || !validRelease(release) || !parseVersion(currentVersion)) { cb({ status: "error", current: currentVersion }); return; }
    var newer = compareVersions(release.version, currentVersion) > 0;
    cb({ status: newer ? "new" : "latest", current: currentVersion, latest: String(release.version), canInstall: !!(window.AndroidTV && window.IS_ANDROID_TV) });
    if (newer && window.AndroidTV && window.IS_ANDROID_TV) setTimeout(function () { showUpdate(release, true); }, 400);   // Android installs it; LG updates from a computer
  }
  window.VUE_CHECK_UPDATE = function (cb) {
    forceCb = cb || function () {}; clearTimeout(forceT);
    forceT = setTimeout(function () { report(null); }, 15000);
    if (navigator.onLine === false) { report(null); return; }
    lastManifestCheck = Date.now();
    if (window.AndroidTV && typeof window.AndroidTV.requestVUEUpdateManifest === "function") { try { window.AndroidTV.requestVUEUpdateManifest(); return; } catch (e) { } }
    if (typeof window.fetch !== "function") { report(null); return; }
    window.fetch(manifestUrl + "?v=" + Date.now(), { cache: "no-store", credentials: "omit" }).then(function (r) { if (!r.ok) throw new Error("feed"); return r.json(); })
      .then(receiveManifest).catch(function () { report(null); });
  };
  window.onVueUpdateManifest = receiveManifest;

  function checkForUpdate() {
    var now = Date.now();
    if (!platform || now - lastManifestCheck < CHECK_INTERVAL || navigator.onLine === false) return;
    lastManifestCheck = now;
    if (window.AndroidTV && typeof window.AndroidTV.requestVUEUpdateManifest === "function") {
      try { window.AndroidTV.requestVUEUpdateManifest(); } catch (e) { }
      return;
    }
    if (typeof window.fetch !== "function") return;
    window.fetch(manifestUrl + "?v=" + now, { cache: "no-store", credentials: "omit" }).then(function (response) {
      if (!response.ok) throw new Error("update feed unavailable");
      return response.json();
    }).then(receiveManifest).catch(function () { });
  }

  function onKey(event) {
    if (!dialog || dialog.hidden) return;
    var key = event.keyCode || event.which;
    if (key === 37 || key === 39) { setFocused(selected === 0 ? 1 : 0); }
    else if (key === 13 || key === 23 || key === 66) { if (buttons[selected]) buttons[selected].click(); }
    else if (key === 27 || key === 8 || key === 461 || key === 10009) { rememberDismissal(activeReleaseVersion); closeDialog(); }
    else if (key === 38 || key === 40) { setFocused(selected); }
    else return;
    if (event.preventDefault) event.preventDefault();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    if (event.stopPropagation) event.stopPropagation();
  }
  // Android TV remotes are dispatched by MainActivity directly into JavaScript.
  // Give the modal a dedicated first-chance handler so page navigation never
  // receives D-pad keys while the update prompt is open.
  window.VUE_UPDATE_REMOTE_KEY = function (type, code, repeat) {
    if (!dialog || dialog.hidden) return false;
    if (type === "keyup") return true;
    var names = {37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",13:"Enter",27:"Escape",8:"Backspace"};
    onKey({keyCode:+code,which:+code,key:names[+code]||"",repeat:!!repeat,
      preventDefault:function(){},stopPropagation:function(){},stopImmediatePropagation:function(){}});
    return true;
  };
  window.addEventListener("keydown", onKey, true);
  // Android TV sends remote input through this bridge instead of DOM key events.
  // Keep the update dialog modal and route those keys to its controls first.
  var previousRemoteKey = window.VUE_REMOTE_KEY;
  window.VUE_REMOTE_KEY = function (type, code, repeat) {
    if (window.VUE_UPDATE_REMOTE_KEY(type, code, repeat)) return "vue-update-dialog";
    return typeof previousRemoteKey === "function" ? previousRemoteKey(type,code,repeat) : "";
  };
  window.addEventListener("online", checkForUpdate);
  window.addEventListener("pageshow", function () { setTimeout(checkForUpdate, 9000); });
  setTimeout(checkForUpdate, 12000);
  window.setInterval(checkForUpdate, CHECK_INTERVAL);
})();
