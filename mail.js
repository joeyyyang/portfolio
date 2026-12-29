// Email links: open the visitor's mail app (mailto) and also copy the address, since many browsers have no mail app set up.
(function () {
  var tip;
  function toast(msg) {
    if (!tip) {
      tip = document.createElement('div');
      tip.setAttribute('role', 'status');
      tip.style.cssText = 'position:fixed;left:50%;bottom:28px;translate:-50% 8px;z-index:9999;padding:10px 16px;border-radius:999px;' +
        'background:#d4f53c;color:#111;font:600 13px/1.2 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35);opacity:0;' +
        'transition:opacity .2s,translate .2s;pointer-events:none';
      document.body.appendChild(tip);
    }
    tip.textContent = msg; tip.style.opacity = '1'; tip.style.translate = '-50% 0';
    clearTimeout(tip._t); tip._t = setTimeout(function () { tip.style.opacity = '0'; tip.style.translate = '-50% 8px'; }, 2600);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]'); if (!a) return;
    var addr = a.getAttribute('href').slice(7).split('?')[0];
    if (navigator.clipboard) navigator.clipboard.writeText(addr).then(function () { toast('Email copied · ' + addr); }, function () {});
  });
})();
