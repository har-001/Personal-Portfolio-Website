/**
 * Atmospheric Layer: Pond Water Ripple Canvas + Sunset-to-Night Scroll Choreography
 * Non-blocking (pointer-events: none), throttled, respects prefers-reduced-motion.
 */
(function () {
  'use strict';

  function reducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function initSunsetScroll() {
    const layer = document.getElementById('sunsetAtmosphereLayer');
    if (!layer) return;

    let ticking = false;
    function update() {
      ticking = false;
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      // Dusk/Sunset warm glow peaks gently near Hero (0–0.28), transitions to Twilight (0.35–0.65), settles in Abyss Night (0.72–1.0)
      const sunsetAlpha = Math.max(0, 1 - p * 2.5);
      const twilightAlpha = Math.max(0, 1 - Math.abs(p - 0.5) * 3.1);
      const nightAlpha = Math.min(1, Math.max(0, (p - 0.4) * 1.9));

      layer.style.setProperty('--scroll-p', p.toFixed(3));
      layer.style.setProperty('--sunset-alpha', sunsetAlpha.toFixed(3));
      layer.style.setProperty('--twilight-alpha', twilightAlpha.toFixed(3));
      layer.style.setProperty('--night-alpha', nightAlpha.toFixed(3));
    }

    update();
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  }

  function initPondRipples() {
    const canvas = document.getElementById('pondRippleCanvas');
    if (!canvas || reducedMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    const ripples = [];
    let lastTrailTime = 0;
    let rafId = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnRipple(x, y, maxR = 110, speed = 1.65) {
      if (document.body.classList.contains('intro-active')) return;
      if (ripples.length >= 14) ripples.shift();
      ripples.push({
        x,
        y,
        r: 6,
        maxR,
        speed,
        alpha: 0.46
      });
      if (!rafId) loop();
    }

    function loop() {
      if (document.hidden || ripples.length === 0) {
        ctx.clearRect(0, 0, w, h);
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(loop);
      ctx.clearRect(0, 0, w, h);

      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const strokeBase = isLight ? '2, 132, 199' : '125, 211, 252';

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += rp.speed;
        const progress = rp.r / rp.maxR;
        const curA = rp.alpha * (1 - progress);
        if (curA <= 0.01 || rp.r >= rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }

        // Primary outer crest
        ctx.strokeStyle = `rgba(${strokeBase}, ${(curA * 0.55).toFixed(3)})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();

        // Secondary trailing concentric ring
        if (rp.r > 18) {
          ctx.strokeStyle = `rgba(${strokeBase}, ${(curA * 0.28).toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r * 0.68, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointerdown', (e) => {
      spawnRipple(e.clientX, e.clientY, 130, 2.25);
    }, { passive: true });
    window.addEventListener('pointermove', (e) => {
      const now = performance.now();
      if (now - lastTrailTime < 145) return;
      lastTrailTime = now;
      spawnRipple(e.clientX, e.clientY, 68, 1.35);
    }, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initSunsetScroll();
      initPondRipples();
    });
  } else {
    initSunsetScroll();
    initPondRipples();
  }
})();
