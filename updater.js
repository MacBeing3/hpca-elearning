// ── Auto-update checker ───────────────────────────────────────────────────────
// Same mechanism as the pharmacy app's updater.js: poll GitHub's commits API for
// the latest SHA on `main`; when it differs from the SHA seen at page load, a
// new version (code OR a new training in videos.js) has been deployed.
//
// Conditional requests (If-None-Match + ETag) return 304 when nothing changed,
// and 304s don't count against GitHub's unauthenticated rate limit.
//
// One difference from the pharmacy version — WHEN it's safe to reload:
// the pharmacy page checks for half-filled forms. Here there are no forms, but
// reloading would stop a video mid-play and send the user back to the sign-in
// screen. So we only reload automatically while nobody is signed in; otherwise
// we show the "Recharger" banner and let the user choose the moment.
// The #id in the address survives the reload, so they land on the same training.
//
// Note: this watches the whole repo, so a pharmacy-app commit also shows the
// banner here. That's harmless (the reload just loads the same trainings).

var UPDATE_REPO     = 'MacBeing3/internal-hpca';
var UPDATE_BRANCH   = 'main';
var UPDATE_INTERVAL = 15 * 60 * 1000;   // 15 minutes
var UPDATE_MIN_GAP  = 5  * 60 * 1000;   // throttle: min time between checks (focus spam)

(function () {
  // Skip on local/dev hosts — auto-reload only makes sense against the live site.
  var host = location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || host === '' || location.protocol === 'file:') return;

  var apiUrl      = 'https://api.github.com/repos/' + UPDATE_REPO + '/commits/' + UPDATE_BRANCH;
  var baselineSha = null;
  var etag        = null;
  var lastCheck   = 0;
  var handled     = false;

  function check() {
    var now = Date.now();
    if (now - lastCheck < UPDATE_MIN_GAP) return;
    lastCheck = now;

    var headers = { 'Accept': 'application/vnd.github.sha' };  // response body = the SHA, as text
    if (etag) headers['If-None-Match'] = etag;

    fetch(apiUrl, { headers: headers, cache: 'no-store' })
      .then(function (res) {
        if (res.status === 304) return null;
        var e = res.headers.get('ETag'); if (e) etag = e;
        return res.ok ? res.text() : null;
      })
      .then(function (sha) {
        if (!sha) return;
        sha = sha.trim();
        if (!baselineSha) { baselineSha = sha; return; }
        if (sha !== baselineSha && !handled) onUpdateAvailable();
      })
      .catch(function () { /* offline or transient — try again next tick */ });
  }

  function onUpdateAvailable() {
    handled = true;
    if (isSafeToReload()) { reloadNow(); return; }
    showBanner();
    // If the user signs out (or the overlay comes back) later, reload then.
    var t = setInterval(function () {
      if (isSafeToReload()) { clearInterval(t); reloadNow(); }
    }, 30 * 1000);
  }

  // Safe = the sign-in screen is showing (nobody is watching anything).
  function isSafeToReload() {
    var overlay = document.getElementById('auth-overlay');
    return !!overlay && overlay.style.display !== 'none';
  }

  function reloadNow() { location.reload(); }

  function showBanner() {
    if (document.getElementById('update-banner')) return;
    var bar = document.createElement('div');
    bar.id = 'update-banner';
    bar.innerHTML =
      '<span>Une nouvelle version est disponible.</span>' +
      '<button id="update-reload-btn" type="button">Recharger</button>';
    document.body.appendChild(bar);
    document.getElementById('update-reload-btn').addEventListener('click', reloadNow);
  }

  check();
  setInterval(check, UPDATE_INTERVAL);
  window.addEventListener('focus', check);
})();
