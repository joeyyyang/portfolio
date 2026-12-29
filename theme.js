// Theme toggle: light ↔ dark. First visit follows the system setting;
// once the visitor clicks, the choice is saved in localStorage.
(function () {
  var KEY = 'theme';
  var root = document.documentElement;
  var mq = window.matchMedia('(prefers-color-scheme: dark)');

  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function current() { return saved() || (mq.matches ? 'dark' : 'light'); }
  function apply(mode) {
    root.setAttribute('data-theme', mode);
    var btn = document.querySelector('[data-theme-toggle]');
    if (btn) {
      var label = mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    }
  }

  apply(current());
  mq.addEventListener('change', function () { if (!saved()) apply(current()); });

  document.addEventListener('DOMContentLoaded', function () {
    apply(current());
    var btn = document.querySelector('[data-theme-toggle]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(KEY, next); } catch (e) {}
      apply(next);
    });
  });
})();
