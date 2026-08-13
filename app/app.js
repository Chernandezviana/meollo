/* Meollo — app de lectura. Vanilla JS, sin dependencias.
   Contenido en content/*.json (aparte del código). Carga por fetch cuando está
   servido; si falla (file://), usa el bundle en content/bundle.js. */
(function () {
  'use strict';

  var APP = document.getElementById('app');
  var STORE_KEY = 'meollo:v1';

  /* ---------- feedback ----------
     Para recibir opiniones de quienes prueban la app.
     Si pones una URL de formulario (Google Forms, Tally, etc.) en FEEDBACK_URL,
     se usa esa; si no, se abre el correo hacia FEEDBACK_EMAIL. */
  var FEEDBACK_EMAIL = 'chernandezviana@gmail.com';
  var FEEDBACK_URL = '';
  function feedbackHref(ctx) {
    if (FEEDBACK_URL) return FEEDBACK_URL;
    var subject = encodeURIComponent('Meollo — opinión');
    var body = encodeURIComponent((ctx ? 'Sobre: ' + ctx + '\n\n' : '') + '¿Qué te pareció? ¿Qué cambiarías?\n\n');
    return 'mailto:' + FEEDBACK_EMAIL + '?subject=' + subject + '&body=' + body;
  }

  /* ---------- carga de contenido ---------- */
  var DATA = { index: null, books: {} };

  function fromBundle() {
    if (window.__MEOLLO__ && window.__MEOLLO__.index) {
      DATA.index = window.__MEOLLO__.index;
      DATA.books = window.__MEOLLO__.books || {};
      return true;
    }
    return false;
  }

  function loadContent() {
    // Preferir archivos JSON reales (cuando la app está servida por http/https)
    return fetch('content/index.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('no index'); return r.json(); })
      .then(function (idx) {
        DATA.index = idx;
        return Promise.all(idx.libros.map(function (id) {
          return fetch('content/' + id + '.json', { cache: 'no-cache' })
            .then(function (r) { return r.json(); })
            .then(function (b) { DATA.books[id] = b; })
            .catch(function () { /* libro faltante: se ignora */ });
        }));
      })
      .catch(function () {
        // file:// o sin red: usar bundle
        if (!fromBundle()) throw new Error('sin contenido');
      });
  }

  /* ---------- estado / progreso ---------- */
  function readState() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function writeState(s) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {}
  }
  function getProgress(bookId, capId) {
    var s = readState();
    return (s.progress && s.progress[bookId] && s.progress[bookId][capId]) || null;
  }
  function setProgress(bookId, capId, idx, total) {
    var s = readState();
    s.progress = s.progress || {};
    s.progress[bookId] = s.progress[bookId] || {};
    var prev = s.progress[bookId][capId] || { max: 0 };
    s.progress[bookId][capId] = {
      idx: idx, total: total,
      max: Math.max(prev.max || 0, idx),
      done: idx >= total - 1
    };
    s.last = { bookId: bookId, capId: capId, idx: idx };
    writeState(s);
  }
  function getLast() { return readState().last || null; }

  /* ---------- examen: respuestas y reflexión ---------- */
  function getExam(bookId, capId) {
    var s = readState();
    return (s.examenes && s.examenes[bookId] && s.examenes[bookId][capId]) || { respuestas: {}, reflexion: '' };
  }
  function saveExam(bookId, capId, e) {
    var s = readState();
    s.examenes = s.examenes || {};
    s.examenes[bookId] = s.examenes[bookId] || {};
    s.examenes[bookId][capId] = e;
    writeState(s);
  }
  function setExamAnswer(bookId, capId, qi, choice) {
    var e = getExam(bookId, capId); e.respuestas[qi] = choice; saveExam(bookId, capId, e);
  }
  function setReflexion(bookId, capId, text) {
    var e = getExam(bookId, capId); e.reflexion = text; saveExam(bookId, capId, e);
  }

  /* ---------- utilidades ---------- */
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function esc(t) { return (t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  /* ---------- modo noche (sigue al sistema) ---------- */
  function isDark() { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); }
  function hexRgb(h) { h = (h || '').replace('#', ''); if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join(''); return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function rgbHex(r, g, b) { function c(x) { x = Math.max(0, Math.min(255, Math.round(x))); return ('0' + x.toString(16)).slice(-2); } return '#' + c(r) + c(g) + c(b); }
  function mix(a, b, t) { var A = hexRgb(a), B = hexRgb(b); return rgbHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
  function lighten(h, t) { return mix(h, '#FFFFFF', t); }

  // Deriva las variables del tema del libro para modo día o noche.
  // En noche: fondo oscuro con un tinte del color del libro, texto claro, acentos aclarados.
  function themeVars(marca, dark) {
    var p = (marca && marca.paleta) || {};
    var prim = p.primario || '#2F5D4F', sec = p.secundario || '#6E8FA6', foco = p.foco || '#B23A2E';
    if (dark) {
      return {
        fondo: mix(prim, '#0C0F0E', 0.90),
        tinta: '#E8E6DE',
        primario: lighten(prim, 0.16),
        secundario: lighten(sec, 0.10),
        foco: lighten(foco, 0.16),
        tenue: '#8B8F88'
      };
    }
    return { fondo: p.fondo || '#E7EAE1', tinta: p.tinta || '#1E2521', primario: prim, secundario: sec, foco: foco, tenue: p.tenue || '#7F8770' };
  }
  function applyTheme(marca) {
    var v = themeVars(marca, isDark());
    var r = document.documentElement.style;
    r.setProperty('--fondo', v.fondo); r.setProperty('--tinta', v.tinta);
    r.setProperty('--primario', v.primario); r.setProperty('--secundario', v.secundario);
    r.setProperty('--foco', v.foco); r.setProperty('--tenue', v.tenue);
    document.querySelector('meta[name=theme-color]').setAttribute('content', v.fondo);
  }
  function clearTheme() {
    document.querySelector('meta[name=theme-color]').setAttribute('content', isDark() ? '#121413' : '#1B1E1D');
  }
  // coverVars: colores del libro para pintar su portada en la biblioteca (SIEMPRE claros,
  // como una portada de libro física en el estante). No cambian con el modo noche.
  function coverVars(marca) {
    var p = (marca && marca.paleta) || {};
    return '--fondo:' + (p.fondo || '#E7EAE1') + ';--tinta:' + (p.tinta || '#1E2521')
      + ';--primario:' + (p.primario || '#2F5D4F') + ';--secundario:' + (p.secundario || '#6E8FA6')
      + ';--foco:' + (p.foco || '#B23A2E') + ';--tenue:' + (p.tenue || '#7F8770') + ';';
  }

  /* ---------- motivos (SVG por libro) ---------- */
  function motif(id, w, h) {
    w = w || 300; h = h || 200;
    var pr = 'var(--primario)', fo = 'var(--foco)', se = 'var(--secundario)';
    var s = '<svg class="motif" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    function line(y, o) { return '<path d="M-10 ' + y + ' C ' + (w * .25) + ' ' + (y - 14) + ',' + (w * .5) + ' ' + (y + 12) + ',' + (w * .72) + ' ' + (y - 6) + ' S ' + (w + 10) + ' ' + (y + 8) + ',' + (w + 10) + ' ' + (y - 2) + '" fill="none" stroke="' + pr + '" stroke-opacity="' + o + '" stroke-width="1.4"/>'; }
    var i;
    if (id === 'contour') {
      for (i = 0; i < 7; i++) s += line(h * (0.12 + i * 0.12), 0.22);
      s += '<line x1="' + (w * .62) + '" y1="10" x2="' + (w * .62) + '" y2="' + (h - 10) + '" stroke="' + fo + '" stroke-width="2" stroke-opacity=".85"/>';
      s += '<circle cx="' + (w * .62) + '" cy="' + (h * .5) + '" r="3.5" fill="' + fo + '"/>';
    } else if (id === 'verticals') {
      for (i = 1; i < 9; i++) s += '<line x1="' + (w * i / 9) + '" y1="' + (h * .62) + '" x2="' + (w * i / 9) + '" y2="' + (h * .72) + '" stroke="' + se + '" stroke-opacity=".5" stroke-width="2"/>';
      s += '<line x1="' + (w * .5) + '" y1="' + (h - 14) + '" x2="' + (w * .5) + '" y2="14" stroke="' + fo + '" stroke-width="3"/>';
      s += '<circle cx="' + (w * .5) + '" cy="16" r="4.5" fill="' + fo + '"/>';
    } else if (id === 'seal') {
      for (i = 0; i < 5; i++) s += '<line x1="18" y1="' + (h * (0.2 + i * 0.14)) + '" x2="' + (w * .58) + '" y2="' + (h * (0.2 + i * 0.14)) + '" stroke="' + pr + '" stroke-opacity=".2" stroke-width="2"/>';
      s += '<circle cx="' + (w * .74) + '" cy="' + (h * .5) + '" r="' + (h * .22) + '" fill="none" stroke="' + fo + '" stroke-width="2.5"/>';
      s += '<circle cx="' + (w * .74) + '" cy="' + (h * .5) + '" r="' + (h * .1) + '" fill="' + pr + '" fill-opacity=".9"/>';
    } else if (id === 'rings') {
      for (i = 4; i >= 1; i--) s += '<circle cx="' + (w * .5) + '" cy="' + (h * .5) + '" r="' + (i * h * .1) + '" fill="none" stroke="' + pr + '" stroke-opacity="' + (0.14 + i * 0.05) + '" stroke-width="1.6"/>';
      s += '<circle cx="' + (w * .5) + '" cy="' + (h * .5) + '" r="4.5" fill="' + fo + '"/>';
    } else if (id === 'multiply') {
      var cx = w * .2, cy = h * .5;
      for (i = 0; i < 6; i++) s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (w - 16) + '" y2="' + (h * (0.16 + i * 0.135)) + '" stroke="' + pr + '" stroke-opacity="' + (i === 2 ? .8 : .28) + '" stroke-width="' + (i === 2 ? 2.4 : 1.4) + '"/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="' + fo + '"/>';
    } else if (id === 'grid-select') {
      var gx = 5, gy = 3, mx = 2, my = 1;
      for (var a = 0; a < gx; a++) for (var b = 0; b < gy; b++) {
        var x = w * (0.16 + a * 0.17), y = h * (0.24 + b * 0.26);
        var on = (a === mx && b === my);
        s += '<circle cx="' + x + '" cy="' + y + '" r="' + (on ? 7 : 4) + '" fill="' + (on ? fo : pr) + '" fill-opacity="' + (on ? '1' : '.3') + '"/>';
        if (on) s += '<circle cx="' + x + '" cy="' + y + '" r="13" fill="none" stroke="' + fo + '" stroke-width="2"/>';
      }
    } else if (id === 'lattice') {
      for (i = -6; i < 12; i++) {
        s += '<line x1="' + (i * w / 9) + '" y1="0" x2="' + (i * w / 9 + h) + '" y2="' + h + '" stroke="' + pr + '" stroke-opacity=".2" stroke-width="1.2"/>';
        s += '<line x1="' + (i * w / 9) + '" y1="' + h + '" x2="' + (i * w / 9 + h) + '" y2="0" stroke="' + pr + '" stroke-opacity=".2" stroke-width="1.2"/>';
      }
      s += '<rect x="' + (w * .5 - 10) + '" y="' + (h * .5 - 10) + '" width="20" height="20" fill="none" stroke="' + fo + '" stroke-width="2.5"/>';
    } else if (id === 'histogram') {
      var bars = [0.28, 0.42, 0.6, 0.5, 0.34, 0.22, 0.14, 0.9];
      var bw = w / (bars.length * 1.6);
      for (i = 0; i < bars.length; i++) {
        var bh = h * bars[i] * 0.7, bx = w * (0.08 + i * 0.11);
        var out = (i === bars.length - 1);
        s += '<rect x="' + bx + '" y="' + (h - 18 - bh) + '" width="' + bw + '" height="' + bh + '" fill="' + (out ? fo : pr) + '" fill-opacity="' + (out ? '.95' : '.3') + '"/>';
      }
      s += '<line x1="6" y1="' + (h - 18) + '" x2="' + (w - 6) + '" y2="' + (h - 18) + '" stroke="' + pr + '" stroke-opacity=".4" stroke-width="1.4"/>';
    } else if (id === 'mirror') {
      s += '<line x1="' + (w * .5) + '" y1="10" x2="' + (w * .5) + '" y2="' + (h - 10) + '" stroke="' + fo + '" stroke-opacity=".7" stroke-width="1.6" stroke-dasharray="3 5"/>';
      s += '<path d="M' + (w * .12) + ' ' + (h * .3) + ' Q ' + (w * .4) + ' ' + (h * .5) + ',' + (w * .12) + ' ' + (h * .7) + '" fill="none" stroke="' + pr + '" stroke-opacity=".55" stroke-width="2"/>';
      s += '<path d="M' + (w * .88) + ' ' + (h * .3) + ' Q ' + (w * .6) + ' ' + (h * .5) + ',' + (w * .88) + ' ' + (h * .7) + '" fill="none" stroke="' + pr + '" stroke-opacity=".55" stroke-width="2"/>';
    } else if (id === 'jagged') {
      s += '<line x1="8" y1="' + (h * .5) + '" x2="' + (w - 8) + '" y2="' + (h * .5) + '" stroke="' + se + '" stroke-opacity=".4" stroke-width="1.4" stroke-dasharray="4 4"/>';
      var pts = 'M8 ' + (h * .5), n = 8;
      for (i = 1; i <= n; i++) { var yy = h * (0.5 + (i % 2 ? -0.24 : 0.22) * (1 - i / (n + 3))); pts += ' L ' + (8 + (w - 16) * i / n) + ' ' + yy; }
      s += '<path d="' + pts + '" fill="none" stroke="' + pr + '" stroke-width="2.4"/>';
      s += '<circle cx="' + (w - 8) + '" cy="' + (h * .5) + '" r="4" fill="' + fo + '"/>';
    } else if (id === 'cell') {
      for (i = 3; i >= 1; i--) s += '<circle cx="' + (w * .5) + '" cy="' + (h * .5) + '" r="' + (i * h * .13) + '" fill="none" stroke="' + pr + '" stroke-opacity="' + (0.16 + i * 0.06) + '" stroke-width="1.8"/>';
      for (i = 0; i < 10; i++) { var ang = i / 10 * Math.PI * 2; s += '<circle cx="' + (w * .5 + Math.cos(ang) * h * .39) + '" cy="' + (h * .5 + Math.sin(ang) * h * .39) + '" r="2.6" fill="' + fo + '" fill-opacity=".8"/>'; }
      s += '<circle cx="' + (w * .5) + '" cy="' + (h * .5) + '" r="5" fill="' + fo + '"/>';
    } else if (id === 'freedom') {
      // reglas (líneas) firmes a la izquierda que se disuelven a la derecha; un punto libre escapa
      for (i = 0; i < 6; i++) {
        var fy = h * (0.16 + i * 0.135);
        s += '<line x1="6" y1="' + fy + '" x2="' + (w * .48) + '" y2="' + fy + '" stroke="' + pr + '" stroke-opacity=".3" stroke-width="1.6"/>';
        s += '<line x1="' + (w * .48) + '" y1="' + fy + '" x2="' + (w - 6) + '" y2="' + fy + '" stroke="' + pr + '" stroke-opacity=".14" stroke-width="1.6" stroke-dasharray="2 8"/>';
      }
      s += '<circle cx="' + (w * .82) + '" cy="' + (h * .5) + '" r="5" fill="' + fo + '"/>';
    } else {
      for (i = 0; i < 6; i++) s += line(h * (0.16 + i * 0.14), 0.2);
    }
    return s + '</svg>';
  }

  function firma() {
    return '<svg class="firma" width="120" height="12" viewBox="0 0 120 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M0 7 C 24 2,44 11,66 6 S 104 2,120 7" stroke="var(--primario)" stroke-opacity=".5" stroke-width="1.2"/><line x1="78" y1="1" x2="78" y2="11" stroke="var(--foco)" stroke-width="1.6"/></svg>';
  }

  /* ---------- router ---------- */
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    return parts;
  }
  function go(path) { location.hash = path; }

  function route() {
    var p = parseHash();
    closeModal();
    if (p.length === 0) return viewLibrary();
    if (p[0] === 'libro' && p[1]) return viewBook(p[1]);
    if (p[0] === 'leer' && p[1] && p[2]) return viewReader(p[1], p[2]);
    return viewLibrary();
  }

  /* ---------- vista: biblioteca ---------- */
  function bookProgressPct(book) {
    var caps = book.capitulos || [];
    var withCards = caps.filter(function (c) { return (c.tarjetas || []).length; });
    if (!withCards.length) return 0;
    var done = 0;
    withCards.forEach(function (c) {
      var pr = getProgress(book.id, c.id);
      if (pr && pr.done) done += 1; else if (pr) done += (pr.max + 1) / (pr.total || withCards.length) * 0.999;
    });
    return Math.round(done / withCards.length * 100);
  }

  function viewLibrary() {
    document.documentElement.style.cssText = '';
    clearTheme();
    document.body.className = 'shell';
    var idx = DATA.index;
    var last = getLast();
    var html = '<div class="lib">';
    html += '<header class="lib-head"><h1 class="wordmark">Meollo</h1><p class="lema">' + esc(idx.lema || 'Scroll que enseña') + '</p>'
      + '<a class="feedback-lib" href="' + feedbackHref('') + '">Enviar opinión</a></header>';

    if (last && DATA.books[last.bookId]) {
      var lb = DATA.books[last.bookId];
      var lc = (lb.capitulos || []).filter(function (c) { return c.id === last.capId; })[0];
      var pr = getProgress(last.bookId, last.capId);
      var pct = pr ? Math.round((pr.idx + 1) / pr.total * 100) : 0;
      html += '<button class="continuar" data-go="leer/' + lb.id + '/' + last.capId + '">'
        + '<span class="cont-k">Seguir donde quedaste</span>'
        + '<span class="cont-t">' + esc(lb.titulo) + (lc ? ' · Cap. ' + lc.numero : '') + '</span>'
        + '<span class="cont-bar"><span style="width:' + pct + '%"></span></span>'
        + '</button>';
    }

    html += '<h2 class="lib-sub">Biblioteca</h2><div class="shelf">';
    (idx.libros || []).forEach(function (id) {
      var b = DATA.books[id];
      if (!b) return;
      applyToVars(b.marca);
      var pct = bookProgressPct(b);
      var started = pct > 0;
      html += '<button class="cover" data-go="libro/' + b.id + '" style="' + coverVars(b.marca) + '">'
        + '<span class="cover-motif">' + motif((b.marca && b.marca.motivoId) || 'contour', 300, 180) + '</span>'
        + '<span class="cover-body">'
        + '<span class="cover-title">' + esc(b.titulo) + '</span>'
        + '<span class="cover-author">' + esc(b.autor) + '</span>'
        + '</span>'
        + '<span class="cover-foot"><span class="cover-state">' + (started ? 'En curso · ' + pct + '%' : 'Empezar') + '</span>'
        + '<span class="cover-bar"><span style="width:' + pct + '%"></span></span></span>'
        + '</button>';
    });
    html += '</div></div>';
    render(html);
  }

  function applyToVars() {} // no-op (las portadas usan estilos inline)

  /* ---------- vista: libro (capítulos) ---------- */
  function viewBook(id) {
    var b = DATA.books[id];
    if (!b) return viewLibrary();
    applyTheme(b.marca);
    document.body.className = 'themed reading-shell';
    var html = '<div class="book">';
    html += '<div class="topbar"><button class="btn-back" data-go="">‹ Biblioteca</button></div>';
    html += '<header class="book-head">'
      + '<div class="book-motif">' + motif((b.marca && b.marca.motivoId) || 'contour', 300, 150) + '</div>'
      + '<p class="book-kicker">' + esc(b.autor) + '</p>'
      + '<h1 class="book-title">' + esc(b.titulo) + '</h1>'
      + (b.subtitulo ? '<p class="book-sub">' + esc(b.subtitulo) + '</p>' : '')
      + (b.tema ? '<p class="book-tema">' + esc(b.tema) + '</p>' : '')
      + '</header>';
    html += '<ol class="chapters">';
    (b.capitulos || []).forEach(function (c) {
      var has = (c.tarjetas || []).length > 0;
      var pr = has ? getProgress(b.id, c.id) : null;
      var pct = pr ? Math.round((pr.idx + 1) / pr.total * 100) : 0;
      var estado = !has ? 'Próximamente' : (pr ? (pr.done ? 'Leído' : 'En curso · ' + pct + '%') : 'Nuevo');
      html += '<li class="' + (has ? 'chap' : 'chap disabled') + '"' + (has ? ' data-go="leer/' + b.id + '/' + c.id + '"' : '') + '>'
        + '<span class="chap-n">' + (c.numero ? (c.numero < 10 ? '0' + c.numero : c.numero) : 'IN') + '</span>'
        + '<span class="chap-main"><span class="chap-title">' + esc(c.titulo) + '</span>'
        + '<span class="chap-state">' + estado + '</span></span>'
        + (has ? '<span class="chap-bar"><span style="width:' + pct + '%"></span></span>' : '<span class="chap-lock">·</span>')
        + '</li>';
    });
    html += '</ol></div>';
    render(html);
    scrollTop();
  }

  /* ---------- vista: lector (feed) ---------- */
  var readerObs = null;
  function viewReader(bookId, capId) {
    var b = DATA.books[bookId];
    if (!b) return viewLibrary();
    var cap = (b.capitulos || []).filter(function (c) { return c.id === capId; })[0];
    if (!cap || !(cap.tarjetas || []).length) return viewBook(bookId);
    applyTheme(b.marca);
    document.body.className = 'themed';
    var casos = {};
    (cap.casos || []).forEach(function (k) { casos[k.id] = k; });

    var html = '<div class="reader">';
    html += '<div class="progreso"><div class="pista"><div class="barra" id="barra"></div></div>'
      + '<div class="meta"><button class="btn-back mini" data-go="libro/' + b.id + '">‹ ' + esc(b.titulo) + '</button>'
      + '<span class="meta-r"><span id="cuenta"></span></span></div></div>';
    html += '<main class="feed" id="feed">';

    // portada
    html += '<section class="tarjeta portada"><div class="topo-bg">' + motif((b.marca && b.marca.motivoId) || 'contour', 390, 760) + '</div>'
      + '<div class="contenido"><span class="num">' + (cap.numero ? 'Capítulo ' + cap.numero : 'Introducción') + '</span>'
      + '<h1>' + esc(cap.titulo) + '</h1><div class="regla"></div>'
      + (cap.tesis ? '<p class="tesis">' + esc(cap.tesis) + '</p>' : '')
      + '<p class="empezar">Desliza para leer</p></div></section>';

    // tarjetas
    cap.tarjetas.forEach(function (t, i) {
      var caso = t.casoId && casos[t.casoId];
      html += '<section class="tarjeta"><span class="kicker">' + esc(b.titulo) + ' · ' + (cap.numero ? 'Cap. ' + cap.numero : 'Introducción') + '</span>'
        + firma()
        + '<p class="cuerpo">' + esc(t.texto) + '</p>'
        + (caso ? '<button class="profundizar" data-caso="' + esc(t.casoId) + '"><span class="pf-i">＋</span> Leer la historia: ' + esc(caso.titulo) + '</button>' : '')
        + '<span class="idx">' + (i + 1 < 10 ? '0' + (i + 1) : (i + 1)) + ' · ' + cap.tarjetas.length + '</span></section>';
    });

    // examen del capítulo (opción múltiple + reflexión libre)
    var examen = cap.examen || null;
    var preguntas = (examen && examen.preguntas) || [];
    var estadoEx = getExam(b.id, cap.id);
    var kick = 'Examen · ' + (cap.numero ? 'Cap. ' + cap.numero : 'Introducción');
    if (preguntas.length) {
      html += '<section class="tarjeta examen-intro"><div class="ex-badge">Ponte a prueba</div>'
        + '<p class="ex-intro-t">' + preguntas.length + ' preguntas de opción múltiple y una reflexión.</p>'
        + '<p class="ex-intro-s">Sin nota. Es para fijar lo que leíste.</p>'
        + '<p class="empezar">Desliza para empezar</p></section>';
      preguntas.forEach(function (q, qi) {
        var chosen = estadoEx.respuestas[qi];
        var answered = (chosen !== undefined && chosen !== null);
        var opts = (q.opciones || []).map(function (op, oi) {
          var cls = 'opt';
          if (answered) {
            if (oi === q.correcta) cls += ' correct';
            else if (oi === chosen) cls += ' wrong';
          }
          return '<button class="' + cls + '" data-opt="' + oi + '">' + esc(op) + '</button>';
        }).join('');
        html += '<section class="tarjeta examen-q' + (answered ? ' answered' : '') + '" data-qi="' + qi + '" data-correct="' + q.correcta + '">'
          + '<span class="kicker">' + kick + '</span>'
          + '<p class="q-num">Pregunta ' + (qi + 1) + ' de ' + preguntas.length + '</p>'
          + '<p class="q-text">' + esc(q.q) + '</p>'
          + '<div class="opts">' + opts + '</div>'
          + '<div class="q-expl"' + (answered ? '' : ' hidden') + '>' + (q.porque ? esc(q.porque) : '') + '</div>'
          + '</section>';
      });
      html += '<section class="tarjeta examen-res" data-res="1"><span class="kicker">' + kick + '</span>'
        + '<div class="res-num" id="resNum">—</div>'
        + '<p class="res-txt" id="resTxt">Desliza para ver cómo te fue</p></section>';
      var reflQ = (examen && examen.reflexion) || 'Escribe, con tus palabras, la idea principal de este capítulo. No se califica: es para que se te quede.';
      html += '<section class="tarjeta reflexion"><span class="kicker">Tu resumen</span>'
        + '<p class="refl-q">' + esc(reflQ) + '</p>'
        + '<textarea class="refl-input" rows="6" placeholder="Escribe aquí…">' + esc(estadoEx.reflexion || '') + '</textarea>'
        + '<p class="refl-hint">Se guarda solo en tu dispositivo.</p></section>';
    }

    // cierre
    var nextCap = nextAvailable(b, cap);
    html += '<section class="tarjeta cierre"><div class="marca-v"></div>'
      + '<p>' + (cap.numero ? 'Fin del capítulo ' + cap.numero + '.' : 'Fin de la introducción.') + '</p>'
      + (nextCap ? '<button class="btn-next" data-go="leer/' + b.id + '/' + nextCap.id + '">Siguiente capítulo ›</button>'
        : '<button class="btn-next" data-go="libro/' + b.id + '">Volver a los capítulos</button>')
      + '<a class="feedback-cierre" href="' + feedbackHref(b.titulo + (cap.numero ? ' · Cap. ' + cap.numero : ' · Introducción')) + '">¿Comentarios sobre este capítulo?</a>'
      + '<small>MEOLLO</small></section>';

    html += '</main>';
    // capa de modal
    html += '<div class="modal-wrap" id="modalWrap" hidden><div class="modal-scrim" data-close></div><div class="modal" role="dialog" aria-modal="true"><button class="modal-x" data-close aria-label="Cerrar">×</button><div class="modal-body" id="modalBody"></div></div></div>';
    html += '</div>';
    render(html);

    // guardar casos y examen para modal / puntaje
    APP._casos = casos;
    APP._exam = { bookId: b.id, capId: cap.id, preguntas: preguntas };

    // progreso + restaurar posición
    var feed = document.getElementById('feed');
    var barra = document.getElementById('barra');
    var cuenta = document.getElementById('cuenta');
    var secs = [].slice.call(feed.children);
    var total = secs.length;
    cuenta.textContent = '1 / ' + total;
    if (readerObs) readerObs.disconnect();
    readerObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          var i = secs.indexOf(e.target);
          barra.style.width = ((i + 1) / total * 100) + '%';
          cuenta.textContent = (i + 1) + ' / ' + total;
          if (e.target.getAttribute('data-res')) fillResultado(e.target);
          // idx de lectura = solo tarjetas de contenido (excluye portada/examen/cierre)
          var cardIdx = Math.min(Math.max(i - 1, 0), cap.tarjetas.length - 1);
          setProgress(b.id, cap.id, cardIdx, cap.tarjetas.length);
        }
      });
    }, { root: feed, threshold: 0.6 });
    secs.forEach(function (s) { readerObs.observe(s); });

    // restaurar
    var pr = getProgress(b.id, cap.id);
    if (pr && pr.idx > 0) {
      var target = feed.children[pr.idx + 1]; // +1 por portada
      if (target) feed.scrollTop = target.offsetTop;
    }
  }

  function nextAvailable(book, cap) {
    var caps = book.capitulos || [];
    var i = caps.indexOf(cap);
    for (var j = i + 1; j < caps.length; j++) if ((caps[j].tarjetas || []).length) return caps[j];
    return null;
  }

  /* ---------- modal de casos ---------- */
  function openModal(casoId) {
    var caso = APP._casos && APP._casos[casoId];
    if (!caso) return;
    var wrap = document.getElementById('modalWrap');
    var body = document.getElementById('modalBody');
    var paras = (caso.cuerpo || '').split(/\n\n+/).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    body.innerHTML = '<span class="modal-kicker">La historia completa</span>'
      + '<h2>' + esc(caso.titulo) + '</h2>'
      + (caso.entradilla ? '<p class="modal-lead">' + esc(caso.entradilla) + '</p>' : '')
      + '<div class="modal-text">' + paras + '</div>'
      + '<button class="modal-done" data-close>Volver a la lectura</button>';
    wrap.hidden = false;
    document.body.classList.add('modal-open');
    wrap.querySelector('.modal').scrollTop = 0;
  }
  function closeModal() {
    var wrap = document.getElementById('modalWrap');
    if (wrap) wrap.hidden = true;
    document.body.classList.remove('modal-open');
  }

  /* ---------- examen: responder y puntuar ---------- */
  function answerQuestion(card, optBtn) {
    if (card.classList.contains('answered')) return;
    var qi = parseInt(card.getAttribute('data-qi'), 10);
    var correct = parseInt(card.getAttribute('data-correct'), 10);
    var chosen = parseInt(optBtn.getAttribute('data-opt'), 10);
    var opts = card.querySelectorAll('.opt');
    for (var k = 0; k < opts.length; k++) {
      if (k === correct) opts[k].classList.add('correct');
      else if (k === chosen) opts[k].classList.add('wrong');
    }
    card.classList.add('answered');
    var expl = card.querySelector('.q-expl');
    if (expl) expl.hidden = false;
    if (APP._exam) setExamAnswer(APP._exam.bookId, APP._exam.capId, qi, chosen);
  }
  function fillResultado(el) {
    var ex = APP._exam; if (!ex) return;
    var e = getExam(ex.bookId, ex.capId);
    var n = ex.preguntas.length, correct = 0, answered = 0;
    ex.preguntas.forEach(function (q, qi) {
      if (e.respuestas[qi] !== undefined && e.respuestas[qi] !== null) {
        answered++; if (e.respuestas[qi] === q.correcta) correct++;
      }
    });
    var num = el.querySelector('.res-num'), txt = el.querySelector('.res-txt');
    if (num) num.textContent = correct + ' / ' + n;
    if (txt) {
      if (answered < n) txt.textContent = 'Respondiste ' + answered + ' de ' + n + '. Vuelve arriba para completar.';
      else if (correct === n) txt.textContent = 'Perfecto. Se te quedó el capítulo.';
      else if (correct >= Math.ceil(n * 0.6)) txt.textContent = 'Bien. Repasa las que fallaste deslizando hacia arriba.';
      else txt.textContent = 'Vale la pena releer el capítulo antes de seguir.';
    }
  }

  /* ---------- render / eventos ---------- */
  function render(html) { APP.innerHTML = html; }
  function scrollTop() { window.scrollTo(0, 0); }

  document.addEventListener('click', function (e) {
    var opt = e.target.closest('.examen-q .opt');
    if (opt) { e.preventDefault(); answerQuestion(opt.closest('.examen-q'), opt); return; }
    var goEl = e.target.closest('[data-go]');
    if (goEl) { e.preventDefault(); go(goEl.getAttribute('data-go')); return; }
    var pf = e.target.closest('[data-caso]');
    if (pf) { e.preventDefault(); openModal(pf.getAttribute('data-caso')); return; }
    if (e.target.closest('[data-close]')) { e.preventDefault(); closeModal(); return; }
  });
  // guardar la reflexión mientras se escribe
  document.addEventListener('input', function (e) {
    if (e.target.classList && e.target.classList.contains('refl-input') && APP._exam) {
      setReflexion(APP._exam.bookId, APP._exam.capId, e.target.value);
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  window.addEventListener('hashchange', route);
  // el sistema cambia a modo noche/día con la app abierta: re-renderiza para re-aplicar el tema
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onScheme = function () { route(); };
    if (mq.addEventListener) mq.addEventListener('change', onScheme);
    else if (mq.addListener) mq.addListener(onScheme);
  }

  /* ---------- arranque ---------- */
  function boot() {
    render('<div class="loading"><span class="wordmark">Meollo</span><p>Cargando biblioteca…</p></div>');
    loadContent().then(function () {
      if (!DATA.index) throw new Error('sin índice');
      route();
    }).catch(function (err) {
      render('<div class="loading"><span class="wordmark">Meollo</span>'
        + '<p>No se pudo cargar el contenido.</p>'
        + '<p class="hint">Abre la app desde un servidor (http) para leer los JSON, '
        + 'o genera el bundle offline con <code>node build.mjs</code>.</p></div>');
      console.error(err);
    });
  }

  // Service worker (solo cuando está servido por http/https)
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  boot();
})();
