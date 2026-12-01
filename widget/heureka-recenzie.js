/*
 * 3dčko – banner „Hodnotenie obchodu“ s recenziami z Heureky.
 * Kompaktný pás kariet, ktorý sa pomaly a plynulo posúva do strany.
 * Dáta: reviews.json v rovnakom adresári ako tento súbor (generuje GitHub Action).
 * Vloženie: <script src=".../heureka-recenzie.js" defer></script> do vlastného kódu e-shopu.
 */
(function () {
  'use strict';
  if (window.__p3dckoReviewsInstalled) return;
  window.__p3dckoReviewsInstalled = true;

  var SCRIPT = document.currentScript;

  var CONFIG = {
    // Kde sa banner ukáže. Zatiaľ len hlavná stránka.
    onlyHomepage: true,
    // Banner sa vloží ZA tento prvok (produkty „Z našej ponuky“), teda tesne nad pätičku.
    insertAfter: '#id-content-center .c1198',
    // Ak prvok vyššie nenájde, pridá banner na koniec tohto prvku.
    fallbackParent: '#id-content-center',
    title: 'Hodnotenie obchodu',
    buttonText: 'Zobraziť viac',
    customerLabel: 'Overený zákazník',
    note: 'Výber recenzií od overených zákazníkov z Heureka.sk',
    maxCards: 16,
    // Rýchlosť posúvania v pixeloch za sekundu (0 = nehýbe sa).
    speed: 28,
    // Ako dlho po potiahnutí prstom/myšou pás stojí, kým sa znova rozbehne (ms).
    resumeDelay: 2500,
    // Ako dlho si prehliadač pamätá stiahnuté dáta (minúty).
    cacheMinutes: 30,
    dataUrl: SCRIPT && SCRIPT.src ? new URL('reviews.json', SCRIPT.src).href : null
  };

  var CACHE_KEY = 'p3dcko_reviews_v1';

  var CSS = [
    '.p3r{--p3r-ink:#1e1e24;--p3r-text:#35343d;--p3r-muted:#6f6a78;--p3r-bg:#f7f4f6;--p3r-card:#fff;--p3r-line:#ebe5e9;',
    '--p3r-star:#f5b400;--p3r-star-off:#e2dde0;--p3r-accent:#855f7b;--p3r-accent-hover:#6f4e67;--p3r-pad:22px;--p3r-gap:14px;',
    '--p3r-card-w:260px;box-sizing:border-box;margin:32px 0 40px;padding:18px 0 14px;background:var(--p3r-bg);',
    'border-radius:14px;font-family:inherit;color:var(--p3r-text);overflow:hidden}',
    '.p3r *,.p3r *::before,.p3r *::after{box-sizing:border-box}',
    '.p3r-head{display:grid;grid-template-columns:1fr auto;align-items:center;gap:2px 12px;padding:0 var(--p3r-pad)}',
    '.p3r-title{margin:0;font-size:22px;line-height:1.25;font-weight:700;color:var(--p3r-ink)}',
    '.p3r-summary{grid-column:1 / -1;display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px;color:var(--p3r-text);text-decoration:none;font-size:15px}',
    '.p3r-summary:hover .p3r-count{text-decoration:underline}',
    '.p3r-avg{font-weight:700;color:var(--p3r-ink);font-size:16px}',
    '.p3r-rec{color:var(--p3r-muted);font-size:14px}.p3r-rec::before{content:"· "}',
    '.p3r-stars{position:relative;display:inline-block;line-height:0;white-space:nowrap;vertical-align:middle}',
    '.p3r-stars svg{width:var(--p3r-s,17px);height:var(--p3r-s,17px);margin-right:1px;fill:var(--p3r-star-off)}',
    '.p3r-stars-fg{position:absolute;inset:0 auto 0 0;overflow:hidden}',
    '.p3r-stars-fg svg{fill:var(--p3r-star)}',
    '.p3r-btn{flex:none;display:inline-block;padding:8px 18px;border-radius:999px;background:var(--p3r-accent);color:#fff!important;',
    'font-weight:700;font-size:14px;line-height:1.3;text-decoration:none!important;transition:background .2s}',
    '.p3r-btn:hover{background:var(--p3r-accent-hover)}',
    '.p3r-marquee{margin-top:14px;overflow:hidden;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;',
    '-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 28px,#000 calc(100% - 28px),transparent 100%);',
    'mask-image:linear-gradient(90deg,transparent 0,#000 28px,#000 calc(100% - 28px),transparent 100%)}',
    '.p3r-marquee.is-dragging{cursor:grabbing}',
    '.p3r-track{display:flex;gap:var(--p3r-gap);width:max-content;margin:0;padding:2px var(--p3r-pad);list-style:none;will-change:transform}',
    '.p3r-card{flex:0 0 var(--p3r-card-w);display:flex;flex-direction:column;gap:6px;padding:12px 14px;margin:0;',
    'background:var(--p3r-card);border:1px solid var(--p3r-line);border-radius:10px;text-align:left}',
    '.p3r-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:var(--p3r-muted)}',
    '.p3r-meta .p3r-stars{--p3r-s:14px}',
    '.p3r-text{margin:0;font-size:14px;line-height:1.45;color:var(--p3r-text);display:-webkit-box;-webkit-box-orient:vertical;',
    '-webkit-line-clamp:3;overflow:hidden;min-height:calc(3 * 1.45em);overflow-wrap:anywhere}',
    '.p3r-who{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:700;color:var(--p3r-muted)}',
    '.p3r-who svg{width:13px;height:13px;flex:none;fill:#2e9e5b}',
    '.p3r-note{margin:8px 0 0;padding:0 var(--p3r-pad);font-size:12px;color:var(--p3r-muted);text-align:right}',
    '.p3r a:focus-visible{outline:2px solid var(--p3r-accent);outline-offset:3px}',
    '@media (max-width:600px){.p3r{--p3r-pad:14px;--p3r-gap:10px;--p3r-card-w:230px;margin:24px 0 28px;padding-top:16px;border-radius:12px}',
    '.p3r-title{font-size:19px}.p3r-btn{padding:6px 14px;font-size:13px}.p3r-summary{font-size:14px;gap:2px 6px}',
    '.p3r-avg{font-size:15px}.p3r-summary .p3r-stars{--p3r-s:15px}.p3r-rec{font-size:13px}.p3r-note{text-align:left}}',
    '@media (max-width:400px){.p3r-rec{flex-basis:100%}.p3r-rec::before{content:none}}'
  ].join('');

  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17.2 6.1 20.4l1.3-6.5L2.5 9.4l6.6-.8z"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3.1 1 3-2.6 1.9-1 3.1-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3.1-2.6-1.9 1-3-1-3.1 2.6-1.9 1-3 3.2.1zm-1.3 13.9l6.1-6.1-1.4-1.4-4.7 4.7-2.3-2.3-1.4 1.4z"/></svg>';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmtNum(n) { return n.toFixed(1).replace('.', ','); }

  function fmtDate(unix) {
    var d = new Date(unix * 1000);
    var p = function (x) { return String(x).padStart(2, '0'); };
    return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear();
  }

  function plural(n) {
    if (n === 1) return 'hodnotenie';
    if (n >= 2 && n <= 4) return 'hodnotenia';
    return 'hodnotení';
  }

  function stars(rating, label) {
    var five = STAR + STAR + STAR + STAR + STAR;
    var pct = Math.max(0, Math.min(100, (rating / 5) * 100));
    return '<span class="p3r-stars" role="img" aria-label="' + esc(label) + '">' + five +
      '<span class="p3r-stars-fg" style="width:' + pct + '%">' + five + '</span></span>';
  }

  // ---------- dáta ----------
  function readCache() {
    try {
      var raw = sessionStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var c = JSON.parse(raw);
      if (Date.now() - c.ts > CONFIG.cacheMinutes * 60000) return null;
      return c.data;
    } catch (e) { return null; }
  }

  function writeCache(data) {
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: data })); } catch (e) {}
  }

  function loadData() {
    if (window.P3D_REVIEWS_DATA) return Promise.resolve(window.P3D_REVIEWS_DATA);
    var cached = readCache();
    if (cached) return Promise.resolve(cached);
    if (!CONFIG.dataUrl) return Promise.reject(new Error('Chýba adresa reviews.json'));
    return fetch(CONFIG.dataUrl, { credentials: 'omit' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) { writeCache(data); return data; });
  }

  // ---------- vykreslenie ----------
  function cardHtml(r, hidden) {
    return '<li class="p3r-card"' + (hidden ? ' aria-hidden="true"' : '') + ' title="' + esc(r.text) + '">' +
      '<div class="p3r-meta">' + stars(r.rating, 'Hodnotenie ' + fmtNum(r.rating) + ' z 5') +
        '<time datetime="' + new Date(r.date * 1000).toISOString().slice(0, 10) + '">' + fmtDate(r.date) + '</time></div>' +
      '<p class="p3r-text">' + esc(r.text) + '</p>' +
      '<div class="p3r-who">' + CHECK + esc(CONFIG.customerLabel) + '</div>' +
      '</li>';
  }

  function render(data) {
    var s = data.stats || {};
    var reviews = (data.reviews || []).slice(0, CONFIG.maxCards);
    if (!reviews.length || !s.count) return null;

    // Karty sú v páse dvakrát za sebou, aby sa dal posúvať dookola bez skoku.
    var cards = reviews.map(function (r) { return cardHtml(r, false); }).join('') +
      reviews.map(function (r) { return cardHtml(r, true); }).join('');

    var el = document.createElement('section');
    el.className = 'p3r';
    el.setAttribute('aria-labelledby', 'p3r-title');
    el.innerHTML =
      '<div class="p3r-head">' +
        '<h2 class="p3r-title" id="p3r-title">' + esc(CONFIG.title) + '</h2>' +
        '<a class="p3r-btn" href="' + esc(data.profileUrl) + '" target="_blank" rel="noopener">' + esc(CONFIG.buttonText) + '</a>' +
        '<a class="p3r-summary" href="' + esc(data.profileUrl) + '" target="_blank" rel="noopener">' +
          '<span class="p3r-avg">' + fmtNum(s.average) + '</span>' +
          stars(s.average, 'Priemerné hodnotenie ' + fmtNum(s.average) + ' z 5') +
          '<span class="p3r-count">' + s.count + ' ' + plural(s.count) + '</span>' +
          (s.recommendPct ? '<span class="p3r-rec">' + s.recommendPct + ' % odporúča</span>' : '') +
        '</a>' +
      '</div>' +
      '<div class="p3r-marquee"><ul class="p3r-track" aria-label="Recenzie zákazníkov">' + cards + '</ul></div>' +
      '<p class="p3r-note">' + esc(CONFIG.note) + '</p>';
    return el;
  }

  // ---------- pomalé posúvanie ----------
  function animate(el) {
    var box = el.querySelector('.p3r-marquee');
    var track = el.querySelector('.p3r-track');
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var speed = reduce ? 0 : CONFIG.speed;

    var offset = 0, setWidth = 0, last = 0;
    var hover = false, dragging = false, visible = true, resumeAt = 0;
    var startX = 0, startOffset = 0, moved = 0;

    function measure() {
      var cards = track.children, half = cards.length / 2;
      setWidth = cards[half] ? cards[half].offsetLeft - cards[0].offsetLeft : 0;
    }

    function apply() {
      if (setWidth > 0) {
        offset = ((offset % setWidth) + setWidth) % setWidth;
      }
      track.style.transform = 'translate3d(' + (-offset) + 'px,0,0)';
    }

    function frame(t) {
      var dt = last ? Math.min(t - last, 50) : 0;
      last = t;
      if (speed && visible && !hover && !dragging && t >= resumeAt && setWidth > box.clientWidth / 2) {
        offset += speed * dt / 1000;
        apply();
      }
      requestAnimationFrame(frame);
    }

    // Myš nad pásom = zastaviť, aby sa dalo čítať.
    box.addEventListener('mouseenter', function () { hover = true; });
    box.addEventListener('mouseleave', function () { hover = false; });

    // Potiahnutie prstom alebo myšou do strany.
    box.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true; moved = 0;
      startX = e.clientX; startOffset = offset;
      box.classList.add('is-dragging');
      try { box.setPointerCapture(e.pointerId); } catch (err) {}
    });
    box.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      moved = Math.max(moved, Math.abs(e.clientX - startX));
      offset = startOffset - (e.clientX - startX);
      apply();
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      box.classList.remove('is-dragging');
      resumeAt = performance.now() + CONFIG.resumeDelay;
    }
    box.addEventListener('pointerup', endDrag);
    box.addEventListener('pointercancel', endDrag);

    // Vodorovné posúvanie touchpadom.
    box.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      offset += e.deltaX;
      apply();
      resumeAt = performance.now() + CONFIG.resumeDelay;
    }, { passive: false });

    // Mimo obrazovky sa nehýbe (šetrí výkon).
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
      }).observe(box);
    }

    window.addEventListener('resize', function () { measure(); apply(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); apply(); });

    measure();
    apply();
    requestAnimationFrame(frame);
  }

  function mount(el) {
    var after = document.querySelector(CONFIG.insertAfter);
    if (after && after.parentNode) {
      after.parentNode.insertBefore(el, after.nextSibling);
      return true;
    }
    var parent = document.querySelector(CONFIG.fallbackParent);
    if (parent) { parent.appendChild(el); return true; }
    return false;
  }

  function init() {
    if (CONFIG.onlyHomepage && !document.querySelector('.layout-type-homepage')) return;
    if (document.querySelector('.p3r')) return;

    loadData().then(function (data) {
      var el = render(data);
      if (!el) return;
      if (!document.getElementById('p3r-style')) {
        var st = document.createElement('style');
        st.id = 'p3r-style';
        st.textContent = CSS;
        document.head.appendChild(st);
      }
      if (mount(el)) animate(el);
    }).catch(function (err) {
      if (window.console) console.warn('[3dčko recenzie] Nepodarilo sa načítať recenzie:', err && err.message);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
