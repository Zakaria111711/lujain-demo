/* reveal on scroll, count-up numbers, active anchor, hero parallax, header hairline.
   Vanilla, transform/opacity only. prefers-reduced-motion: nothing animates (content stays visible). */
(function () {
  var d = document, root = d.documentElement;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var top = d.querySelector('.top');
  function onScroll() { if (top) top.classList.toggle('scrolled', window.scrollY > 8); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  /* active anchor in both navs */
  var links = [].slice.call(d.querySelectorAll('.nav a, .subnav a'));
  var map = {};
  links.forEach(function (a) { var id = a.getAttribute('href').slice(1); (map[id] = map[id] || []).push(a); });
  function setActive(id) {
    links.forEach(function (a) { a.removeAttribute('aria-current'); });
    (map[id] || []).forEach(function (a) { a.setAttribute('aria-current', 'true'); });
    var s = d.querySelector('.subnav a[aria-current]');
    if (s && s.parentNode.scrollTo) {
      var p = s.parentNode, dx = s.offsetLeft - (p.clientWidth - s.offsetWidth) / 2;
      p.scrollTo({ left: dx, behavior: still ? 'auto' : 'smooth' });
    }
  }
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-35% 0px -55% 0px' });
    Object.keys(map).concat(['top', 'trust']).forEach(function (id) { var el = d.getElementById(id); if (el) spy.observe(el); });
  }

  if (still || !('IntersectionObserver' in window)) return;
  root.classList.add('js');

  function count(el) {
    var n = el.querySelector('.n'), end = parseFloat(el.getAttribute('data-count')), t0 = null, dur = 1400;
    if (!n || !isFinite(end) || end === 0) return;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      var v = Math.round(end * e); n.textContent = root.lang === 'en' ? v.toLocaleString('en-US') : v;
      if (p < 1) requestAnimationFrame(step);
    }
    n.textContent = '0'; requestAnimationFrame(step);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      var c = e.target.querySelector('.num[data-count]'); if (c) count(c);
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  d.querySelectorAll('.reveal').forEach(function (el, i) { el.style.setProperty('--i', i % 4); io.observe(el); });

  /* hero: the small arch drifts slower than the page (transform only, wide screens, only while the hero is visible) */
  var det = d.querySelector('[data-parallax]'), hero = d.getElementById('top');
  if (det && hero && window.matchMedia('(min-width: 64em)').matches) {
    var shift = parseFloat(getComputedStyle(root).getPropertyValue('--parallax-shift')) * parseFloat(getComputedStyle(root).fontSize) || 28, tick = false;
    var upd = function () {
      tick = false;
      var h = hero.offsetHeight, y = Math.min(Math.max(window.scrollY / h, 0), 1);
      det.style.setProperty('--py', (-y * shift * 2).toFixed(1) + 'px');
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  }
})();
