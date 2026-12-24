/*! consent.js v1.0 · Pixel Node Studio · no dependencies, no external requests
 *
 * Usage (end of <body>):
 *   <script src="assets/consent.js" data-ga="G-XXXXXXX" defer></script>
 *
 *   data-ga          Google Analytics 4 ID. GA loads ONLY after the visitor accepts "Statistics".
 *   data-legacy-key  optional old localStorage key ("accepted"/"declined") to migrate from.
 *
 * Third-party embeds: write <iframe data-consent-src="..."> instead of src="...".
 * They load after the visitor accepts "External content", or with a click on their placeholder.
 *
 * Any element with [data-cc-open] reopens the settings; if none exists, a "Cookies" link is
 * added to the page footer. Any element with [data-year] shows the current year.
 * API: window.PNConsent.open() / .get() / .reset()
 */
(function () {
  'use strict';
  var me = document.currentScript || document.querySelector('script[src*="consent.js"]');
  var GA = me && me.getAttribute('data-ga');
  var LEGACY = me && me.getAttribute('data-legacy-key');
  var KEY = 'pn-consent', VERSION = 1, MAX_AGE = 365 * 864e5;

  var T = {
    el: {
      title: 'Cookies & απόρρητο',
      track: 'Χρησιμοποιούμε cookies στατιστικών (Google Analytics) για να καταλαβαίνουμε πώς χρησιμοποιείται ο ιστότοπος. Ενεργοποιούνται μόνο αν τα αποδεχτείτε.',
      media: 'Ορισμένο περιεχόμενο (χάρτης Google, βίντεο) φορτώνεται από τρίτους που μπορεί να ορίσουν δικά τους cookies.',
      none: 'Ο ιστότοπος δεν χρησιμοποιεί cookies για διαφήμιση ή παρακολούθηση. Αποθηκεύονται μόνο τα τεχνικά απαραίτητα.',
      accept: 'Αποδοχή όλων', reject: 'Απόρριψη', settings: 'Ρυθμίσεις', save: 'Αποθήκευση', ok: 'Εντάξει',
      nec: 'Απαραίτητα', necD: 'Αποθηκεύουν μόνο τις επιλογές σας. Πάντα ενεργά.',
      ana: 'Στατιστικά', anaD: 'Google Analytics: cookies _ga, _ga_*, διάρκεια έως 2 έτη. Ανώνυμα στατιστικά επισκεψιμότητας.',
      ext: 'Εξωτερικό περιεχόμενο', extD: 'Χάρτες Google / βίντεο YouTube. Ο πάροχος μπορεί να ορίσει cookies.',
      load: 'Φόρτωση', ph: 'Το περιεχόμενο φορτώνεται από τρίτο πάροχο (Google) που μπορεί να ορίσει cookies.',
      link: 'Ρυθμίσεις cookies', always: 'Πάντα'
    },
    en: {
      title: 'Cookies & privacy',
      track: 'We use statistics cookies (Google Analytics) to understand how the site is used. They are only enabled if you accept them.',
      media: 'Some content (Google map, videos) is loaded from third parties that may set their own cookies.',
      none: 'This site does not use advertising or tracking cookies. Only strictly necessary data is stored.',
      accept: 'Accept all', reject: 'Reject', settings: 'Settings', save: 'Save', ok: 'OK',
      nec: 'Necessary', necD: 'Only store your choices. Always on.',
      ana: 'Statistics', anaD: 'Google Analytics: cookies _ga, _ga_*, kept up to 2 years. Anonymous traffic statistics.',
      ext: 'External content', extD: 'Google Maps / YouTube videos. The provider may set cookies.',
      load: 'Load', ph: 'This content is loaded from a third-party provider (Google) that may set cookies.',
      link: 'Cookie settings', always: 'Always'
    },
    fr: {
      title: 'Cookies & confidentialité',
      track: 'Nous utilisons des cookies de statistiques (Google Analytics) pour comprendre l’utilisation du site. Ils ne sont activés qu’avec votre accord.',
      media: 'Certains contenus (carte Google, vidéos) sont chargés depuis des tiers qui peuvent déposer leurs propres cookies.',
      none: 'Ce site n’utilise pas de cookies publicitaires ni de suivi. Seules les données strictement nécessaires sont stockées.',
      accept: 'Tout accepter', reject: 'Refuser', settings: 'Paramètres', save: 'Enregistrer', ok: 'OK',
      nec: 'Nécessaires', necD: 'Enregistrent uniquement vos choix. Toujours actifs.',
      ana: 'Statistiques', anaD: 'Google Analytics : cookies _ga, _ga_*, conservés jusqu’à 2 ans. Statistiques anonymes.',
      ext: 'Contenu externe', extD: 'Google Maps / vidéos YouTube. Le fournisseur peut déposer des cookies.',
      load: 'Charger', ph: 'Ce contenu est chargé depuis un fournisseur tiers (Google) qui peut déposer des cookies.',
      link: 'Paramètres des cookies', always: 'Toujours'
    }
  };
  function t() {
    var l = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    return T[l === 'gr' ? 'el' : l] || T.en;
  }

  // ---------- storage ----------
  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      if (c && c.v === VERSION && Date.now() - c.t < MAX_AGE) return c;
      if (!c && LEGACY) {
        var old = localStorage.getItem(LEGACY);
        if (old === 'accepted' || old === 'declined') {
          localStorage.removeItem(LEGACY);
          return write({ analytics: old === 'accepted', media: old === 'accepted' });
        }
      }
    } catch (e) {}
    return null;
  }
  function write(c) {
    c = { v: VERSION, t: Date.now(), analytics: !!c.analytics, media: !!c.media };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    return c;
  }

  // ---------- Google Analytics (only after consent) ----------
  var gaLoaded = false;
  function loadGA() {
    if (!GA || gaLoaded) return;
    gaLoaded = true;
    window['ga-disable-' + GA] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', GA, { anonymize_ip: true });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA);
    document.head.appendChild(s);
  }
  function stopGA() {
    if (!GA) return;
    window['ga-disable-' + GA] = true;
    var host = location.hostname.split('.'), doms = [''];
    for (var i = 0; i < host.length - 1; i++) doms.push('.' + host.slice(i).join('.'));
    document.cookie.split(';').forEach(function (kv) {
      var n = kv.split('=')[0].trim();
      if (/^_ga|^_gid|^_gat/.test(n)) doms.forEach(function (d) {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  // ---------- third-party embeds ----------
  function embeds() { return document.querySelectorAll('iframe[data-consent-src]'); }
  function loadFrame(f) {
    if (f.getAttribute('src')) return;
    f.setAttribute('src', f.getAttribute('data-consent-src'));
    f.style.display = '';
    if (f._ph) { f._ph.remove(); f._ph = null; }
  }
  function placeholders() {
    Array.prototype.forEach.call(embeds(), function (f) {
      if (f.getAttribute('src') || f._ph) return;
      var p = document.createElement('div');
      p.className = (f.className || '') + ' pn-cc-ph';
      p.setAttribute('style', (f.getAttribute('style') || '') +
        ';display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:20px;box-sizing:border-box;' +
        'background:#f1f3f5;color:#333;font:14px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;border-radius:inherit');
      if (f.getAttribute('width') && !/%/.test(f.getAttribute('width'))) p.style.maxWidth = f.getAttribute('width') + 'px';
      p.style.width = p.style.width || '100%';
      p.style.minHeight = (f.getAttribute('height') && !/%/.test(f.getAttribute('height')) ? f.getAttribute('height') + 'px' : (f.offsetHeight || 300) + 'px');
      var msg = document.createElement('span'); msg.style.maxWidth = '420px';
      var b = document.createElement('button'); b.type = 'button';
      b.setAttribute('style', 'cursor:pointer;border:0;border-radius:6px;padding:9px 18px;background:#111;color:#fff;font:600 14px system-ui,sans-serif');
      b.addEventListener('click', function () { loadFrame(f); });
      p._msg = msg; p._btn = b;
      p.appendChild(msg); p.appendChild(b);
      f.style.display = 'none';
      f.parentNode.insertBefore(p, f);
      f._ph = p;
    });
    relabel();
  }
  function relabel() {
    var x = t();
    Array.prototype.forEach.call(document.querySelectorAll('.pn-cc-ph'), function (p) {
      if (p._msg) p._msg.textContent = x.ph;
      if (p._btn) p._btn.textContent = x.load;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-cc-auto]'), function (a) { a.textContent = x.link; });
  }

  // ---------- apply ----------
  var state = null;
  function apply(c) {
    state = c;
    if (c && c.analytics) loadGA(); else stopGA();
    if (c && c.media) Array.prototype.forEach.call(embeds(), loadFrame); else placeholders();
    try { document.dispatchEvent(new CustomEvent('pn-consent', { detail: c })); } catch (e) {}
  }

  // ---------- banner (Shadow DOM: site CSS can't break it, and it can't break the site) ----------
  var host, root;
  var CSS =
    ':host{all:initial}' +
    '.b{position:fixed;z-index:2147483000;left:16px;right:16px;bottom:16px;max-width:520px;margin:0 auto;box-sizing:border-box;' +
    'background:#fff;color:#1a1a1a;border:1px solid rgba(0,0,0,.08);border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.18);' +
    'padding:20px;font:14px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;animation:u .25s ease-out}' +
    '@keyframes u{from{opacity:0;transform:translateY(12px)}}' +
    '@media (prefers-reduced-motion:reduce){.b{animation:none}}' +
    'h2{margin:0 0 6px;font-size:16px;font-weight:700;color:#111}p{margin:0 0 6px;color:#444}' +
    '.r{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}' +
    'button{flex:1 1 auto;cursor:pointer;border-radius:8px;padding:10px 14px;font-weight:600;font-size:14px;font-family:inherit;border:1px solid #111;background:#111;color:#fff}' +
    'button.s{background:#fff;color:#111}button.l{flex:0 0 auto;border-color:transparent;background:none;color:#555;text-decoration:underline;padding:10px 6px}' +
    'button:focus-visible,input:focus-visible{outline:3px solid #2563eb;outline-offset:2px}' +
    '.o{border-top:1px solid #eee;margin-top:12px;padding-top:4px}.o label{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-bottom:1px solid #f2f2f2}' +
    '.o b{display:block;color:#111}.o small{display:block;color:#666;font-size:12.5px}.o input{margin-top:3px;width:18px;height:18px;flex:none;accent-color:#111}' +
    '.o em{font-style:normal;font-size:12px;color:#666;margin-left:auto;flex:none}' +
    '@media (max-width:480px){.b{left:8px;right:8px;bottom:8px;padding:16px}button{flex:1 1 100%}button.l{flex:1 1 100%}}' +
    '@media (prefers-color-scheme:dark){.b{background:#1c1c1e;color:#eee;border-color:#333}h2,.o b{color:#fff}p{color:#ccc}.o small,.o em{color:#aaa}' +
    'button{background:#fff;color:#111;border-color:#fff}button.s{background:#1c1c1e;color:#fff}button.l{color:#bbb;background:none;border-color:transparent}.o,.o label{border-color:#333}}';

  function close() { if (host) { host.remove(); host = root = null; } }

  function show(withSettings) {
    close();
    var x = t(), hasA = !!GA, hasM = embeds().length > 0, cur = state || {};
    host = document.createElement('div');
    host.setAttribute('data-pn-consent', '');
    root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    var h = '<style>' + CSS + '</style><div class="b" role="dialog" aria-modal="false" aria-labelledby="cc-t"><h2 id="cc-t">' + x.title + '</h2>';
    if (!hasA && !hasM) {
      h += '<p>' + x.none + '</p><div class="r"><button data-a="ok">' + x.ok + '</button></div></div>';
    } else {
      if (hasA) h += '<p>' + x.track + '</p>';
      if (hasM) h += '<p>' + x.media + '</p>';
      h += '<div class="o"' + (withSettings ? '' : ' hidden') + '>' +
        '<label><input type="checkbox" checked disabled><span><b>' + x.nec + '</b><small>' + x.necD + '</small></span><em>' + x.always + '</em></label>' +
        (hasA ? '<label><input type="checkbox" data-k="analytics"' + (cur.analytics ? ' checked' : '') + '><span><b>' + x.ana + '</b><small>' + x.anaD + '</small></span></label>' : '') +
        (hasM ? '<label><input type="checkbox" data-k="media"' + (cur.media ? ' checked' : '') + '><span><b>' + x.ext + '</b><small>' + x.extD + '</small></span></label>' : '') +
        '</div><div class="r">' +
        '<button data-a="all">' + x.accept + '</button>' +
        '<button class="s" data-a="none">' + x.reject + '</button>' +
        '<button class="l" data-a="' + (withSettings ? 'save' : 'more') + '">' + (withSettings ? x.save : x.settings) + '</button>' +
        '</div></div>';
    }
    root.innerHTML = h;
    root.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-a]');
      if (!a) return;
      var act = a.getAttribute('data-a');
      if (act === 'more') return show(true);
      var c;
      if (act === 'all') c = { analytics: true, media: true };
      else if (act === 'none' || act === 'ok') c = { analytics: false, media: false };
      else {
        c = {};
        Array.prototype.forEach.call(root.querySelectorAll('input[data-k]'), function (i) { c[i.getAttribute('data-k')] = i.checked; });
      }
      close();
      apply(write(c));
    });
    document.body.appendChild(host);
    var first = root.querySelector('button');
    if (withSettings && first) first.focus({ preventScroll: true });
  }

  function addLink() {
    var opens = document.querySelectorAll('[data-cc-open]');
    Array.prototype.forEach.call(opens, function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); show(true); });
    });
    if (opens.length) return;
    var a = document.createElement('a');
    a.href = '#'; a.setAttribute('data-cc-auto', ''); a.setAttribute('role', 'button');
    a.textContent = t().link;
    a.addEventListener('click', function (e) { e.preventDefault(); show(true); });
    var footers = document.querySelectorAll('footer');
    var f = footers[footers.length - 1];
    if (f) {
      a.setAttribute('style', 'color:inherit;opacity:.75;font-size:12px;text-decoration:underline;cursor:pointer');
      var wrap = document.createElement('div');
      wrap.setAttribute('style', 'text-align:center;padding:10px 0 4px;font-size:12px');
      wrap.appendChild(a);
      f.appendChild(wrap);
    } else {
      a.setAttribute('style', 'position:fixed;left:10px;bottom:10px;z-index:2147482000;background:rgba(0,0,0,.6);color:#fff;font:12px system-ui,sans-serif;padding:5px 10px;border-radius:20px;text-decoration:none');
      document.body.appendChild(a);
    }
  }

  function years() {
    var y = String(new Date().getFullYear());
    Array.prototype.forEach.call(document.querySelectorAll('[data-year]'), function (el) { el.textContent = y; });
  }

  function init() {
    years();
    addLink();
    var c = read();
    apply(c);
    if (!c) show(false);
    // follow in-page language switchers
    new MutationObserver(function () {
      relabel();
      if (host && root && !root.querySelector('.o:not([hidden])')) show(false);
      else if (host) show(true);
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  window.PNConsent = {
    open: function () { show(true); },
    get: function () { return state; },
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} state = null; stopGA(); show(false); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
