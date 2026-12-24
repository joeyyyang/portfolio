// Interactions shared by the home and case pages.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* ---------- particle field: a drifting "query vector" with lines to its k nearest neighbours (autoplay, no pointer input) ---------- */
  function Field(canvas, opt) {
    opt = Object.assign({ density: 1, k: 8, query: true, onBlue: false, link: 110, accent: .45 }, opt || {});
    var host = canvas.parentElement, ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pts = [], visible = true, t = 0;
    var q = { x: 0, y: 0 };
    var col = {};

    function readColors() {
      var cs = getComputedStyle(root);
      col.dot = opt.onBlue ? '255,255,255' : cs.getPropertyValue('--p-dot').trim();
      col.idle = opt.onBlue ? '255,255,255' : cs.getPropertyValue('--p-idle').trim();
    }
    function dot(a) { return 'rgba(' + col.dot + ',' + a * opt.accent + ')'; } // accent colour, toned down by opt.accent
    function resize() {
      W = host.clientWidth; H = host.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(160, (W * H) / 9000) * opt.density);
      while (pts.length < n) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, r: Math.random() * 1.4 + .8 });
      pts.length = n;
      if (reduce) draw();
    }
    function step() {
      t += 1;
      q.x = W * (.5 + .36 * Math.sin(t / 300)); q.y = H * (.48 + .3 * Math.sin(t / 190)); // the query point drifts on its own
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.vx *= .985; p.vy *= .985;
        var sp = Math.abs(p.vx) + Math.abs(p.vy);
        if (sp < .12) { p.vx += (Math.random() - .5) * .04; p.vy += (Math.random() - .5) * .04; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x += W; if (p.x > W) p.x -= W; if (p.y < 0) p.y += H; if (p.y > H) p.y -= H;
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var L = opt.link, L2 = L * L, i, j, p, o, dx, dy, d2;
      // faint mesh between nearby particles
      for (i = 0; i < pts.length; i++) {
        p = pts[i];
        for (j = i + 1; j < pts.length; j++) {
          o = pts[j]; dx = p.x - o.x; dy = p.y - o.y; d2 = dx * dx + dy * dy;
          if (d2 < L2) { ctx.strokeStyle = 'rgba(' + col.idle + ',' + (opt.onBlue ? .16 : .22) * (1 - d2 / L2) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(o.x, o.y); ctx.stroke(); }
        }
      }
      // k nearest neighbours of the query point
      var near = [];
      if (opt.query) {
        near = pts.map(function (p, i) { var dx = p.x - q.x, dy = p.y - q.y; return { i: i, d: dx * dx + dy * dy }; })
          .sort(function (a, b) { return a.d - b.d; }).slice(0, opt.k);
        near.forEach(function (n, rank) {
          var p = pts[n.i];
          ctx.strokeStyle = dot(.75 - rank * .06); ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.setLineDash([]);
        });
      }
      var hit = {}; near.forEach(function (n) { hit[n.i] = 1; });
      for (i = 0; i < pts.length; i++) {
        p = pts[i];
        ctx.fillStyle = hit[i] ? dot(1) : 'rgba(' + col.idle + ',' + (opt.onBlue ? .55 : .75) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, hit[i] ? p.r + 1.6 : p.r, 0, 6.283); ctx.fill();
        if (hit[i]) { ctx.strokeStyle = dot(.25); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 4, 0, 6.283); ctx.stroke(); }
      }
      if (opt.query) { // the query marker
        ctx.strokeStyle = dot(.9); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(q.x, q.y, 7, 0, 6.283); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(q.x - 13, q.y); ctx.lineTo(q.x - 9, q.y); ctx.moveTo(q.x + 9, q.y); ctx.lineTo(q.x + 13, q.y);
        ctx.moveTo(q.x, q.y - 13); ctx.lineTo(q.x, q.y - 9); ctx.moveTo(q.x, q.y + 9); ctx.lineTo(q.x, q.y + 13); ctx.stroke();
      }
    }
    function loop() { if (visible) { step(); draw(); } requestAnimationFrame(loop); }

    new ResizeObserver(resize).observe(host);
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(host);
    new MutationObserver(function () { readColors(); if (reduce) draw(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    readColors(); resize();
    if (!reduce) loop();
  }

  function onScroll(fn) { var busy = false; window.addEventListener('scroll', function () { if (!busy) { busy = true; requestAnimationFrame(function () { fn(); busy = false; }); } }, { passive: true }); fn(); }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('canvas[data-field]').forEach(function (c) {
      Field(c, { onBlue: c.dataset.field === 'blue', density: parseFloat(c.dataset.density || 1), query: c.dataset.query !== 'off' });
    });

    var nav = document.querySelector('nav.top'), bar = document.querySelector('.progress');
    onScroll(function () {
      if (nav) nav.classList.toggle('scrolled', scrollY > 10);
      if (bar) { var h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%'; }
    });

    /* reveal on scroll */
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .15 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

    /* ---------- endorsements: all messages show together (the whole chat fades in as one block) ---------- */
    document.querySelectorAll('.thread .msg').forEach(function (m) {
      var typing = m.querySelector('.typing'); if (typing) typing.remove();
      m.classList.add('show');
    });

    /* ---------- case page: TOC scrollspy + result bars ---------- */
    var tocLinks = [].slice.call(document.querySelectorAll('.toc a[href^="#"]'));
    if (tocLinks.length) {
      var secs = tocLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });
      onScroll(function () {
        var on = 0; secs.forEach(function (s, i) { if (s.getBoundingClientRect().top < 140) on = i; });
        tocLinks.forEach(function (a, i) { a.classList.toggle('on', i === on); });
      });
    }
    var bio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.querySelectorAll('.to').forEach(function (b) { b.style.width = b.dataset.to + '%'; }); bio.unobserve(e.target); } });
    }, { threshold: .3 });
    document.querySelectorAll('.bars').forEach(function (b) { bio.observe(b); });
  });
})();
