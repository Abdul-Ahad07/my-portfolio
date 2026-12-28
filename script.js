/* Abdul Ahad — Portfolio interactions */

(function () {
  'use strict';

  /* ---------- custom cursor (desktop) ---------- */
  var cursor = document.querySelector('.cursor');
  var dot = document.querySelector('.cursor-dot');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (fine && cursor && dot) {
    var cx = 0, cy = 0, tx = 0, ty = 0;

    document.addEventListener('mousemove', function (e) {
      tx = e.clientX;
      ty = e.clientY;
      dot.style.transform = 'translate(' + (tx - 2.5) + 'px,' + (ty - 2.5) + 'px)';
    });

    (function loop() {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      cursor.style.transform = 'translate(' + (cx - 16) + 'px,' + (cy - 16) + 'px)';
      requestAnimationFrame(loop);
    })();

    document.querySelectorAll('a, button, .filter, input').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cursor.classList.add('grow'); });
      el.addEventListener('mouseleave', function () { cursor.classList.remove('grow'); });
    });
  }

  /* ---------- nav: scrolled state ---------- */
  var nav = document.getElementById('nav');
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 30);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var navLinks = document.getElementById('navLinks');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.textContent = open ? '✕' : '☰';
    });
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        navLinks.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.textContent = '☰';
      });
    });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { revealObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- work filters ---------- */
  var filters = document.querySelectorAll('.filter');
  var cards = document.querySelectorAll('.work-grid .card');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      filters.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      cards.forEach(function (card) {
        var show = filter === 'all' || card.getAttribute('data-cat') === filter;
        card.classList.toggle('hide', !show);
      });
    });
  });

  /* ---------- active nav link on scroll ---------- */
  var sections = ['work', 'about', 'journey', 'contact']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var links = document.querySelectorAll('.nav-links a');

  if ('IntersectionObserver' in window && sections.length) {
    var sectionObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { sectionObs.observe(s); });
  }

  /* ---------- footer form -> WhatsApp ---------- */
  var form = document.getElementById('projectForm');
  var input = document.getElementById('projectInput');
  if (form && input) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text) {
        input.focus();
        return;
      }
      var url = 'https://wa.me/923144005234?text=' + encodeURIComponent('Hi Abdul Ahad, ' + text);
      window.open(url, '_blank', 'noopener');
      input.value = '';
    });
  }


  /* ---------- live build: wireframe -> built, agent cursors, auto scroll ---------- */
  var buildLayer = document.getElementById('buildLayer');
  var agentBar = document.getElementById('agentBar');
  var agentStop = document.getElementById('agentStop');
  var agentStatus = document.getElementById('agentStatus');
  var tokNum = document.getElementById('tokNum');
  var tokFill = document.getElementById('tokFill');
  var agentCount = document.getElementById('agentCount');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (buildLayer && agentBar && !reduceMotion) {
    var COLORS = ['#7c5cff', '#22d3ee', '#4ade80', '#facc15', '#f472b6', '#fb923c', '#60a5fa', '#e21b2c'];
    var ARROW = '<svg viewBox="0 0 24 24"><path d="M5.5 2.5 L5.5 20 L10.2 15.4 L13.2 22 L16.1 20.6 L13.1 14.2 L19 14.2 Z" fill="currentColor"/></svg>';
    var TOTAL_TOKENS = 200;
    var N_CURSORS = 20;

    var WF_TEXT = 'h1,h2,h3,h4,h5,p,.eyebrow,.hero-hi,.hero-role,.hero-loc,.card-num,.tl-year,.stat b,.stat span,.quote-name,.tools-label,.shipped-item,.c-row,.contact-list a,.footer-form input,.footer-bottom p,.nav-links a,.nav-cta,.logo,.hero-bg';
    var WF_BOX = '.card,.show-card,.contact-preview,.quote-card,.btn,.step,.tl-item,.tags span,.c-ico,.footer-form button,.marquee-track span';

    var cursors = [];
    var rafId = null;
    var running = false;
    var tourStart = 0;
    var maxScroll = 0;
    var duration = 30000;
    var buildStart = 0;
    var HERO_BUILD_MS = 4200;
    var wfEls = [];
    var wfObserver = null;

    /* ---- wireframe ---- */
    function collectWf() {
      wfEls = [];
      document.querySelectorAll(WF_TEXT).forEach(function (el) {
        if (el.closest('.build-layer') || el.closest('.agent-bar')) return;
        el.classList.add('wf'); wfEls.push(el);
      });
      document.querySelectorAll('img').forEach(function (el) {
        el.classList.add('wf-img'); wfEls.push(el);
      });
      document.querySelectorAll(WF_BOX).forEach(function (el) {
        el.classList.add('wf-box'); wfEls.push(el);
      });
    }

    function resolveEl(el) {
      el.classList.remove('wf', 'wf-img', 'wf-box');
    }

    function resolveAll() {
      wfEls.forEach(resolveEl);
      if (wfObserver) { wfObserver.disconnect(); wfObserver = null; }
    }

    /* hero (already on screen) builds in one by one */
    function buildViewport() {
      var vh = window.innerHeight;
      var inView = [];
      var rest = [];
      wfEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) inView.push(el); else rest.push(el);
      });

      /* hero (already on screen) builds in one by one */
      var step = Math.max(40, (HERO_BUILD_MS - 700) / Math.max(1, inView.length));
      inView.forEach(function (el, i) {
        setTimeout(function () { resolveEl(el); }, 600 + i * step + Math.random() * 180);
      });

      /* everything below resolves as it scrolls into view */
      if ('IntersectionObserver' in window) {
        wfObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var el = entry.target;
            wfObserver.unobserve(el);
            setTimeout(function () { resolveEl(el); }, 120 + Math.random() * 380);
          });
        }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
        rest.forEach(function (el) { wfObserver.observe(el); });
      } else {
        setTimeout(resolveAll, 5000);
      }
    }

    /* ---- cursors ---- */
    function makeCursors() {
      agentCount.textContent = N_CURSORS;
      buildLayer.innerHTML = '';
      cursors = [];
      for (var i = 0; i < N_CURSORS; i++) {
        var el = document.createElement('div');
        el.className = 'build-cursor';
        el.style.color = COLORS[i % COLORS.length];
        el.innerHTML = ARROW + '<i></i>';
        buildLayer.appendChild(el);
        var c = {
          el: el,
          x: window.innerWidth * (0.3 + Math.random() * 0.4),
          y: window.innerHeight * (0.3 + Math.random() * 0.4),
          tx: 0, ty: 0,
          speed: 0.035 + Math.random() * 0.055,
          size: 12 + Math.random() * 8
        };
        el.style.width = c.size + 'px';
        el.style.height = c.size + 'px';
        pickTarget(c);
        el.style.transform = 'translate(' + c.x.toFixed(1) + 'px,' + c.y.toFixed(1) + 'px)';
        cursors.push(c);
      }
    }

    function pickTarget(c) {
      c.tx = 30 + Math.random() * Math.max(60, window.innerWidth - 60);
      c.ty = 30 + Math.random() * Math.max(60, window.innerHeight - 60);
    }

    function stepCursors() {
      for (var i = 0; i < cursors.length; i++) {
        var c = cursors[i];
        c.x += (c.tx - c.x) * c.speed;
        c.y += (c.ty - c.y) * c.speed;
        if (Math.abs(c.tx - c.x) < 6 && Math.abs(c.ty - c.y) < 6) {
          pickTarget(c);
          if (Math.random() < 0.4) {
            c.el.classList.add('click');
            setTimeout((function (el) { return function () { el.classList.remove('click'); }; })(c.el), 480);
          }
        }
        c.el.style.transform = 'translate(' + c.x.toFixed(1) + 'px,' + c.y.toFixed(1) + 'px)';
      }
    }

    /* ---- status bar ---- */
    function setStatus(text, cls) {
      if (!agentStatus) return;
      agentStatus.textContent = text;
      agentStatus.className = 'agent-status' + (cls ? ' ' + cls : '');
    }

    function hideBar() {
      agentBar.classList.add('out');
      setTimeout(function () {
        agentBar.hidden = true;
        buildLayer.innerHTML = '';
        cursors = [];
      }, 400);
    }

    function stopBuild(statusText, cls) {
      if (!running) return;
      running = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      setStatus(statusText, cls);
      resolveAll();
      for (var i = 0; i < cursors.length; i++) cursors[i].el.style.opacity = '0';
      setTimeout(hideBar, 900);
    }

    /* ---- the tour ---- */
    function tourFrame(now) {
      if (!running) return;
      if (!buildStart) buildStart = now;

      var buildElapsed = now - buildStart;
      var buildP = Math.min(1, buildElapsed / HERO_BUILD_MS);

      var p = 0;
      if (buildElapsed > HERO_BUILD_MS) {
        if (!tourStart) tourStart = now;
        p = Math.min(1, (now - tourStart) / duration);
        window.scrollTo({ top: Math.round(maxScroll * p), behavior: 'instant' });
      }

      var overall = buildP * 0.14 + p * 0.86;
      tokNum.textContent = Math.round(TOTAL_TOKENS * overall);
      tokFill.style.width = (overall * 100).toFixed(1) + '%';

      stepCursors();
      if (p >= 1) { stopBuild('Done', 'done'); return; }
      rafId = requestAnimationFrame(tourFrame);
    }

    function startBuild() {
      if (running) return;
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (maxScroll < 200) { document.body.classList.remove('is-loading'); return; }

      duration = Math.max(20000, Math.min(48000, maxScroll * 4.2));

      running = true;
      tourStart = 0;
      buildStart = performance.now();

      tokNum.textContent = '0';
      tokFill.style.width = '0%';
      agentBar.classList.remove('out');
      agentBar.hidden = false;
      setStatus('Loading page');
      makeCursors();

      /* phase 1: dark loader with cursors */
      document.body.classList.add('is-loading');
      setTimeout(function () {
        document.body.classList.remove('is-loading');
        collectWf();
        buildViewport();
        setStatus('Running');
        buildStart = performance.now();
        tourStart = 0;
        rafId = requestAnimationFrame(tourFrame);
      }, 1100);
    }

    /* ---- user input stops the tour ---- */
    function userInterrupt() {
      if (running) stopBuild('Stopped', 'stopped');
    }
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) {
      window.addEventListener(ev, userInterrupt, { passive: true });
    });
    if (agentStop) agentStop.addEventListener('click', userInterrupt);

    window.addEventListener('resize', function () {
      if (!running) return;
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    });

    window.addEventListener('load', function () {
      setTimeout(startBuild, 250);
    });
  }

  /* ---------- footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

/* ---------- visit counter (pure JS, localStorage) ---------- */
(function () {
  var badge = document.getElementById('visitBadge');
  if (!badge) return;
  try {
    var key = 'office_visits';
    var n = parseInt(localStorage.getItem(key) || '0', 10) + 1;
    localStorage.setItem(key, String(n));
    badge.textContent = n >= 2
      ? 'WELCOME BACK · VISIT ' + String(n).padStart(2, '0')
      : 'VISIT ' + String(n).padStart(2, '0');
    badge.classList.toggle('back', n >= 2);
    badge.hidden = false;
  } catch (e) {}
})();
