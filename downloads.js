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
})();
