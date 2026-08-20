/* ============================================================
   CASA FORMA — Application
   Lenis + GSAP/ScrollTrigger, dust, ambient light, cursor.
   Everything moves slowly, like sunlight across a room.
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasGSAP = !!window.gsap;
  var hasST = hasGSAP && !!window.ScrollTrigger;
  var hasLenis = !!window.Lenis;
  if (hasGSAP && hasST) gsap.registerPlugin(ScrollTrigger);

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var html = document.documentElement;

  /* ----------------------------------------------------------
     Footer year
     ---------------------------------------------------------- */
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();


  /* ----------------------------------------------------------
     Cursor — a quiet brass ring that breathes (fine pointers)
     ---------------------------------------------------------- */
  var cursor = null;
  if (finePointer) {
    var curEl = $('#cursor');
    if (curEl) {
      var ring = $('.cursor__ring', curEl);
      var dot = $('.cursor__dot', curEl);
      var label = $('.cursor__label', curEl);
      var mx = window.innerWidth / 2, my = window.innerHeight / 2;
      var rx = mx, ry = my;

      window.addEventListener('pointermove', function (e) {
        mx = e.clientX; my = e.clientY;
        dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      }, { passive: true });
      document.addEventListener('mouseleave', function () { curEl.style.opacity = '0'; });
      document.addEventListener('mouseenter', function () { curEl.style.opacity = '1'; });

      document.addEventListener('pointerover', function (e) {
        var t = e.target.closest && e.target.closest('[data-cursor]');
        if (t) { curEl.classList.add('is-active'); label.textContent = t.getAttribute('data-cursor'); }
      });
      document.addEventListener('pointerout', function (e) {
        var t = e.target.closest && e.target.closest('[data-cursor]');
        var to = e.relatedTarget;
        if (t && !(to && to.closest && to.closest('[data-cursor]'))) {
          curEl.classList.remove('is-active'); label.textContent = '';
        }
      });

      cursor = {
        tick: function () {
          rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
          ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
          label.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
        }
      };
    }
  }


  /* ----------------------------------------------------------
     Ambient light field — glow follows cursor; wash shifts
     colour with scroll (morning → noon → evening → dusk).
     ---------------------------------------------------------- */
  var ambientGlow = $('#ambientGlow');
  var ambientWash = $('.ambient__wash');
  var glowX = 0, glowY = 0;
  var lightStops = [
    { p: 0.00, c: [255, 247, 226] },
    { p: 0.40, c: [255, 238, 214] },
    { p: 0.72, c: [232, 196, 140] },
    { p: 1.00, c: [188, 156, 116] }
  ];
  function lerp(a, b, t) { return a + (b - a) * t; }
  function washColor(p) {
    p = Math.max(0, Math.min(1, p));
    var a = lightStops[0], b = lightStops[lightStops.length - 1];
    for (var i = 0; i < lightStops.length - 1; i++) {
      if (p >= lightStops[i].p && p <= lightStops[i + 1].p) { a = lightStops[i]; b = lightStops[i + 1]; break; }
    }
    var t = (p - a.p) / ((b.p - a.p) || 1);
    return [Math.round(lerp(a.c[0], b.c[0], t)), Math.round(lerp(a.c[1], b.c[1], t)), Math.round(lerp(a.c[2], b.c[2], t))];
  }


  /* ----------------------------------------------------------
     Dust — slow motes drifting through the morning light
     ---------------------------------------------------------- */
  var dust = null;
  (function initDust() {
    if (reduced) return;
    var canvas = $('#dust'); if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var w = 0, h = 0, dpr = 1, particles = [], running = false;
    var COUNT = window.innerWidth < 760 ? 38 : 78;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = canvas.getBoundingClientRect();
      w = canvas.width = Math.max(1, Math.round(r.width * dpr));
      h = canvas.height = Math.max(1, Math.round(r.height * dpr));
      canvas.style.width = r.width + 'px'; canvas.style.height = r.height + 'px';
    }
    function spawn(initial) {
      return {
        x: Math.random() * w,
        y: initial ? Math.random() * h : h + Math.random() * 40,
        r: (Math.random() * 1.5 + 0.4) * dpr,
        vy: (Math.random() * 0.22 + 0.05) * dpr,
        vx: (Math.random() - 0.5) * 0.10 * dpr,
        a: Math.random() * 0.5 + 0.22,
        ph: Math.random() * Math.PI * 2,
        sp: Math.random() * 0.012 + 0.004
      };
    }
    function reset() { particles = []; for (var i = 0; i < COUNT; i++) particles.push(spawn(true)); }

    dust = {
      step: function () {
        if (!running) return;
        ctx.clearRect(0, 0, w, h);
        for (var i = 0; i < particles.length; i++) {
          var p = particles[i];
          p.ph += p.sp; p.y -= p.vy; p.x += p.vx + Math.sin(p.ph) * 0.16 * dpr;
          if (p.y < -12) { particles[i] = spawn(false); continue; }
          var flick = 0.55 + Math.sin(p.ph * 1.6) * 0.45;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,247,228,' + (p.a * flick).toFixed(3) + ')';
          ctx.fill();
        }
      }
    };

    resize(); reset();
    window.addEventListener('resize', function () { resize(); reset(); }, { passive: true });

    var hero = $('#hero');
    if ('IntersectionObserver' in window && hero) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { running = e.isIntersecting; });
      }, { threshold: 0 }).observe(hero);
    } else { running = true; }
  })();


  /* ----------------------------------------------------------
     Master animation loop — cursor, glow, dust
     ---------------------------------------------------------- */
  if (!reduced) {
    var depthEls = $$('[data-depth]');
    function masterLoop() {
      if (cursor) cursor.tick();
      if (finePointer && ambientGlow) {
        var tgx = mx2 - window.innerWidth / 2;
        var tgy = my2 - window.innerHeight / 2;
        glowX += (tgx - glowX) * 0.05;
        glowY += (tgy - glowY) * 0.05;
        ambientGlow.style.setProperty('--tx', glowX.toFixed(1) + 'px');
        ambientGlow.style.setProperty('--ty', glowY.toFixed(1) + 'px');
        for (var i = 0; i < depthEls.length; i++) {
          var el = depthEls[i];
          var d = parseFloat(el.getAttribute('data-depth')) || 0.05;
          var tx = (mx2 - window.innerWidth / 2) * d * -0.6;
          var ty = (my2 - window.innerHeight / 2) * d * -0.6;
          el.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0)';
        }
      }
      if (dust) dust.step();
      requestAnimationFrame(masterLoop);
    }
    // pointer mirror for the loop (cursor block keeps its own mx/my)
    var mx2 = window.innerWidth / 2, my2 = window.innerHeight / 2;
    window.addEventListener('pointermove', function (e) { mx2 = e.clientX; my2 = e.clientY; }, { passive: true });
    requestAnimationFrame(masterLoop);
  }


  /* ----------------------------------------------------------
     Smooth scroll — Lenis (skipped on reduced motion)
     ---------------------------------------------------------- */
  var lenis = null;
  if (hasLenis && !reduced) {
    lenis = new Lenis({
      duration: 1.35,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4
    });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    if (hasST) lenis.on('scroll', ScrollTrigger.update);
  }


  /* ----------------------------------------------------------
     Scroll-driven: progress bar, ambient wash, nav state
     ---------------------------------------------------------- */
  var nav = $('#nav');
  var progressBar = $('#progressBar');
  function onScroll() {
    var s = window.pageYOffset || document.documentElement.scrollTop;
    var max = (document.documentElement.scrollHeight - window.innerHeight);
    var p = max > 0 ? s / max : 0;
    if (progressBar) progressBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (nav) nav.classList.toggle('is-scrolled', s > 40);
    if (ambientWash && !reduced) {
      var c = washColor(p);
      ambientWash.style.background = 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
      ambientWash.style.opacity = (0.30 - p * 0.10).toFixed(3);
    }
  }
  if (lenis) lenis.on('scroll', onScroll);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();


  /* ----------------------------------------------------------
     Navigation menu (mobile)
     ---------------------------------------------------------- */
  var navToggle = $('#navToggle');
  var menu = $('#menu');
  function openMenu() {
    if (!menu) return;
    menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false');
    navToggle && navToggle.setAttribute('aria-expanded', 'true');
    if (lenis) lenis.stop();
  }
  function closeMenu() {
    if (!menu || !menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true');
    navToggle && navToggle.setAttribute('aria-expanded', 'false');
    if (lenis) lenis.start();
  }
  if (navToggle) navToggle.addEventListener('click', function () {
    menu.classList.contains('is-open') ? closeMenu() : openMenu();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });


  /* ----------------------------------------------------------
     Smooth anchor links
     ---------------------------------------------------------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      if (lenis) lenis.scrollTo(target, { offset: -8, duration: 1.6 });
      else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    });
  });


  /* ----------------------------------------------------------
     Materials — touch tap reveals annotations
     ---------------------------------------------------------- */
  $$('.swatch').forEach(function (sw) {
    sw.setAttribute('tabindex', '0');
    sw.setAttribute('role', 'button');
    sw.addEventListener('click', function () { sw.classList.toggle('is-active'); });
    sw.addEventListener('blur', function () { sw.classList.remove('is-active'); });
  });


  /* ----------------------------------------------------------
     Contact form — a graceful, client-side reply
     ---------------------------------------------------------- */
  var form = $('#contactForm');
  var confirm = $('#contactConfirm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('[name="name"]');
      var email = form.querySelector('[name="email"]');
      if (!name.value.trim() || !email.value.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) {
        if (confirm) confirm.textContent = 'A name and a valid email are enough to begin.';
        return;
      }
      if (confirm) {
        confirm.textContent = 'Thank you, ' + name.value.trim().split(' ')[0] + '. We will write to you within a few days.';
        if (hasGSAP) { window.gsap.fromTo(confirm, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' }); } else { confirm.style.opacity = '1'; }
      }
      form.reset();
    });
  }


  /* ----------------------------------------------------------
     GSAP reveals, parallax & the hero entrance
     ---------------------------------------------------------- */
  function splitWords(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (tn) {
      var parts = tn.nodeValue.split(/(\s+)/);
      var frag = document.createDocumentFragment();
      parts.forEach(function (w) {
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); }
        else if (w.length) {
          var word = document.createElement('span'); word.className = 'word';
          var inner = document.createElement('span'); inner.textContent = w;
          word.appendChild(inner); frag.appendChild(word);
        }
      });
      tn.parentNode.replaceChild(frag, tn);
    });
  }

  function setupGSAP() {
    // hero — held hidden until the curtain lifts
    gsap.set('.hero [data-reveal]', { autoAlpha: 0, y: 18 });
    gsap.set('.scrollcue', { autoAlpha: 0, y: 18 });
    gsap.set('.hero__image', { yPercent: 6 });

    // gentle reveals for everything except the hero
    $$('[data-reveal]').filter(function (el) { return !el.closest('.hero'); }).forEach(function (el) {
      gsap.fromTo(el, { autoAlpha: 0, y: 24 }, {
        autoAlpha: 1, y: 0, duration: 1.4, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });

    // statement titles — word by word, rising
    $$('[data-split]').forEach(function (h) {
      splitWords(h);
      var spans = $$('.word > span', h);
      gsap.set(spans, { yPercent: 115 });
      gsap.to(spans, {
        yPercent: 0, duration: 1.3, ease: 'power4.out', stagger: 0.08,
        scrollTrigger: { trigger: h, start: 'top 78%', once: true }
      });
    });

    // rooms — a page-turn wipe + slow parallax of the photograph
    $$('.room').forEach(function (room) {
      var media = $('.room__media', room);
      var img = $('img', media);
      if (media) {
        gsap.fromTo(media, { autoAlpha: 0, clipPath: 'inset(0% 0% 100% 0%)' }, {
          autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'power3.out',
          scrollTrigger: { trigger: room, start: 'top 80%' }
        });
      }
      if (img) {
        gsap.fromTo(img, { yPercent: -5, scale: 1.2 }, {
          yPercent: 5, scale: 1.2, ease: 'none',
          scrollTrigger: { trigger: room, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      }
      var cap = $('.room__caption', room);
      if (cap) {
        gsap.fromTo(cap, { autoAlpha: 0, y: 26 }, {
          autoAlpha: 1, y: 0, duration: 1.4, ease: 'power3.out',
          scrollTrigger: { trigger: room, start: 'top 62%' }
        });
      }
    });

    // materials — stagger in
    gsap.from('.swatch', {
      autoAlpha: 0, y: 40, duration: 1.2, ease: 'power3.out', stagger: 0.09,
      scrollTrigger: { trigger: '.materials__grid', start: 'top 80%' }
    });

    // gallery — a quiet staggered breath (keeps CSS transform intact)
    gsap.from('.gframe', {
      autoAlpha: 0, duration: 1.4, ease: 'power2.out', stagger: 0.12,
      scrollTrigger: { trigger: '.gallery__field', start: 'top 78%' }
    });

    // case-study light study — bars rise like hours of daylight
    gsap.fromTo('.lightstudy__bar i', { scaleY: 0 }, {
      scaleY: 1, duration: 1.1, ease: 'power3.out', stagger: 0.12,
      scrollTrigger: { trigger: '.project__light', start: 'top 82%' }
    });

    // keep measurements honest as fonts/images settle
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }
  }


  /* ----------------------------------------------------------
     Hero entrance — plays when the preloader lifts
     ---------------------------------------------------------- */
  function playHero() {
    if (!hasGSAP || reduced) return;
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.to('.hero__image', { yPercent: 0, duration: 2.4, ease: 'power2.out' }, 0)
      .to('.hero__eyebrow', { autoAlpha: 1, y: 0, duration: 1.2 }, 0.25)
      .to('.hero__top-meta', { autoAlpha: 1, y: 0, duration: 1.2 }, 0.4)
      .to('.hero__tagline-1', { autoAlpha: 1, y: 0, duration: 1.2 }, 0.55)
      .to('.hero__tagline-2', { autoAlpha: 1, y: 0, duration: 1.4 }, 0.7)
      .to('.scrollcue', { autoAlpha: 1, y: 0, duration: 1.2 }, 0.95);
  }


  /* ----------------------------------------------------------
     Preloader lift
     ---------------------------------------------------------- */
  var pre = $('#preloader');
  var lifted = false;
  function lift() {
    if (lifted) return; lifted = true;
    if (pre) pre.classList.add('is-done');
    html.classList.remove('pre-anim');
    window.__cfReady = true;
    if (hasST) { ScrollTrigger.refresh(); }
    playHero();
  }

  if (hasGSAP && hasST && !reduced) setupGSAP();

  // lift on load (with a beat), with a hard fallback
  var minBeat = reduced ? 0 : 900;
  function tryLift() { setTimeout(lift, minBeat); }
  if (document.readyState === 'complete') tryLift();
  else window.addEventListener('load', tryLift);
  setTimeout(lift, 3600);

  // refresh after the browser settles
  window.addEventListener('load', function () {
    setTimeout(function () { if (hasST) ScrollTrigger.refresh(); }, 300);
  });

})();
