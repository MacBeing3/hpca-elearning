// ── Training page renderer ────────────────────────────────────────────────────
// Reads the VIDEOS list from videos.js and shows ONE training at a time.
// Which one is shown comes from the address bar: formations/#hygiene-des-mains.
// Using the "#…" part means every training has its own shareable link, and the
// browser's Back button moves between trainings, without needing separate HTML
// files (GitHub Pages can't generate pages for us).

var currentIndex = -1;
var appRunning   = false;

// Called by auth.js once the account is confirmed.
function startApp() {
  appRunning = true;
  normalizeVideos();
  buildNav();
  document.getElementById('app').hidden = false;
  route();
}

// Called by signOut(): take the content off the page, not just hide it.
function stopApp() {
  appRunning = false;
  currentIndex = -1;
  document.getElementById('app').hidden = true;
  document.getElementById('video-page').innerHTML = '';
  document.getElementById('video-list').innerHTML = '';
  document.getElementById('video-select').innerHTML = '';
}

// Give every entry an id, and warn in the console about duplicates (two
// entries with the same id would make the second one unreachable).
function normalizeVideos() {
  var seen = {};
  VIDEOS.forEach(function (v, i) {
    if (!v.id) v.id = 'formation-' + (i + 1);
    if (seen[v.id]) console.warn('videos.js: id en double « ' + v.id + ' »');
    seen[v.id] = true;
  });
}

// ── Menu (sidebar on desktop, dropdown on phones) ─────────────────────────────
function buildNav() {
  var list = document.getElementById('video-list');
  var sel  = document.getElementById('video-select');
  list.innerHTML = '';
  sel.innerHTML  = '';

  VIDEOS.forEach(function (v, i) {
    var li = document.createElement('li');
    var a  = document.createElement('a');
    a.href = '#' + encodeURIComponent(v.id);
    a.textContent = v.titre || ('Formation ' + (i + 1));
    li.appendChild(a);
    list.appendChild(li);

    var opt = document.createElement('option');
    opt.value = v.id;
    opt.textContent = (i + 1) + '. ' + (v.titre || ('Formation ' + (i + 1)));
    sel.appendChild(opt);
  });
}

document.getElementById('video-select').addEventListener('change', function () {
  location.hash = encodeURIComponent(this.value);
});

// ── Routing: read the #id and show that training ──────────────────────────────
window.addEventListener('hashchange', function () { if (appRunning) route(); });

function route() {
  var page = document.getElementById('video-page');
  if (!VIDEOS.length) {
    page.innerHTML = '<div class="empty">Aucune formation pour le moment.</div>';
    return;
  }
  var id = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  var idx = -1;
  for (var i = 0; i < VIDEOS.length; i++) if (VIDEOS[i].id === id) { idx = i; break; }

  // Unknown or empty #id → first training, and fix the address bar to match
  // (replaceState so this doesn't add an extra Back-button step).
  if (idx === -1) {
    idx = 0;
    history.replaceState(null, '', '#' + encodeURIComponent(VIDEOS[0].id));
  }
  showVideo(idx);
}

// ── Render one training ───────────────────────────────────────────────────────
function showVideo(idx) {
  var v = VIDEOS[idx];
  currentIndex = idx;

  var html = '';
  html += '<article class="training">';
  html += '<div class="training-count">Formation ' + (idx + 1) + ' / ' + VIDEOS.length + '</div>';
  html += '<h1>' + esc(v.titre || '') + '</h1>';

  // 1. Image
  if (v.image) {
    html += '<img class="training-image" src="' + escAttr(imageUrl(v.image)) + '" alt="' + escAttr(v.titre || '') + '"' +
            ' onerror="this.style.display=\'none\'">';   // missing file → hide rather than show a broken icon
  }

  // 2. Introduction
  if (v.introduction) html += '<section class="card text">' + formatText(v.introduction) + '</section>';

  // 3. Video
  var yt = youtubeId(v.youtube);
  if (yt) {
    // youtube-nocookie = YouTube's privacy-enhanced mode: no tracking cookies until play.
    // The referrerpolicy is needed: without a referrer, YouTube refuses to play embeds.
    html += '<div class="video-frame"><iframe' +
            ' src="https://www.youtube-nocookie.com/embed/' + yt + '?rel=0"' +
            ' title="' + escAttr(v.titre || 'Vidéo de formation') + '"' +
            ' allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"' +
            ' referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>';
  } else {
    html += '<div class="video-frame video-missing">Vidéo non configurée — ajoutez le lien YouTube dans videos.js.</div>';
  }

  // 4. Transcription Française (collapsed). The PDF only downloads when opened,
  //    which saves data on slow connections — see the 'toggle' listener below.
  var pdf = pdfUrls(v.transcription);
  html += '<details class="card transcript" id="transcript">';
  html += '<summary>Transcription Française</summary>';
  if (pdf) {
    html += '<div class="pdf-frame"><iframe data-src="' + escAttr(pdf.embed) + '" title="Transcription PDF"></iframe></div>';
    html += '<a class="pdf-link" href="' + escAttr(pdf.open) + '" target="_blank" rel="noopener">Ouvrir le PDF dans un nouvel onglet</a>';
  } else {
    html += '<p class="muted">Transcription non disponible pour le moment.</p>';
  }
  html += '</details>';

  // 5. Pourquoi cette formation est essentielle
  if (v.pourquoi) {
    html += '<section class="card text why"><h2>Pourquoi cette formation est essentielle :</h2>' + formatText(v.pourquoi) + '</section>';
  }

  // Previous / next
  html += '<nav class="pager">';
  html += idx > 0
    ? '<a class="pager-btn" href="#' + encodeURIComponent(VIDEOS[idx - 1].id) + '">← ' + esc(VIDEOS[idx - 1].titre || 'Précédente') + '</a>'
    : '<span></span>';
  html += idx < VIDEOS.length - 1
    ? '<a class="pager-btn next" href="#' + encodeURIComponent(VIDEOS[idx + 1].id) + '">' + esc(VIDEOS[idx + 1].titre || 'Suivante') + ' →</a>'
    : '<span></span>';
  html += '</nav></article>';

  // Replacing the HTML also removes the previous video's iframe, which stops it playing.
  var page = document.getElementById('video-page');
  page.innerHTML = html;

  var det = document.getElementById('transcript');
  det.addEventListener('toggle', function () {
    var f = det.querySelector('iframe[data-src]');
    if (det.open && f && !f.getAttribute('src')) f.setAttribute('src', f.getAttribute('data-src'));
  });

  // Highlight the current entry in both menus
  var links = document.querySelectorAll('#video-list a');
  for (var i = 0; i < links.length; i++) links[i].classList.toggle('active', i === idx);
  document.getElementById('video-select').value = v.id;

  document.title = (v.titre ? v.titre + ' — ' : '') + 'Formations HPCA';
  window.scrollTo(0, 0);
}

// ── Link helpers ──────────────────────────────────────────────────────────────

// Accepts any common YouTube link form, or a bare 11-character ID.
// Returns the ID, or '' if nothing usable (so the "not configured" box shows).
function youtubeId(s) {
  s = (s || '').trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  var m = s.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : '';
}

// Google Drive link → { embed: …/preview (viewer that fits an iframe), open: …/view }.
// Anything else (pdf/x.pdf, https://…) is used as-is for both.
function pdfUrls(s) {
  s = (s || '').trim();
  if (!s) return null;
  var id = driveId(s);
  if (id) return {
    embed: 'https://drive.google.com/file/d/' + id + '/preview',
    open:  'https://drive.google.com/file/d/' + id + '/view'
  };
  return { embed: s, open: s };
}

// Drive image link → Drive's thumbnail URL (a share link is a web page, not an image).
function imageUrl(s) {
  s = (s || '').trim();
  var id = driveId(s);
  return id ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1600' : s;
}

function driveId(s) {
  if (s.indexOf('drive.google.com') === -1) return '';
  var m = s.match(/\/d\/([A-Za-z0-9_-]+)/) || s.match(/[?&]id=([A-Za-z0-9_-]+)/);
  return m ? m[1] : '';
}

// ── Text formatting ───────────────────────────────────────────────────────────
// Blank line = new paragraph. Lines starting with "- " = bullet list.
// **text** = bold. Everything else is escaped, so characters like < or & in
// the text can't break the page.
function formatText(s) {
  var blocks = String(s).replace(/\r/g, '').split(/\n\s*\n/);
  var out = '';
  blocks.forEach(function (b) {
    var lines = b.split('\n').filter(function (l) { return l.trim() !== ''; });
    if (!lines.length) return;
    var isList = lines.every(function (l) { return /^\s*[-•]\s+/.test(l); });
    if (isList) {
      out += '<ul>' + lines.map(function (l) {
        return '<li>' + inline(l.replace(/^\s*[-•]\s+/, '')) + '</li>';
      }).join('') + '</ul>';
    } else {
      out += '<p>' + lines.map(inline).join('<br>') + '</p>';
    }
  });
  return out;
}

function inline(t) { return esc(t.trim()).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escAttr(s) { return esc(s).replace(/"/g, '&quot;'); }
