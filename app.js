/* =========================================================
   Ahmed Hamdy · portfolio behaviour
   Vanilla JS, no dependencies. Respects prefers-reduced-motion.
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- split headline into animatable characters ---------- */
  function splitText(el) {
    var text = el.textContent;
    el.textContent = '';
    var frag = document.createDocumentFragment();
    var i = 0;
    text.split('').forEach(function (ch) {
      var span = document.createElement('span');
      span.className = 'char';
      span.style.setProperty('--i', i++);
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      frag.appendChild(span);
    });
    el.appendChild(frag);
    el.setAttribute('aria-label', text);
  }
  document.querySelectorAll('[data-split]').forEach(splitText);

  /* ---------- entrance ---------- */
  function enter() {
    document.body.classList.add('is-loaded');
    var loader = document.getElementById('loader');
    if (loader) setTimeout(function () { loader.remove(); }, 900);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { setTimeout(enter, 60); });
  }
  setTimeout(enter, 900);

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  revealEls.forEach(function (el) {
    el.style.setProperty('--d', el.getAttribute('data-delay') || 0);
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- header state + scroll progress ---------- */
  var nav = document.getElementById('nav');
  var bar = document.getElementById('progressBar');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    nav.classList.toggle('is-scrolled', y > 24);
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- active nav link ---------- */
  var sections = ['work', 'about', 'journey', 'contact'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          document.querySelectorAll('[data-nav]').forEach(function (a) {
            a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navIO.observe(s); });
  }

  /* ---------- local clock (Alexandria) ---------- */
  function tick() {
    var t;
    try {
      t = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: false
      }).format(new Date());
    } catch (err) {
      t = new Date().toTimeString().slice(0, 5);
    }
    ['clock', 'clock2'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = t;
    });
  }
  tick();
  setInterval(tick, 15000);

  /* ---------- portrait: show the monogram until a photo loads ---------- */
  (function () {
    var media = document.getElementById('media');
    var img = document.getElementById('portrait');
    if (!media || !img) return;
    function ready() { media.classList.add('is-ready'); }
    function empty() { media.classList.remove('is-ready'); }
    if (img.complete && img.naturalWidth > 0) ready();
    img.addEventListener('load', ready);
    img.addEventListener('error', empty);
  })();

  /* ---------- rotating role ---------- */
  var words = ['C# and OOP', 'ASP.NET in progress', 'Arabic-first products', 'JavaScript and Java'];
  var rot = document.getElementById('rotator');
  if (rot) {
    var word = document.createElement('span');
    word.textContent = words[0];
    rot.appendChild(word);
    requestAnimationFrame(function () { word.classList.add('is-on'); });
    var idx = 0;
    if (!reduce) {
      // one word only: the old one leaves completely, then the new one enters
      setInterval(function () {
        word.classList.remove('is-on');          // slides up and fades out
        setTimeout(function () {
          idx = (idx + 1) % words.length;
          word.textContent = words[idx];
          word.classList.add('jump');            // park it below, no transition
          void word.offsetWidth;
          word.classList.remove('jump');
          word.classList.add('is-on');           // slides up into place
        }, 280);
      }, 3900);
    }
  }

  /* ---------- counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && counters.length) {
    var cIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        var target = parseInt(el.getAttribute('data-count'), 10) || 0;
        var pad = el.textContent.trim().length > 1 && target < 10;
        var start = performance.now();
        var dur = reduce ? 1 : 1300;
        function step(now) {
          var p = Math.min(1, (now - start) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          var val = Math.round(target * eased);
          el.textContent = pad && val < 10 ? '0' + val : String(val);
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        cIO.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cIO.observe(el); });
  }

  /* ---------- custom cursor ---------- */
  if (fine && !reduce) {
    var cur = document.querySelector('.cursor');
    var dot = document.querySelector('.cursor__dot');
    var ring = document.querySelector('.cursor__ring');
    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my, dx = mx, dy = my;
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      cur.classList.add('is-on');
    });
    (function loop() {
      dx += (mx - dx) * 0.35;
      dy += (my - dy) * 0.35;
      rx += (mx - rx) * 0.13;
      ry += (my - ry) * 0.13;
      dot.style.transform = 'translate(' + dx + 'px,' + dy + 'px) translate(-50%,-50%)';
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('a, button, .card, .id-card').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cur.classList.add('is-hot'); });
      el.addEventListener('mouseleave', function () { cur.classList.remove('is-hot'); });
    });
    document.addEventListener('mouseleave', function () { cur.classList.remove('is-on'); });
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) {
    document.querySelectorAll('[data-magnetic]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / r.width;
        var y = (e.clientY - r.top - r.height / 2) / r.height;
        el.style.transform = 'translate(' + (x * 10).toFixed(2) + 'px,' + (y * 8).toFixed(2) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- 3D tilt ---------- */
  if (fine && !reduce) {
    document.querySelectorAll('[data-tilt]').forEach(function (el) {
      var max = el.classList.contains('id-card') ? 7 : 4.5;
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateX(' + (-py * max).toFixed(2) + 'deg) rotateY(' + (px * max).toFixed(2) + 'deg) translateZ(0)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- hero particle field ---------- */
  var canvas = document.getElementById('field');
  if (canvas && !reduce) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, pts = [];
    var pointer = { x: -999, y: -999 };

    function size() {
      var r = canvas.parentElement.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.max(28, Math.min(70, Math.round(w / 22)));
      pts = [];
      for (var i = 0; i < count; i++) {
        pts.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
          r: Math.random() * 1.4 + 0.5
        });
      }
    }
    size();
    window.addEventListener('resize', size);
    canvas.parentElement.addEventListener('mousemove', function (e) {
      var r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    });
    canvas.parentElement.addEventListener('mouseleave', function () {
      pointer.x = -999; pointer.y = -999;
    });

    (function frame() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < -20) p.x = w + 20; if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20; if (p.y > h + 20) p.y = -20;

        var d = Math.hypot(p.x - pointer.x, p.y - pointer.y);
        var near = d < 170;
        ctx.beginPath();
        ctx.arc(p.x, p.y, near ? p.r * 1.7 : p.r, 0, Math.PI * 2);
        ctx.fillStyle = near ? 'rgba(255,138,76,.75)' : 'rgba(244,241,234,.30)';
        ctx.fill();

        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j];
          var dx2 = p.x - q.x, dy2 = p.y - q.y;
          var dist = Math.hypot(dx2, dy2);
          if (dist < 132) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = 'rgba(244,241,234,' + (0.09 * (1 - dist / 132)).toFixed(3) + ')';
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(frame);
    })();
  }
})();
