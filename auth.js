// ── Auth config ───────────────────────────────────────────────────────────────
// Same Google OAuth client as the pharmacy app. Because this site lives in a
// subfolder of the same domain (hopital.hpcagbelouve.com/formations/), the
// "Authorized JavaScript origin" already set up in Google Cloud covers it —
// no Google Cloud changes needed.
var GOOGLE_CLIENT_ID = '914714046695-0lpbvj12n5jlofd9hrlcvl9mfrsupchb.apps.googleusercontent.com';

// Accounts allowed to view the trainings. Starts as a copy of the pharmacy list;
// add or remove staff here (lowercase). Separate from the pharmacy list on
// purpose, so training access doesn't grant pharmacy access or vice versa.
var ALLOWED_EMAILS = [
  'cmcainformatique@gmail.com',
  'brettmalitogo@gmail.com',
  'hcahca2021@gmail.com',
  'dawsonmac05@gmail.com',
  'cmcaconsultations@gmail.com',
  'cmcacpn@gmail.com',
  'comptable.hpca@gmail.com',
  'docteur.sossou@gmail.com'
];

// ── State ─────────────────────────────────────────────────────────────────────
var accessToken = null;
var currentUser = null;
var tokenClient = null;

// ── Init ──────────────────────────────────────────────────────────────────────
window.addEventListener('load', function () {
  // If Google's sign-in script couldn't load (offline, blocked), say so instead
  // of leaving a button that silently does nothing.
  if (typeof google === 'undefined' || !google.accounts || !google.accounts.oauth2) {
    showAuthError("Impossible de charger la connexion Google. Vérifiez la connexion Internet puis rechargez la page.");
    return;
  }

  // Unlike the pharmacy app, this page only needs to know WHO is signed in,
  // so it asks for identity scopes only (no access to Sheets or Drive).
  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: GOOGLE_CLIENT_ID,
    scope: 'openid email profile',
    callback: handleTokenResponse
  });

  document.getElementById('g-signin-btn').addEventListener('click', function () {
    hideAuthError();
    tokenClient.requestAccessToken();
  });
});

// ── Token callback: look up the account, check the whitelist, open the app ────
function handleTokenResponse(response) {
  if (response.error) {
    console.error('Token error:', response.error);
    return;   // user closed the popup, etc. — just stay on the sign-in screen
  }
  accessToken = response.access_token;

  fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { 'Authorization': 'Bearer ' + accessToken }
  })
  .then(function (res) { return res.json(); })
  .then(function (info) {
    if (!isAllowed(info.email)) {
      revokeToken();
      showAuthError("Accès refusé. Le compte " + (info.email || '') + " n'est pas autorisé.");
      return;
    }
    currentUser = { email: info.email, name: info.name, picture: info.picture };
    updateUserUI();
    hideAuthOverlay();
    startApp();   // defined in app.js
  })
  .catch(function () {
    showAuthError("Erreur réseau pendant la connexion. Réessayez.");
  });
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function isAllowed(email) {
  return !!email && ALLOWED_EMAILS.indexOf(email.toLowerCase()) !== -1;
}

function revokeToken() {
  if (accessToken && typeof google !== 'undefined') google.accounts.oauth2.revoke(accessToken, function () {});
  accessToken = null;
}

function showAuthError(msg) {
  var el = document.getElementById('auth-error');
  el.textContent = msg;
  el.style.display = 'block';
}
function hideAuthError() { document.getElementById('auth-error').style.display = 'none'; }

function hideAuthOverlay() { document.getElementById('auth-overlay').style.display = 'none'; }

function updateUserUI() {
  if (!currentUser) return;
  document.getElementById('user-email').textContent = currentUser.email;
  document.getElementById('btn-signout').style.display = 'inline-block';
  if (currentUser.picture) {
    var img = document.getElementById('user-avatar');
    img.src = currentUser.picture;
    img.style.display = 'inline-block';
  }
}

function signOut() {
  revokeToken();          // the pharmacy version calls disableAutoSelect(), which
  currentUser = null;     // belongs to a different Google API and does nothing here
  stopApp();              // defined in app.js — removes the video from the page
  document.getElementById('auth-overlay').style.display = 'flex';
  hideAuthError();
  document.getElementById('btn-signout').style.display = 'none';
  document.getElementById('user-avatar').style.display = 'none';
  document.getElementById('user-email').textContent = '';
}
