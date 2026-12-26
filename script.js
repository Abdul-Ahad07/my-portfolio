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


  /* ---------- live build: agent cursors + auto scroll ---------- */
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
    var DURATION = 32000;

    var cursors = [];
    var rafId = null;
    var running = false;
    var tourStart = 0;
    var maxScroll = 0;

    function isMobile() { return window.innerWidth < 700; }

    function makeCursors() {
      var n = isMobile() ? 10 : 20;
      agentCount.textContent = n;
      buildLayer.innerHTML = '';
      cursors = [];
      for (var i = 0; i < n; i++) {
        var el = document.createElement('div');
        el.className = 'build-cursor';
        el.style.color = COLORS[i % COLORS.length];
        el.innerHTML = ARROW + '<i></i>';
        buildLayer.appendChild(el);
        var c = {
          el: el,
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          tx: 0, ty: 0,
          speed: 0.035 + Math.random() * 0.05,
          size: 12 + Math.random() * 8
        };
        el.style.width = c.size + 'px';
        el.style.height = c.size + 'px';
        pickTarget(c);
        cursors.push(c);
      }
    }

    function pickTarget(c) {
      c.tx = 40 + Math.random() * Math.max(60, window.innerWidth - 80);
      c.ty = 40 + Math.random() * Math.max(60, window.innerHeight - 80);
    }

    function stepCursors() {
      for (var i = 0; i < cursors.length; i++) {
        var c = cursors[i];
        c.x += (c.tx - c.x) * c.speed;
        c.y += (c.ty - c.y) * c.speed;
        if (Math.abs(c.tx - c.x) < 6 && Math.abs(c.ty - c.y) < 6) {
          pickTarget(c);
          if (Math.random() < 0.35) {
            c.el.classList.add('click');
            setTimeout((function (el) { return function () { el.classList.remove('click'); }; })(c.el), 480);
          }
        }
        c.el.style.transform = 'translate(' + c.x.toFixed(1) + 'px,' + c.y.toFixed(1) + 'px)';
      }
    }

    function stopBuild(statusText, cls) {
      if (!running && statusText !== 'Stopped') return;
      running = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (agentStatus) {
        agentStatus.textContent = statusText;
        agentStatus.className = 'agent-status' + (cls ? ' ' + cls : '');
      }
      for (var i = 0; i < cursors.length; i++) cursors[i].el.style.opacity = '0';
      setTimeout(function () {
        agentBar.classList.add('out');
        setTimeout(function () {
          agentBar.hidden = true;
          buildLayer.innerHTML = '';
          cursors = [];
        }, 400);
      }, 900);
    }

    function tourFrame(now) {
      if (!running) return;
      if (!tourStart) tourStart = now;
      var p = Math.min(1, (now - tourStart) / DURATION);
      window.scrollTo({ top: Math.round(maxScroll * p), behavior: 'instant' });

      var tok = Math.round(TOTAL_TOKENS * p);
      tokNum.textContent = tok;
      tokFill.style.width = (p * 100).toFixed(1) + '%';

      stepCursors();
      if (p >= 1) { stopBuild('Done', 'done'); return; }
      rafId = requestAnimationFrame(tourFrame);
    }

    function startBuild() {
      if (running) return;
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (maxScroll < 200) return;
      running = true;
      tourStart = 0;
      tokNum.textContent = '0';
      tokFill.style.width = '0%';
      agentStatus.textContent = 'Running';
      agentStatus.className = 'agent-status';
      agentBar.classList.remove('out');
      agentBar.hidden = false;
      makeCursors();
      rafId = requestAnimationFrame(tourFrame);
    }

    /* any real user input stops the tour */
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

    /* start a moment after load */
    window.addEventListener('load', function () {
      setTimeout(startBuild, 700);
    });
  }

  /* ---------- footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
