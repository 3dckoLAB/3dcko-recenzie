/*
 * 3dčko – banner „Čo hovoria zákazníci“ s recenziami z Heureky.
 * Veľká vybraná recenzia vľavo, čísla hore vpravo, pomaly sa posúvajúci pás kariet.
 * Dáta: reviews.json v rovnakom adresári ako tento súbor (generuje GitHub Action).
 * Vloženie: <script src=".../heureka-recenzie.js" defer></script> do vlastného kódu e-shopu.
 */
(function () {
  'use strict';
  if (window.__p3dckoReviewsInstalled) return;
  window.__p3dckoReviewsInstalled = true;

  var SCRIPT = document.currentScript;

  var CONFIG = {
    onlyHomepage: true,
    // Banner sa vloží ZA tento prvok (produkty „Z našej ponuky“), teda tesne nad pätičku.
    insertAfter: '#id-content-center .c1198',
    fallbackParent: '#id-content-center',
    titleStart: 'Čo hovoria',
    titleAccent: 'zákazníci',
    linkText: 'Všetky recenzie na Heureke',
    customerLabel: 'Overený zákazník',
    note: 'Výber recenzií od overených zákazníkov z Heureka.sk',
    // Veľká recenzia vľavo: časť jej textu (ak sa nenájde, vyberie sa najdlhšia).
    featuredMatch: 'Oslava vďaka dekorácií',
    // Fráza vo veľkej recenzii, ktorá sa podčiarkne (ak sa nenájde, nič sa nepodčiarkne).
    featuredHighlight: 'Oslava vďaka dekorácií bola super',
    // Slová, ktoré sa v malých kartách zvýraznia tučným písmom (najviac 2 na kartu).
    keywords: [
      '(?:super |veľmi |velmi |extrémne |extremne )?(?:rýchl|rychl)\\S*(?: (?:dodanie|doručenie|dodali|vybavenie|spracovanie|reakcia|výroba|vyroba)\\S*)?',
      '(?:výborn|perfektn|skvel|kvalitn)\\S* (?:komunikáci|balen|zabalen|prístup|pristup)\\S*',
      '(?:krásn|pekn|krasn)\\S* (?:zápich|zapich|výrob|dekoráci|dekoraci)\\S*',
      '(?:vrelo |všetkým |vsetkym )?odporúčam',
      '(?:maximáln|maximaln|veľk|velk)\\S* spokojnos\\S*'
    ],
    maxCards: 16,
    speed: 26,
    resumeDelay: 2500,
    cacheMinutes: 30,
    dataUrl: SCRIPT && SCRIPT.src ? new URL('reviews.json', SCRIPT.src).href : null
  };

  var CACHE_KEY = 'p3dcko_reviews_v1';
  var MONTHS = ['január', 'február', 'marec', 'apríl', 'máj', 'jún', 'júl', 'august', 'september', 'október', 'november', 'december'];

  // Ručne kreslené čiary (podčiarknutie nadpisu a zvýraznenej frázy).
  var SCRIBBLE = '<svg class="p4r-u-line" viewBox="0 0 220 16" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="M4 10.5C38 5.5 77 3.8 118 5.6c30 1.3 58 3.6 97 1.4M30 13c42-3.4 96-4 150-1.6"/></svg>';
  var MARK_BG = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 8' preserveAspectRatio='none'%3E%3Cpath d='M1 5.2C12 3.4 23 6.4 34 4.6S52 3.6 59 4.8' fill='none' stroke='%23f5b400' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E\")";

  var CSS = [
    /* hrubé písmo len pre banner (vlastný názov, aby neovplyvnilo zvyšok webu) */
    "@font-face{font-family:'3dcko Nunito Black';font-style:normal;font-weight:900;font-display:swap;",
    "src:url(https://fonts.gstatic.com/s/nunitosans/v19/pe1mMImSLYBIv1o4X1M8ce2xCx3yop4tQpF_MeTm0lfGWVpNn64CL7U8upHZIbMV51Q42ptCp5F5bxqqtQ1yiU4Gfy5XvVUlIfM0qh1d65g.woff2) format('woff2');",
    'unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}',
    "@font-face{font-family:'3dcko Nunito Black';font-style:normal;font-weight:900;font-display:swap;",
    "src:url(https://fonts.gstatic.com/s/nunitosans/v19/pe1mMImSLYBIv1o4X1M8ce2xCx3yop4tQpF_MeTm0lfGWVpNn64CL7U8upHZIbMV51Q42ptCp5F5bxqqtQ1yiU4Gfy5Xs1UlIfM0qh1d.woff2) format('woff2');",
    'unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}',
    '.p4r{--ink:#1e1e24;--text:#45414e;--muted:#6f6a78;--line:#e9e3e8;--plum:#4a2c42;--plum-ink:#fff;',
    '--gold:#f5b400;--star-off:#e2dde0;--red:#ee5253;--card-w:262px;--gap:14px;',
    'container-type:inline-size;box-sizing:border-box;margin:44px 0 48px;font-family:"Nunito Sans",sans-serif;color:var(--text)}',
    '.p4r *,.p4r *::before,.p4r *::after{box-sizing:border-box}',

    /* hlavička */
    '.p4r-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:14px 28px;margin-bottom:20px}',
    '.p4r-title{margin:0;font-family:"3dcko Nunito Black","Nunito Sans",sans-serif;font-size:34px;line-height:1.1;font-weight:900;letter-spacing:-.015em;color:var(--ink);text-wrap:balance}',
    '.p4r-u{position:relative;display:inline-block;white-space:nowrap}',
    '.p4r-u-line{position:absolute;left:-2%;bottom:-.32em;width:104%;height:.42em;overflow:visible}',
    '.p4r-u-line path{fill:none;stroke:var(--red);stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}',
    '.p4r-stats{display:flex;align-items:center;gap:0;margin:0;padding:0;list-style:none}',
    '.p4r-stat{display:flex;align-items:center;gap:10px;padding:0 20px;border-left:1px solid var(--line)}',
    '.p4r-stat:first-child{padding-left:0;border-left:0}.p4r-stat:last-child{padding-right:0}',
    '.p4r-num{font-family:"3dcko Nunito Black","Nunito Sans",sans-serif;font-size:34px;line-height:1;font-weight:900;letter-spacing:-.02em;color:var(--ink);font-variant-numeric:tabular-nums}',
    '.p4r-num small{font-size:.55em;font-weight:900;margin-left:1px}',
    '.p4r-lbl{display:flex;flex-direction:column;gap:3px;font-size:13px;line-height:1.25;color:var(--muted)}',

    /* hviezdičky */
    '.p4r-stars{position:relative;display:inline-block;line-height:0;white-space:nowrap}',
    '.p4r-stars svg{width:var(--s,14px);height:var(--s,14px);margin-right:1px;fill:var(--star-off)}',
    '.p4r-stars-fg{position:absolute;inset:0 auto 0 0;overflow:hidden}',
    '.p4r-stars-fg svg{fill:var(--gold)}',

    /* telo: veľká recenzia + pás */
    '.p4r-body{display:grid;grid-template-columns:minmax(270px,35%) minmax(0,1fr);gap:var(--gap);align-items:stretch}',
    '.p4r-feat{position:relative;display:flex;flex-direction:column;gap:14px;margin:0;padding:24px 24px 20px;border-radius:16px;',
    'background:var(--plum);color:var(--plum-ink);overflow:hidden}',
    '.p4r-feat .p4r-stars{--s:16px}.p4r-feat .p4r-stars svg{fill:rgba(255,255,255,.22)}.p4r-feat .p4r-stars-fg svg{fill:var(--gold)}',
    '.p4r-feat blockquote{margin:0}',
    '.p4r-feat p{margin:0;font-size:19px;line-height:1.5;font-weight:700;text-wrap:pretty;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:7;overflow:hidden}',
    '.p4r-feat mark{background:' + MARK_BG + ' repeat-x left bottom/60px 8px;color:inherit;padding-bottom:5px;-webkit-box-decoration-break:clone;box-decoration-break:clone}',
    '.p4r-feat figcaption{margin-top:auto;font-size:13px;color:rgba(255,255,255,.74)}',
    '.p4r-feat figcaption b{color:#fff;font-weight:700}.p4r-feat figcaption span{white-space:nowrap}',

    '.p4r-marquee{display:flex;min-width:0;overflow:hidden;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;',
    '-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 24px,#000 calc(100% - 40px),transparent 100%);',
    'mask-image:linear-gradient(90deg,transparent 0,#000 24px,#000 calc(100% - 40px),transparent 100%)}',
    '.p4r-marquee.is-dragging{cursor:grabbing}',
    '.p4r-track{display:flex;align-items:stretch;gap:var(--gap);width:max-content;margin:0;padding:0 0 0 2px;list-style:none;will-change:transform}',
    '.p4r-card{flex:0 0 var(--card-w);display:flex;flex-direction:column;gap:10px;margin:0;padding:18px 18px 14px;',
    'background:#fff;border:1px solid var(--line);border-radius:14px}',
    '.p4r-card p{margin:0;font-size:14.5px;line-height:1.55;color:var(--text);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:5;overflow:hidden;overflow-wrap:anywhere}',
    '.p4r-card strong{color:var(--ink);font-weight:700}',
    '.p4r-cap{display:flex;flex-wrap:wrap;column-gap:5px;margin-top:auto;padding-top:10px;border-top:1px solid var(--line);font-size:12.5px;color:var(--muted)}',
    '.p4r-cap span{white-space:nowrap}',
    '.p4r-cap b{color:var(--ink);font-weight:700}',

    /* päta */
    '.p4r-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 20px;margin-top:16px}',
    '.p4r-note{margin:0;font-size:12.5px;color:var(--muted)}',
    '.p4r-more{display:inline-flex;align-items:center;gap:10px;font-size:16px;font-weight:700;color:var(--ink)!important;text-decoration:none!important}',
    '.p4r-more svg{width:30px;height:12px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;transition:transform .35s cubic-bezier(.22,1,.36,1)}',
    '.p4r-more:hover span{text-decoration:underline;text-underline-offset:4px}',
    '.p4r-more:hover svg{transform:translateX(5px)}',
    '.p4r a:focus-visible{outline:2px solid var(--plum);outline-offset:4px;border-radius:4px}',

    /* úzky priestor (tablet, mobil) */
    '@container (max-width:880px){.p4r-head{margin-bottom:18px}.p4r-title{font-size:30px}.p4r-num{font-size:28px}.p4r-stat{padding:0 14px}}',
    '@container (max-width:640px){',
    '.p4r-head{flex-direction:column;align-items:flex-start}',
    '.p4r-title{font-size:27px}',
    '.p4r-stats{display:grid;grid-template-columns:repeat(3,auto);justify-content:start;width:100%}',
    '.p4r-stat{flex-direction:column;align-items:flex-start;gap:5px;padding:0 14px}',
    '.p4r-num{font-size:25px}.p4r-lbl{font-size:12px}',
    '.p4r-body{grid-template-columns:minmax(0,1fr)}',
    '.p4r-feat{padding:20px 20px 18px;gap:12px}.p4r-feat p{font-size:17px}',
    '.p4r-marquee{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 36px),transparent 100%);mask-image:linear-gradient(90deg,#000 calc(100% - 36px),transparent 100%)}',
    '.p4r-card{--card-w:236px}.p4r-card p{-webkit-line-clamp:4}',
    '.p4r-foot{flex-direction:column-reverse;align-items:flex-start}}',
    '@media (max-width:600px){.p4r{margin:32px 0 36px}}',
    '@media (prefers-reduced-motion:reduce){.p4r-more svg{transition:none}}'
  ].join('');

  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17.2 6.1 20.4l1.3-6.5L2.5 9.4l6.6-.8z"/></svg>';
  var ARROW = '<svg viewBox="0 0 30 12" aria-hidden="true"><path d="M1 6h27M23 1.5L28 6l-5 4.5"/></svg>';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtNum(n) { return n.toFixed(1).replace('.', ','); }
  function fmtMonth(unix) { var d = new Date(unix * 1000); return MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
  function plural(n) {
    if (n === 1) return 'hodnotenie';
    if (n >= 2 && n <= 4) return 'hodnotenia';
    return 'hodnotení';
  }
  function stars(rating, label) {
    var five = STAR + STAR + STAR + STAR + STAR;
    var pct = Math.max(0, Math.min(100, (rating / 5) * 100));
    return '<span class="p4r-stars" role="img" aria-label="' + esc(label) + '">' + five +
      '<span class="p4r-stars-fg" style="width:' + pct + '%">' + five + '</span></span>';
  }

  var KEYWORDS = new RegExp('(' + CONFIG.keywords.join('|') + ')', 'gi');
  function emphasize(text) {
    var n = 0;
    return esc(text).replace(KEYWORDS, function (m) { return ++n <= 2 ? '<strong>' + m + '</strong>' : m; });
  }
  function quote(text) {
    var t = text.replace(/^["„“]+|["„“]+$/g, '');
    var html = esc(t);
    var h = CONFIG.featuredHighlight && esc(CONFIG.featuredHighlight);
    if (h && html.indexOf(h) !== -1) html = html.replace(h, '<mark>' + h + '</mark>');
    return '„' + html + '“';
  }

  // ---------- dáta ----------
  function readCache() {
    try {
      var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (!c || Date.now() - c.ts > CONFIG.cacheMinutes * 60000) return null;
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
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) { writeCache(data); return data; });
  }

  // ---------- vykreslenie ----------
  function pickFeatured(list) {
    var byMatch = CONFIG.featuredMatch && list.filter(function (r) { return r.text.indexOf(CONFIG.featuredMatch) !== -1; })[0];
    if (byMatch) return byMatch;
    return list.filter(function (r) { return r.text.length <= 240; })
      .sort(function (a, b) { return b.text.length - a.text.length; })[0] || list[0];
  }

  function cardHtml(r, hidden) {
    return '<li class="p4r-card"' + (hidden ? ' aria-hidden="true"' : '') + '>' +
      stars(r.rating, 'Hodnotenie ' + fmtNum(r.rating) + ' z 5') +
      '<p>' + emphasize(r.text) + '</p>' +
      '<div class="p4r-cap"><b>' + esc(CONFIG.customerLabel) + '</b><span>· ' + fmtMonth(r.date) + '</span></div>' +
      '</li>';
  }

  function render(data) {
    var s = data.stats || {};
    var all = (data.reviews || []).slice(0, CONFIG.maxCards);
    if (!all.length || !s.count) return null;
    var feat = pickFeatured(all);
    var rest = all.filter(function (r) { return r !== feat; });
    var cards = rest.map(function (r) { return cardHtml(r, false); }).join('') +
      rest.map(function (r) { return cardHtml(r, true); }).join('');
    var days = s.statsDays ? 'za ' + s.statsDays + ' dní' : 'na Heureke';

    var el = document.createElement('section');
    el.className = 'p4r';
    el.setAttribute('aria-labelledby', 'p4r-title');
    el.innerHTML =
      '<div class="p4r-head">' +
        '<h2 class="p4r-title" id="p4r-title">' + esc(CONFIG.titleStart) + ' <span class="p4r-u">' + esc(CONFIG.titleAccent) + SCRIBBLE + '</span></h2>' +
        '<ul class="p4r-stats">' +
          '<li class="p4r-stat"><span class="p4r-num">' + fmtNum(s.average) + '</span><span class="p4r-lbl">' +
            stars(s.average, 'Priemerné hodnotenie ' + fmtNum(s.average) + ' z 5') + '<span>priemer ' + days + '</span></span></li>' +
          '<li class="p4r-stat"><span class="p4r-num">' + s.count + '</span><span class="p4r-lbl">' + plural(s.count) + '<span>na Heureke</span></span></li>' +
          (s.recommendPct != null ? '<li class="p4r-stat"><span class="p4r-num">' + s.recommendPct + '<small>%</small></span><span class="p4r-lbl">zákazníkov<span>odporúča</span></span></li>' : '') +
        '</ul>' +
      '</div>' +
      '<div class="p4r-body">' +
        '<figure class="p4r-feat">' +
          stars(feat.rating, 'Hodnotenie ' + fmtNum(feat.rating) + ' z 5') +
          '<blockquote><p>' + quote(feat.text) + '</p></blockquote>' +
          '<figcaption><b>' + esc(CONFIG.customerLabel) + '</b> <span>· ' + fmtMonth(feat.date) + ' · Heureka</span></figcaption>' +
        '</figure>' +
        '<div class="p4r-marquee"><ul class="p4r-track" aria-label="Ďalšie recenzie zákazníkov">' + cards + '</ul></div>' +
      '</div>' +
      '<div class="p4r-foot">' +
        '<p class="p4r-note">' + esc(CONFIG.note) + '</p>' +
        '<a class="p4r-more" href="' + esc(data.profileUrl) + '" target="_blank" rel="noopener"><span>' + esc(CONFIG.linkText) + '</span>' + ARROW + '</a>' +
      '</div>';
    return el;
  }

  // ---------- pomalé posúvanie ----------
  function animate(el) {
    var box = el.querySelector('.p4r-marquee');
    var track = el.querySelector('.p4r-track');
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var speed = reduce ? 0 : CONFIG.speed;
    var offset = 0, setWidth = 0, last = 0;
    var hover = false, dragging = false, visible = true, resumeAt = 0, startX = 0, startOffset = 0;

    function measure() {
      var c = track.children, half = c.length / 2;
      setWidth = c[half] ? c[half].offsetLeft - c[0].offsetLeft : 0;
    }
    function apply() {
      if (setWidth > 0) offset = ((offset % setWidth) + setWidth) % setWidth;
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

    box.addEventListener('mouseenter', function () { hover = true; });
    box.addEventListener('mouseleave', function () { hover = false; });
    box.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true; startX = e.clientX; startOffset = offset;
      box.classList.add('is-dragging');
      try { box.setPointerCapture(e.pointerId); } catch (err) {}
    });
    box.addEventListener('pointermove', function (e) {
      if (!dragging) return;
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
    box.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      offset += e.deltaX;
      apply();
      resumeAt = performance.now() + CONFIG.resumeDelay;
    }, { passive: false });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(box);
    }
    window.addEventListener('resize', function () { measure(); apply(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); apply(); });
    measure();
    apply();
    requestAnimationFrame(frame);
  }

  function mount(el) {
    var after = document.querySelector(CONFIG.insertAfter);
    if (after && after.parentNode) { after.parentNode.insertBefore(el, after.nextSibling); return true; }
    var parent = document.querySelector(CONFIG.fallbackParent);
    if (parent) { parent.appendChild(el); return true; }
    return false;
  }

  function addAssets() {
    if (!document.getElementById('p4r-style')) {
      var st = document.createElement('style');
      st.id = 'p4r-style';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
  }

  function init() {
    if (CONFIG.onlyHomepage && !document.querySelector('.layout-type-homepage')) return;
    if (document.querySelector('.p4r')) return;
    loadData().then(function (data) {
      var el = render(data);
      if (!el) return;
      addAssets();
      if (mount(el)) animate(el);
    }).catch(function (err) {
      if (window.console) console.warn('[3dčko recenzie] Nepodarilo sa načítať recenzie:', err && err.message);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
