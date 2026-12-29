/**
 * Dedicated Single-Screen Dotted Portrait Landing Portal
 * Modes: Flashlight Reveal & Spring Scatter Particle Field
 * Exit Transitions: Ink Reveal | Paper Burn | Glass Shatter | Silk Page
 * Samples image.png ONCE on load (zero per-frame getImageData).
 */
(function () {
  'use strict';

  const TRANSITIONS = ['ink', 'burn', 'shatter', 'silk'];
  let activeMode = 'flashlight';
  let activeTransition = 'burn';
  let portalEl = null;
  let canvas = null;
  let ctx = null;
  let transCanvas = null;
  let transCtx = null;
  let shardLayer = null;
  let silkLayer = null;
  let particles = [];
  let cw = 0;
  let ch = 0;
  let dpr = 1;
  let ptrX = -9999;
  let ptrY = -9999;
  let beamPulse = 0;
  let rafId = null;
  let isOpen = false;
  let isExiting = false;
  let avatarImg = null;
  let avatarReady = false;
  let imgDrawRect = { x: 0, y: 0, size: 320 };

  function reducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function samplePortrait() {
    if (!canvas || !avatarReady || !avatarImg.naturalWidth) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const side = Math.min(vw * (vw < 640 ? 0.72 : 0.42), vh * 0.56, 440);
    const ox = (vw - side) / 2;
    const oy = Math.max(84, (vh - side) / 2 - (vw < 640 ? 18 : 26));
    imgDrawRect = { x: ox, y: oy, size: side };

    const grid = vw < 640 ? 44 : 62;
    const off = document.createElement('canvas');
    off.width = grid;
    off.height = grid;
    const oCtx = off.getContext('2d', { willReadFrequently: true });
    const sw = avatarImg.naturalWidth;
    const sh = avatarImg.naturalHeight;
    const crop = Math.min(sw, sh);
    oCtx.drawImage(
      avatarImg,
      (sw - crop) / 2,
      Math.max(0, (sh - crop) * 0.2),
      crop,
      crop,
      0,
      0,
      grid,
      grid
    );
    const raw = oCtx.getImageData(0, 0, grid, grid).data;

    const step = side / grid;
    particles = [];
    for (let gy = 0; gy < grid; gy++) {
      for (let gx = 0; gx < grid; gx++) {
        const idx = (gy * grid + gx) * 4;
        const r = raw[idx];
        const g = raw[idx + 1];
        const b = raw[idx + 2];
        const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        if (lum < 0.055) continue;

        const nx = (gx + 0.5) / grid - 0.5;
        const ny = (gy + 0.5) / grid - 0.5;
        const distNorm = Math.hypot(nx, ny) * 2;
        if (distNorm > 1.02) continue;

        const homeX = ox + (gx + 0.5) * step;
        const homeY = oy + (gy + 0.5) * step;
        const fade = distNorm > 0.84 ? Math.max(0, (1.02 - distNorm) / 0.18) : 1;

        particles.push({
          hx: homeX,
          hy: homeY,
          x: homeX,
          y: homeY,
          vx: 0,
          vy: 0,
          r,
          g,
          b,
          lum,
          rad: Math.max(1.1, step * (0.22 + lum * 0.29)),
          fade
        });
      }
    }

    if (ptrX < -1000) {
      ptrX = ox + side * 0.52;
      ptrY = oy + side * 0.42;
    }
  }

  function resizeCanvases() {
    if (!canvas || !transCanvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = window.innerWidth;
    ch = window.innerHeight;
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${ch}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    transCanvas.width = Math.floor(cw * dpr);
    transCanvas.height = Math.floor(ch * dpr);
    transCanvas.style.width = `${cw}px`;
    transCanvas.style.height = `${ch}px`;
    transCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (avatarReady) samplePortrait();
  }

  function drawFrame() {
    if (!isOpen || !ctx) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(drawFrame);

    ctx.fillStyle = '#020408';
    ctx.fillRect(0, 0, cw, ch);

    if (beamPulse > 0.01) beamPulse *= 0.92;

    const beamRadius = (cw < 640 ? 155 : 225) + beamPulse * 110;
    const isFlashlight = activeMode === 'flashlight';
    const isScatter = activeMode === 'scatter';
    const rm = reducedMotion();

    // Subtle ambient aura behind portrait
    const centerGrad = ctx.createRadialGradient(
      imgDrawRect.x + imgDrawRect.size / 2,
      imgDrawRect.y + imgDrawRect.size * 0.46,
      imgDrawRect.size * 0.08,
      imgDrawRect.x + imgDrawRect.size / 2,
      imgDrawRect.y + imgDrawRect.size * 0.5,
      imgDrawRect.size * 0.85
    );
    centerGrad.addColorStop(0, isFlashlight ? 'rgba(180, 83, 9, 0.09)' : 'rgba(56, 189, 248, 0.10)');
    centerGrad.addColorStop(1, 'rgba(2, 4, 8, 0)');
    ctx.fillStyle = centerGrad;
    ctx.fillRect(0, 0, cw, ch);

    // Subtle flashlight soft beam glow
    if (isFlashlight) {
      const fGrad = ctx.createRadialGradient(ptrX, ptrY, 8, ptrX, ptrY, beamRadius);
      fGrad.addColorStop(0, 'rgba(255, 247, 237, 0.11)');
      fGrad.addColorStop(0.45, 'rgba(251, 191, 36, 0.045)');
      fGrad.addColorStop(1, 'rgba(2, 4, 8, 0)');
      ctx.fillStyle = fGrad;
      ctx.fillRect(0, 0, cw, ch);
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const dx = p.x - ptrX;
      const dy = p.y - ptrY;
      const dist = Math.hypot(dx, dy);

      if (isScatter && !rm) {
        const repelR = cw < 640 ? 96 : 138;
        if (dist < repelR && dist > 0.1) {
          const force = ((repelR - dist) / repelR) * 8.5;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
        p.vx += (p.hx - p.x) * 0.085;
        p.vy += (p.hy - p.y) * 0.085;
        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;
      } else {
        p.x += (p.hx - p.x) * 0.2;
        p.y += (p.hy - p.y) * 0.2;
        p.vx = 0;
        p.vy = 0;
      }

      let alpha = p.fade;
      let radius = p.rad;
      if (isFlashlight) {
        const inBeam = Math.max(0, 1 - dist / beamRadius);
        const eased = inBeam * inBeam;
        alpha = p.fade * (0.13 + eased * 0.87);
        radius = p.rad * (0.68 + eased * 0.42);
      } else if (isScatter) {
        const disp = Math.min(1, Math.hypot(p.x - p.hx, p.y - p.hy) / 60);
        radius = p.rad * (0.94 + disp * 0.28);
        alpha = p.fade * (0.78 + disp * 0.22);
      }

      ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Minimal placeholder silhouette while image loads
    if (!particles.length) {
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cw / 2, ch / 2 - 20, 68, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function finishExit() {
    if (!portalEl) return;
    portalEl.classList.remove('is-open', 'is-exiting');
    portalEl.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('intro-active');
    if (shardLayer) {
      shardLayer.innerHTML = '';
      shardLayer.style.display = 'none';
    }
    if (silkLayer) {
      silkLayer.classList.remove('sweeping');
      silkLayer.style.display = 'none';
    }
    transCtx.clearRect(0, 0, cw, ch);
    transCanvas.style.display = 'none';
    isOpen = false;
    isExiting = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.dispatchEvent(new CustomEvent('portfolio-intro-complete'));
  }

  function runCanvasMaskExit(kind, originX, originY) {
    const start = performance.now();
    const duration = kind === 'burn' ? 1050 : 900;
    const maxR = Math.hypot(Math.max(originX, cw - originX), Math.max(originY, ch - originY)) * 1.15;
    transCanvas.style.display = 'block';

    // Snapshot subtle backdrop onto transition canvas
    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      const radius = ease * maxR;

      transCtx.clearRect(0, 0, cw, ch);
      transCtx.fillStyle = kind === 'burn' ? '#04060b' : '#020408';
      transCtx.fillRect(0, 0, cw, ch);

      // Punch organic irregular hole
      transCtx.save();
      transCtx.globalCompositeOperation = 'destination-out';
      transCtx.beginPath();
      const lobes = 38;
      for (let i = 0; i <= lobes; i++) {
        const ang = (i / lobes) * Math.PI * 2;
        const jitter = kind === 'burn'
          ? 1 + Math.sin(ang * 7 + p * 3) * 0.065 + Math.cos(ang * 13 - p * 4) * 0.045
          : 1 + Math.sin(ang * 5 + p * 2.5) * 0.09 + Math.cos(ang * 9) * 0.04;
        const rr = radius * jitter;
        const vx = originX + Math.cos(ang) * rr;
        const vy = originY + Math.sin(ang) * rr;
        if (i === 0) transCtx.moveTo(vx, vy);
        else transCtx.lineTo(vx, vy);
      }
      transCtx.closePath();
      transCtx.fill();
      transCtx.restore();

      // Burn ember edge / Ink rim stroke
      if (kind === 'burn') {
        transCtx.save();
        transCtx.strokeStyle = 'rgba(245, 158, 11, 0.9)';
        transCtx.lineWidth = Math.max(2, 16 * (1 - p * 0.5));
        transCtx.shadowColor = '#EA580C';
        transCtx.shadowBlur = 24;
        transCtx.beginPath();
        for (let i = 0; i <= lobes; i++) {
          const ang = (i / lobes) * Math.PI * 2;
          const jitter = 1 + Math.sin(ang * 7 + p * 3) * 0.065 + Math.cos(ang * 13 - p * 4) * 0.045;
          const rr = radius * jitter;
          const vx = originX + Math.cos(ang) * rr;
          const vy = originY + Math.sin(ang) * rr;
          if (i === 0) transCtx.moveTo(vx, vy);
          else transCtx.lineTo(vx, vy);
        }
        transCtx.closePath();
        transCtx.stroke();
        transCtx.restore();
      } else {
        transCtx.save();
        transCtx.strokeStyle = `rgba(56, 189, 248, ${(0.45 * (1 - p)).toFixed(3)})`;
        transCtx.lineWidth = 5;
        transCtx.beginPath();
        for (let i = 0; i <= lobes; i++) {
          const ang = (i / lobes) * Math.PI * 2;
          const jitter = 1 + Math.sin(ang * 5 + p * 2.5) * 0.09 + Math.cos(ang * 9) * 0.04;
          const rr = radius * jitter;
          const vx = originX + Math.cos(ang) * rr;
          const vy = originY + Math.sin(ang) * rr;
          if (i === 0) transCtx.moveTo(vx, vy);
          else transCtx.lineTo(vx, vy);
        }
        transCtx.closePath();
        transCtx.stroke();
        transCtx.restore();
      }

      if (p < 1) requestAnimationFrame(step);
      else finishExit();
    }

    portalEl.classList.add('is-exiting');
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    requestAnimationFrame(step);
  }

  function runGlassShatterExit() {
    if (!shardLayer) return finishExit();
    shardLayer.innerHTML = '';
    shardLayer.style.display = 'block';
    const cols = 6;
    const rows = 4;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x0 = (c / cols) * 100;
        const x1 = ((c + 1) / cols) * 100;
        const y0 = (r / rows) * 100;
        const y1 = ((r + 1) / rows) * 100;

        for (let tri = 0; tri < 2; tri++) {
          const el = document.createElement('div');
          el.className = 'glass-shard';
          el.style.clipPath = tri === 0
            ? `polygon(${x0}% ${y0}%, ${x1}% ${y0}%, ${x0}% ${y1}%)`
            : `polygon(${x1}% ${y0}%, ${x1}% ${y1}%, ${x0}% ${y1}%)`;
          const cx = (c + 0.5) - cols / 2;
          const cy = (r + 0.5) - rows / 2;
          const tx = cx * (65 + Math.random() * 85) + (tri === 0 ? -24 : 24);
          const ty = cy * (55 + Math.random() * 90) + 140;
          const rot = (Math.random() - 0.5) * 120;
          const rx = (Math.random() - 0.5) * 90;
          const ry = (Math.random() - 0.5) * 90;
          el.style.setProperty('--tx', `${tx}px`);
          el.style.setProperty('--ty', `${ty}px`);
          el.style.setProperty('--rot', `${rot}deg`);
          el.style.setProperty('--rx', `${rx}deg`);
          el.style.setProperty('--ry', `${ry}deg`);
          el.style.transitionDelay = `${(Math.abs(cx) + Math.abs(cy)) * 32}ms`;
          shardLayer.appendChild(el);
        }
      }
    }
    portalEl.classList.add('is-exiting');
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        shardLayer.querySelectorAll('.glass-shard').forEach((s) => s.classList.add('shattered'));
      });
    });
    setTimeout(finishExit, 960);
  }

  function runSilkPageExit() {
    if (!silkLayer) return finishExit();
    silkLayer.style.display = 'block';
    silkLayer.classList.remove('sweeping');
    portalEl.classList.add('is-exiting');
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    requestAnimationFrame(() => {
      silkLayer.classList.add('sweeping');
    });
    setTimeout(finishExit, 880);
  }

  function triggerEnter(ev) {
    if (!isOpen || isExiting) return;
    isExiting = true;

    if (reducedMotion()) {
      portalEl.style.transition = 'opacity 220ms ease';
      portalEl.style.opacity = '0';
      setTimeout(() => {
        portalEl.style.opacity = '';
        portalEl.style.transition = '';
        finishExit();
      }, 240);
      return;
    }

    const ox = ev && typeof ev.clientX === 'number' && ev.clientX > 0 ? ev.clientX : cw / 2;
    const oy = ev && typeof ev.clientY === 'number' && ev.clientY > 0 ? ev.clientY : ch / 2;

    if (activeTransition === 'shatter') runGlassShatterExit();
    else if (activeTransition === 'silk') runSilkPageExit();
    else runCanvasMaskExit(activeTransition, ox, oy);
  }

  function openIntro(resetFx = false) {
    if (!portalEl) return;
    if (resetFx) {
      const nextIdx = (TRANSITIONS.indexOf(activeTransition) + 1) % TRANSITIONS.length;
      activeTransition = TRANSITIONS[nextIdx];
      syncButtons();
    }
    isOpen = true;
    isExiting = false;
    portalEl.classList.remove('is-exiting');
    portalEl.classList.add('is-open');
    portalEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('intro-active');
    resizeCanvases();
    if (!rafId) drawFrame();
  }

  function syncButtons() {
    document.querySelectorAll('[data-intro-mode]').forEach((b) => {
      const on = b.getAttribute('data-intro-mode') === activeMode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    document.querySelectorAll('[data-intro-fx]').forEach((b) => {
      const on = b.getAttribute('data-intro-fx') === activeTransition;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  function init() {
    portalEl = document.getElementById('landingPortal');
    canvas = document.getElementById('introPortraitCanvas');
    transCanvas = document.getElementById('introTransitionCanvas');
    shardLayer = document.getElementById('introShardLayer');
    silkLayer = document.getElementById('introSilkLayer');
    if (!portalEl || !canvas || !transCanvas) return;

    ctx = canvas.getContext('2d');
    transCtx = transCanvas.getContext('2d');

    avatarImg = new Image();
    avatarImg.crossOrigin = 'anonymous';
    avatarImg.src = 'image.png';
    avatarImg.onload = () => {
      avatarReady = true;
      samplePortrait();
    };

    portalEl.addEventListener('pointermove', (e) => {
      ptrX = e.clientX;
      ptrY = e.clientY;
    }, { passive: true });

    portalEl.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.closest('button, a')) return;
      ptrX = e.clientX;
      ptrY = e.clientY;
      beamPulse = 1.0;
    });

    document.querySelectorAll('[data-intro-mode]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        activeMode = b.getAttribute('data-intro-mode') || 'flashlight';
        syncButtons();
      });
    });

    document.querySelectorAll('[data-intro-fx]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        activeTransition = b.getAttribute('data-intro-fx') || 'burn';
        syncButtons();
      });
    });

    const enterBtn = document.getElementById('introEnterBtn');
    const skipBtn = document.getElementById('introSkipBtn');
    if (enterBtn) enterBtn.addEventListener('click', (e) => triggerEnter(e));
    if (skipBtn) skipBtn.addEventListener('click', (e) => triggerEnter(e));

    document.querySelectorAll('[data-replay-intro="true"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openIntro(true);
      });
    });

    window.addEventListener('keydown', (e) => {
      if (!isOpen || isExiting) return;
      if (e.key === 'Escape') triggerEnter();
    });

    window.addEventListener('resize', () => {
      if (isOpen) resizeCanvases();
    });

    syncButtons();

    // Respect optional URL bypass (?skipIntro=1) for direct deep links
    const params = new URLSearchParams(window.location.search);
    if (params.get('skipIntro') === '1' || (window.location.hash && window.location.hash !== '#hero')) {
      finishExit();
    } else {
      openIntro(false);
    }

    window.openLandingIntro = openIntro;
    window.skipLandingIntro = triggerEnter;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
