(function () {
  // Best-effort detection only, and no attempt to get around a webview's URL
  // policy: visitors inside TikTok see the App Store search first, because the
  // direct link can be blocked there. Everyone else gets the normal link, which
  // also works without JavaScript.
  var ua = navigator.userAgent || '';
  var android = /Android/i.test(ua);
  var inApp = /TikTok|musical_ly|Bytedance|ByteLocale|\btrill\b/i.test(ua) && !android;
  var all = function (selector, run) { Array.prototype.forEach.call(document.querySelectorAll(selector), run); };

  if (android) all('[data-android]', function (el) { el.hidden = false; });
  if (inApp) {
    all('[data-direct]', function (el) { el.hidden = true; });
    all('[data-in-app]', function (el) { el.hidden = false; });
    all('[data-in-app-label]', function (el) { el.textContent = el.getAttribute('data-in-app-label'); });
  }

  all('[data-copy-name]', function (button) {
    var status = document.querySelector('[data-copy-status]');
    var say = function (key) { return function () { status.textContent = button.getAttribute(key); status.className = 'microcopy said'; }; };
    button.addEventListener('click', function () {
      if (!navigator.clipboard || !navigator.clipboard.writeText) { say('data-fail')(); return; }
      navigator.clipboard.writeText('Kandro').then(say('data-done'), say('data-fail'));
    });
  });

  // Visit counter: adds one to a daily total and nothing else. No cookie, no
  // stored value, no visitor id. What is counted is described in the privacy
  // notice (section 8) and in the migration 20261230170000_site_visit_buttons.
  var COUNTER = 'https://omtmxqzwxvthycyfkggv.supabase.co/rest/v1/rpc/count_site_visit';
  var KEY = 'sb_publishable_Z0OKgjMd7dbidCjSlRsUWQ_JN3IYnM2'; // public by design, the same one the app ships
  var from = document.referrer || '';
  var source = /TikTok|musical_ly|Bytedance|ByteLocale|\btrill\b/i.test(ua) || /^https?:\/\/([\w-]+\.)*tiktok\.com\//i.test(from) ? 'tiktok'
    : /Instagram/i.test(ua) || /^https?:\/\/([\w-]+\.)*instagram\.com\//i.test(from) ? 'instagram' : 'other';
  var robot = navigator.webdriver || /bot\b|crawl|spider|preview|headless|lighthouse/i.test(ua);
  var counted = {};
  var count = function (event) {
    // window.kandroLeaving: the page is only passing on to the other language.
    if (counted[event] || robot || window.kandroLeaving || location.hostname !== 'getkandro.com' || !window.fetch) return;
    counted[event] = true;
    // keepalive lets the count finish while the App Store is already opening.
    fetch(COUNTER, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json', apikey: KEY },
      body: JSON.stringify({ p_language: document.documentElement.lang === 'de' ? 'de' : 'en', p_source: source, p_event: event })
    }).catch(function () {});
  };

  // A reload, a step back or a switch of language is the same visit.
  var entry = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  var switched = from.indexOf(location.origin + '/') === 0 && new URLSearchParams(location.search).has('lang');
  if (!(entry && entry.type !== 'navigate') && !switched) count('view');

  // Which button is popular: one word per button, at most once per visit.
  var topStore = document.querySelector('a[data-app-store]');
  var nameOf = function (el) {
    if (el.hasAttribute('data-copy-name')) return 'copy_name';
    if (el.tagName === 'SUMMARY') return el.parentNode.open ? '' : 'help_open';
    if (/^https:\/\/apps\.apple\.com\//.test(el.href)) return el.closest('details') ? 'store_help' : el === topStore ? 'store_top' : 'store_bottom';
    return el.className === 'lang' ? 'language' : 'other_link';
  };
  document.addEventListener('click', function (event) {
    var el = event.target.closest && event.target.closest('a, button, summary');
    var name = el && nameOf(el);
    if (name) count(name);
  });
})();
