// mk-track.js: Umami analytics for one of Myra's sites. Generated from
// Work/umami-analytics/mk-track.template.js; edit there and re-run apply.py.
// No cookies. Loads Umami's script, then names the clicks worth naming.
(function () {
  var ID = '5a407c31-9fa6-47c6-a655-54f6b1d0b243', DOMAIN = 'txt2speech.org';
  var host = location.hostname.replace(/^www\./, '');
  if (host !== DOMAIN || window.mkTrack) return;

  var queue = [];
  function track(name, data) {
    if (window.umami && window.umami.track) window.umami.track(name, data);
    else if (queue.length < 50) queue.push([name, data]);
  }
  window.mkTrack = track;

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://analytics.myrakrusemark.com/script.js';
  s.setAttribute('data-website-id', ID);
  s.onload = function () { queue.splice(0).forEach(function (q) { track(q[0], q[1]); }); };
  document.head.appendChild(s);

  function text(el) {
    var t = (el && (el.getAttribute('aria-label') || el.textContent)) || '';
    return t.replace(/\s+/g, ' ').trim().slice(0, 80);
  }
  // A shop link often just says "View on Etsy"; its card's heading names the product.
  function product(a) {
    var card = a.closest('.card-wrapper, .card, article, li');
    var h = card && card.querySelector('h1, h2, h3, h4, .card__heading');
    return text(h) || text(a);
  }

  // Capture phase: some handlers stop the click from bubbling.
  function onClick(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#frederico-spawn')) return track('worm-click', { page: location.pathname });
    var a = t.closest('a[href]');
    if (!a) return;
    var u;
    try { u = new URL(a.href, location.href); } catch (_) { return; }
    if (!/^https?:$/.test(u.protocol)) return;
    var h = u.hostname.replace(/^www\./, ''), page = location.pathname;
    if (/resume[^/]*\.pdf$/i.test(u.pathname)) return track('resume-click', { page: page, button: text(a) });
    if (h === DOMAIN) {
      if (/^\/frederico\/?$/.test(u.pathname) && page !== u.pathname) track('worm-page-click', { page: page });
      return;
    }
    var shop = /(^|\.)etsy\.com$/.test(h) ? 'etsy-click'
      : /(^|\.)(amazon\.com|amzn\.to|a\.co)$/.test(h) ? 'amazon-click'
      : /(^|\.)ebay\.com$/.test(h) ? 'ebay-click' : '';
    if (shop) return track(shop, { product: product(a), link: h + u.pathname, page: page });
    track('outbound-click', { link: h + u.pathname, page: page });
  }
  document.addEventListener('click', onClick, true);
  document.addEventListener('auxclick', onClick, true);

  // Seconds the page was actually on screen. Umami times a visit from its first
  // to its last hit, so a one-page visit would otherwise read as zero.
  var shown = document.visibilityState === 'visible' ? Date.now() : 0, seen = 0;
  function pause() {
    if (shown) { seen += Date.now() - shown; shown = 0; }
    var sec = Math.round(seen / 1000);
    if (sec >= 2) { seen = 0; track('time-on-page', { seconds: Math.min(sec, 3600), page: location.pathname }); }
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') pause(); else shown = Date.now();
  });
  window.addEventListener('pagehide', pause);
})();
