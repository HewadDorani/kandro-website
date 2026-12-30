(function () {
  // Best-effort detection. TikTok's webview does not open the App Store, so the
  // Kandro card explains TikTok's own "Open in browser" menu there. Tapping the
  // card also marks the address: opened in Safari, that same address goes
  // straight to the App Store. No custom URL schemes, nothing is forced.
  var STORE = 'https://apps.apple.com/app/id6808622187';
  var ua = navigator.userAgent || '';
  var android = /Android/i.test(ua);
  var inTikTok = /TikTok|musical_ly|Bytedance|ByteLocale|\btrill\b/i.test(ua) && !android;
  var iphone = /iPhone|iPod/i.test(ua);
  var card = document.querySelector('[data-kandro]');
  var sheet = document.querySelector('[data-sheet]');
  var mark = function (on) {
    var url = new URL(location.href);
    if (on) url.searchParams.set('get', 'kandro'); else url.searchParams.delete('get');
    try { history.replaceState(null, '', url.pathname + url.search + url.hash); } catch (e) {}
  };

  if (android) {
    document.body.className = 'android';
    document.querySelector('[data-note]').textContent = 'Only for iPhone right now';
  }

  if (iphone && !inTikTok && new URLSearchParams(location.search).get('get') === 'kandro') {
    mark(false); // so that going back does not send the visitor away again
    document.querySelector('[data-button]').textContent = 'Open the App Store';
    location.href = STORE;
  }

  if (inTikTok) {
    var close = function () { sheet.hidden = true; mark(false); card.focus({ preventScroll: true }); };
    card.addEventListener('click', function (event) {
      event.preventDefault();
      mark(true);
      sheet.hidden = false;
      document.getElementById('sheet-title').focus({ preventScroll: true });
    });
    document.querySelector('[data-close]').addEventListener('click', close);
    sheet.addEventListener('click', function (event) { if (event.target === sheet) close(); });
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && !sheet.hidden) close(); });
  }
})();
