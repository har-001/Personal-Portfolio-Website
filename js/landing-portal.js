/**
 * Cinematic Single-Screen Landing Portal (V7)
 * - Opening Sequence: Giant letter-by-letter wordmark combines smoothly, then dotted portrait assembles on top.
 * - Photo Modes: Pitch-Black Flashlight | Spring Scatter Particles | Living Ink Reveal (on photo)
 * - Right-Edge Hover Effects Rail: Clicking Paper Burn / Glass Shatter / Silk Page / Ink Curtain invokes that slow, weighty transition immediately.
 * - Samples image.png ONCE on load (zero per-frame getImageData).
 */
(function () {
  'use strict';

  let activeMode = 'flashlight';
  let activeTransition = 'burn';
  let portalEl = null;
  let bgCanvas = null;
  let bgCtx = null;
  let canvas = null;
  let ctx = null;
  let inkLayerCanvas = null;
  let inkLayerCtx = null;
  let transCanvas = null;
  let transCtx = null;
  let shardLayer = null;
  let silkLayer = null;
  let railEl = null;
  let railGrip = null;

  let particles = [];
  let ambientDust = [];
  let burnEmbers = [];
  let inkDrops = [];
  let cw = 0;
  let ch = 0;
  let dpr = 1;
  let ptrX = -9999;
  let ptrY = -9999;
  let hasPointerMoved = false;
  let beamPulse = 0;
  let openStartTime = 0;
  let rafId = null;
  let isOpen = false;
  let isExiting = false;
  let avatarImg = null;
  let avatarReady = false;
  let imgDrawRect = { x: 0, y: 0, size: 360 };
  let lastInkTrail = 0;

  function reducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function initAmbientDust() {
    ambientDust = [];
    const count = cw < 640 ? 44 : 88;
    for (let i = 0; i < count; i++) {
      ambientDust.push({
        x: Math.random() * cw,
        y: Math.random() * ch,
        vx: (Math.random() - 0.5) * 0.24,
        vy: -0.08 - Math.random() * 0.22,
        r: 0.7 + Math.random() * 1.9,
        alpha: 0.16 + Math.random() * 0.44,
        warm: i % 4 === 0
      });
    }
  }

  function samplePortrait() {
    if (!canvas || !avatarReady || !avatarImg.naturalWidth) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const side = Math.min(vw * (vw < 640 ? 0.68 : 0.38), vh * 0.58, 450);
    const ox = (vw - side) / 2;
    const oy = (vh - side) / 2;
    imgDrawRect = { x: ox, y: oy, size: side };

    const grid = vw < 640 ? 46 : 64;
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
        if (lum < 0.05) continue;

        const nx = (gx + 0.5) / grid - 0.5;
        const ny = (gy + 0.5) / grid - 0.5;
        const distNorm = Math.hypot(nx, ny) * 2;
        if (distNorm > 1.01) continue;

        const homeX = ox + (gx + 0.5) * step;
        const homeY = oy + (gy + 0.5) * step;
        const fade = distNorm > 0.85 ? Math.max(0, (1.01 - distNorm) / 0.16) : 1;

        // Dispersed starting coordinates so portrait gracefully assembles after letters combine
        const ang = Math.atan2(ny, nx) + (Math.random() - 0.5) * 0.9;
        const spread = side * (0.65 + Math.random() * 0.95);
        const startX = ox + side / 2 + Math.cos(ang) * spread;
        const startY = oy + side / 2 + Math.sin(ang) * spread;

        particles.push({
          hx: homeX,
          hy: homeY,
          x: reducedMotion() ? homeX : startX,
          y: reducedMotion() ? homeY : startY,
          vx: 0,
          vy: 0,
          r,
          g,
          b,
          lum,
          rad: Math.max(1.15, step * (0.24 + lum * 0.28)),
          fade,
          delay: 0.65 + (Math.hypot(nx, ny) * 0.85) + Math.random() * 0.25
        });
      }
    }
  }

  function resizeCanvases() {
    if (!canvas || !bgCanvas || !transCanvas || !inkLayerCanvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = window.innerWidth;
    ch = window.innerHeight;

    [bgCanvas, canvas, inkLayerCanvas, transCanvas].forEach((el) => {
      el.width = Math.floor(cw * dpr);
      el.height = Math.floor(ch * dpr);
      el.style.width = `${cw}px`;
      el.style.height = `${ch}px`;
    });
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    inkLayerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    transCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    initAmbientDust();
    if (avatarReady) samplePortrait();
  }

  function drawAmbientDust() {
    bgCtx.clearRect(0, 0, cw, ch);
    for (let i = 0; i < ambientDust.length; i++) {
      const d = ambientDust[i];
      d.x += d.vx;
      d.y += d.vy;
      if (d.y < -10) { d.y = ch + 10; d.x = Math.random() * cw; }
      if (d.x < -10) d.x = cw + 10;
      if (d.x > cw + 10) d.x = -10;

      bgCtx.fillStyle = d.warm
        ? `rgba(251, 191, 36, ${(d.alpha * 0.65).toFixed(3)})`
        : `rgba(148, 197, 255, ${(d.alpha * 0.55).toFixed(3)})`;
      bgCtx.beginPath();
      bgCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      bgCtx.fill();
    }
  }

  function drawInkPhotoMode(now) {
    ctx.clearRect(0, 0, cw, ch);
    inkLayerCtx.clearRect(0, 0, cw, ch);

    if (!avatarReady) return;
    const { x, y, size } = imgDrawRect;

    // 1. Draw crisp full-color portrait circularly clipped
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size * 0.49, 0, Math.PI * 2);
    ctx.clip();
    const sw = avatarImg.naturalWidth;
    const sh = avatarImg.naturalHeight;
    const crop = Math.min(sw, sh);
    ctx.drawImage(
      avatarImg,
      (sw - crop) / 2,
      Math.max(0, (sh - crop) * 0.2),
      crop,
      crop,
      x,
      y,
      size,
      size
    );
    ctx.restore();

    // 2. Paint liquid velvet ink mask over portrait circle & punch living ink strokes where cursor passed
    inkLayerCtx.save();
    inkLayerCtx.beginPath();
    inkLayerCtx.arc(x + size / 2, y + size / 2, size * 0.495, 0, Math.PI * 2);
    inkLayerCtx.fillStyle = 'rgba(2, 4, 9, 0.96)';
    inkLayerCtx.fill();

    inkLayerCtx.globalCompositeOperation = 'destination-out';
    for (let i = inkDrops.length - 1; i >= 0; i--) {
      const dr = inkDrops[i];
      const age = (now - dr.born) / 5200;
      if (age >= 1) {
        inkDrops.splice(i, 1);
        continue;
      }
      const grow = Math.min(1, age * 4.5);
      const shrink = age > 0.65 ? Math.max(0, 1 - (age - 0.65) / 0.35) : 1;
      const rad = dr.maxR * grow * shrink;
      inkLayerCtx.beginPath();
      const lobes = 16;
      for (let k = 0; k <= lobes; k++) {
        const ang = (k / lobes) * Math.PI * 2;
        const wob = 1 + Math.sin(ang * 4 + dr.seed) * 0.16 + Math.cos(ang * 7 - dr.seed * 1.4) * 0.08;
        const vx = dr.x + Math.cos(ang) * rad * wob;
        const vy = dr.y + Math.sin(ang) * rad * wob;
        if (k === 0) inkLayerCtx.moveTo(vx, vy);
        else inkLayerCtx.lineTo(vx, vy);
      }
      inkLayerCtx.closePath();
      inkLayerCtx.fill();
    }
    inkLayerCtx.restore();

    // Subtle ink-ring rim around portrait edge
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size * 0.49, 0, Math.PI * 2);
    ctx.stroke();

    // Composite ink veil over crisp photo
    ctx.drawImage(inkLayerCanvas, 0, 0, cw, ch);
  }

  function drawFrame(now) {
    if (!isOpen || !ctx) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(drawFrame);

    drawAmbientDust();

    if (activeMode === 'ink') {
      drawInkPhotoMode(now);
      return;
    }

    ctx.clearRect(0, 0, cw, ch);
    inkLayerCtx.clearRect(0, 0, cw, ch);

    if (beamPulse > 0.01) beamPulse *= 0.93;
    const elapsedSec = (now - openStartTime) / 1000;
    const rm = reducedMotion();
    const isFlashlight = activeMode === 'flashlight';
    const isScatter = activeMode === 'scatter';
    const beamRadius = (cw < 640 ? 132 : 178) + beamPulse * 95;

    // Subtle flashlight glow ONLY when user moves cursor (pitch black otherwise!)
    if (isFlashlight && hasPointerMoved) {
      const fGrad = ctx.createRadialGradient(ptrX, ptrY, 6, ptrX, ptrY, beamRadius);
      fGrad.addColorStop(0, 'rgba(255, 247, 237, 0.13)');
      fGrad.addColorStop(0.45, 'rgba(251, 191, 36, 0.045)');
      fGrad.addColorStop(1, 'rgba(2, 4, 8, 0)');
      ctx.fillStyle = fGrad;
      ctx.fillRect(0, 0, cw, ch);
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Smooth assembly phase: particles glide gently from dispersed ring into portrait right on top of name
      if (!rm && elapsedSec < 2.9) {
        const t = Math.max(0, Math.min(1, (elapsedSec - p.delay) / 1.15));
        const ease = 1 - Math.pow(1 - t, 3.2);
        if (t > 0) {
          p.x += (p.hx - p.x) * (0.045 + ease * 0.16);
          p.y += (p.hy - p.y) * (0.045 + ease * 0.16);
        }
      } else if (isScatter && !rm) {
        const dx = p.x - ptrX;
        const dy = p.y - ptrY;
        const dist = Math.hypot(dx, dy);
        const repelR = cw < 640 ? 96 : 140;
        if (dist < repelR && dist > 0.1) {
          const force = ((repelR - dist) / repelR) * 8.2;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
        p.vx += (p.hx - p.x) * 0.075;
        p.vy += (p.hy - p.y) * 0.075;
        p.vx *= 0.83;
        p.vy *= 0.83;
        p.x += p.vx;
        p.y += p.vy;
      } else {
        p.x += (p.hx - p.x) * 0.16;
        p.y += (p.hy - p.y) * 0.16;
      }

      const assembleFade = rm ? 1 : Math.max(0, Math.min(1, (elapsedSec - p.delay) / 0.9));
      let alpha = p.fade * assembleFade;
      let radius = p.rad;

      if (isFlashlight) {
        if (!hasPointerMoved) {
          // Completely hidden until user shines the flashlight!
          alpha = 0;
        } else {
          const dist = Math.hypot(p.x - ptrX, p.y - ptrY);
          const inBeam = Math.max(0, 1 - dist / beamRadius);
          const eased = inBeam * inBeam * inBeam;
          alpha = p.fade * assembleFade * (0.004 + eased * 0.996);
          radius = p.rad * (0.72 + eased * 0.42);
        }
      } else if (isScatter) {
        const disp = Math.min(1, Math.hypot(p.x - p.hx, p.y - p.hy) / 60);
        radius = p.rad * (0.94 + disp * 0.28);
        alpha = p.fade * assembleFade * (0.86 + disp * 0.14);
      }

      if (alpha < 0.015) continue;

      ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function finishExit() {
    if (!portalEl) return;
    portalEl.classList.remove('is-open', 'is-exiting', 'wordmark-ready');
    portalEl.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('intro-active');
    if (railEl) railEl.classList.remove('open');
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
    burnEmbers = [];
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.dispatchEvent(new CustomEvent('portfolio-intro-complete'));
  }

  function runCanvasMaskExit(kind, originX, originY) {
    const start = performance.now();
    const duration = kind === 'burn' ? 2200 : 1850;
    const maxR = Math.hypot(Math.max(originX, cw - originX), Math.max(originY, ch - originY)) * 1.18;
    transCanvas.style.display = 'block';
    burnEmbers = [];

    function traceOrganicCircle(radius, p) {
      const lobes = 128;
      transCtx.beginPath();
      for (let i = 0; i <= lobes; i++) {
        const ang = (i / lobes) * Math.PI * 2;
        const jitter = kind === 'burn'
          ? 1 + Math.sin(ang * 5 + p * 2.8) * 0.055 + Math.cos(ang * 9 - p * 3.4) * 0.032 + Math.sin(ang * 15 + p * 5) * 0.015
          : 1 + Math.sin(ang * 4 + p * 2.2) * 0.075 + Math.cos(ang * 8 - p * 1.8) * 0.032 + Math.sin(ang * 13) * 0.012;
        const rr = radius * jitter;
        const vx = originX + Math.cos(ang) * rr;
        const vy = originY + Math.sin(ang) * rr;
        if (i === 0) transCtx.moveTo(vx, vy);
        else transCtx.lineTo(vx, vy);
      }
      transCtx.closePath();
    }

    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      const ease = p < 0.5 ? 2.4 * p * p : 1 - Math.pow(-2 * p + 2, 2.4) / 2;
      const radius = ease * maxR;

      transCtx.clearRect(0, 0, cw, ch);
      transCtx.fillStyle = kind === 'burn' ? '#040509' : '#020408';
      transCtx.fillRect(0, 0, cw, ch);

      transCtx.save();
      transCtx.globalCompositeOperation = 'destination-out';
      traceOrganicCircle(radius, p);
      transCtx.fill();
      transCtx.restore();

      if (kind === 'burn') {
        // Soot edge ring
        transCtx.save();
        transCtx.strokeStyle = `rgba(18, 10, 6, ${(0.9 * (1 - p * 0.4)).toFixed(3)})`;
        transCtx.lineWidth = Math.max(8, 38 * (1 - p * 0.45));
        traceOrganicCircle(radius + 6, p);
        transCtx.stroke();

        // Blazing amber/orange ember line
        transCtx.strokeStyle = `rgba(245, 158, 11, ${(0.96 * (1 - p * 0.2)).toFixed(3)})`;
        transCtx.lineWidth = Math.max(3, 18 * (1 - p * 0.5));
        transCtx.shadowColor = '#EA580C';
        transCtx.shadowBlur = 28;
        traceOrganicCircle(radius, p);
        transCtx.stroke();
        transCtx.restore();

        // Spawn drifting glowing ember sparks along burn perimeter
        if (p < 0.85) {
          for (let e = 0; e < 3; e++) {
            const ang = Math.random() * Math.PI * 2;
            burnEmbers.push({
              x: originX + Math.cos(ang) * radius,
              y: originY + Math.sin(ang) * radius,
              vx: (Math.random() - 0.5) * 1.4,
              vy: -0.9 - Math.random() * 1.8,
              life: 1
            });
          }
        }
        for (let i = burnEmbers.length - 1; i >= 0; i--) {
          const em = burnEmbers[i];
          em.x += em.vx;
          em.y += em.vy;
          em.life -= 0.025;
          if (em.life <= 0) { burnEmbers.splice(i, 1); continue; }
          transCtx.fillStyle = `rgba(253, 186, 116, ${em.life.toFixed(3)})`;
          transCtx.beginPath();
          transCtx.arc(em.x, em.y, 1.8 * em.life + 0.8, 0, Math.PI * 2);
          transCtx.fill();
        }
      } else {
        transCtx.save();
        transCtx.strokeStyle = `rgba(56, 189, 248, ${(0.52 * (1 - p)).toFixed(3)})`;
        transCtx.lineWidth = 10 * (1 - p * 0.5);
        transCtx.shadowColor = '#0284C7';
        transCtx.shadowBlur = 18;
        traceOrganicCircle(radius, p);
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
          const tx = cx * (55 + Math.random() * 85) + (tri === 0 ? -22 : 22);
          const ty = cy * (45 + Math.random() * 90) + 185;
          const rot = (Math.random() - 0.5) * 110;
          const rx = (Math.random() - 0.5) * 85;
          const ry = (Math.random() - 0.5) * 85;
          el.style.setProperty('--tx', `${tx}px`);
          el.style.setProperty('--ty', `${ty}px`);
          el.style.setProperty('--rot', `${rot}deg`);
          el.style.setProperty('--rx', `${rx}deg`);
          el.style.setProperty('--ry', `${ry}deg`);
          el.style.transitionDelay = `${280 + (Math.abs(cx) + Math.abs(cy)) * 75}ms`;
          shardLayer.appendChild(el);
        }
      }
    }
    portalEl.classList.add('is-exiting');
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    // Pause briefly on fractured hairline state before heavy shards drift apart
    setTimeout(() => {
      shardLayer.querySelectorAll('.glass-shard').forEach((s) => s.classList.add('shattered'));
    }, 320);
    setTimeout(finishExit, 2050);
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
      requestAnimationFrame(() => {
        silkLayer.classList.add('sweeping');
      });
    });
    setTimeout(finishExit, 1800);
  }

  function triggerEnter(ev, forcedFx) {
    if (!isOpen || isExiting) return;
    isExiting = true;
    const fxKind = forcedFx || activeTransition;
    activeTransition = fxKind;
    syncButtons();

    if (reducedMotion()) {
      portalEl.style.transition = 'opacity 260ms ease';
      portalEl.style.opacity = '0';
      setTimeout(() => {
        portalEl.style.opacity = '';
        portalEl.style.transition = '';
        finishExit();
      }, 280);
      return;
    }

    const ox = ev && typeof ev.clientX === 'number' && ev.clientX > 0 ? ev.clientX : cw / 2;
    const oy = ev && typeof ev.clientY === 'number' && ev.clientY > 0 ? ev.clientY : ch / 2;

    if (fxKind === 'shatter') runGlassShatterExit();
    else if (fxKind === 'silk') runSilkPageExit();
    else runCanvasMaskExit(fxKind, ox, oy);
  }

  function buildWordmarkSpans() {
    const line1 = document.getElementById('introWordLine1');
    const line2 = document.getElementById('introWordLine2');
    if (!line1 || !line2) return;

    const makeLetters = (el, text, seedOffset) => {
      el.innerHTML = text.split('').map((ch, idx) => {
        const rx = ((idx - (text.length - 1) / 2) * 34 + ((idx + seedOffset) % 2 === 0 ? -40 : 40)).toFixed(0);
        const ry = (((idx + seedOffset) % 2 === 0 ? -68 : 68) + ((idx % 3) - 1) * 26).toFixed(0);
        const rot = (((idx + seedOffset) % 2 === 0 ? -16 : 16)).toFixed(0);
        return `<span class="word-char" style="--sx:${rx}px;--sy:${ry}px;--srot:${rot}deg;transition-delay:${idx * 55}ms">${ch}</span>`;
      }).join('');
    };

    makeLetters(line1, 'HARSHIT', 0);
    makeLetters(line2, 'MISHRA', 1);
  }

  function openIntro() {
    if (!portalEl) return;
    isOpen = true;
    isExiting = false;
    hasPointerMoved = false;
    inkDrops = [];
    openStartTime = performance.now();
    portalEl.classList.remove('is-exiting', 'wordmark-ready');
    portalEl.classList.add('is-open');
    portalEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('intro-active');
    buildWordmarkSpans();
    resizeCanvases();

    // Trigger smooth letter-combine animation right after frame 1
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        portalEl.classList.add('wordmark-ready');
      });
    });

    if (!rafId) rafId = requestAnimationFrame(drawFrame);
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
    bgCanvas = document.getElementById('introAmbientCanvas');
    canvas = document.getElementById('introPortraitCanvas');
    inkLayerCanvas = document.getElementById('introInkMaskCanvas');
    transCanvas = document.getElementById('introTransitionCanvas');
    shardLayer = document.getElementById('introShardLayer');
    silkLayer = document.getElementById('introSilkLayer');
    railEl = document.getElementById('introEffectsRail');
    railGrip = document.getElementById('introRailGrip');
    if (!portalEl || !bgCanvas || !canvas || !inkLayerCanvas || !transCanvas) return;

    bgCtx = bgCanvas.getContext('2d');
    ctx = canvas.getContext('2d');
    inkLayerCtx = inkLayerCanvas.getContext('2d');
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
      hasPointerMoved = true;

      if (activeMode === 'ink') {
        const now = performance.now();
        if (now - lastInkTrail > 38) {
          lastInkTrail = now;
          if (inkDrops.length > 36) inkDrops.shift();
          inkDrops.push({
            x: e.clientX,
            y: e.clientY,
            maxR: cw < 640 ? 64 : 92,
            born: now,
            seed: Math.random() * 10
          });
        }
      }
    }, { passive: true });

    portalEl.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.closest('#introEffectsRail, button, a')) return;
      ptrX = e.clientX;
      ptrY = e.clientY;
      hasPointerMoved = true;
      beamPulse = 1.0;

      if (activeMode === 'ink') {
        inkDrops.push({ x: e.clientX, y: e.clientY, maxR: 130, born: performance.now(), seed: Math.random() * 10 });
      }
    });

    // Double-click open space enters cleanly with current selected effect
    portalEl.addEventListener('dblclick', (e) => {
      if (e.target && e.target.closest('#introEffectsRail, button, a')) return;
      triggerEnter(e);
    });

    // Right-Edge Hover Effects Rail
    if (railEl && railGrip) {
      let closeTimer = null;
      railEl.addEventListener('pointerenter', () => {
        if (closeTimer) clearTimeout(closeTimer);
        railEl.classList.add('open');
        railGrip.setAttribute('aria-expanded', 'true');
      });
      railEl.addEventListener('pointerleave', () => {
        closeTimer = setTimeout(() => {
          railEl.classList.remove('open');
          railGrip.setAttribute('aria-expanded', 'false');
        }, 180);
      });
      railGrip.addEventListener('click', (e) => {
        e.stopPropagation();
        const next = !railEl.classList.contains('open');
        railEl.classList.toggle('open', next);
        railGrip.setAttribute('aria-expanded', String(next));
      });
    }

    document.querySelectorAll('[data-intro-mode]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        activeMode = b.getAttribute('data-intro-mode') || 'flashlight';
        if (activeMode === 'flashlight') hasPointerMoved = false;
        syncButtons();
      });
    });

    // Clicking ANY transition effect button invokes/envelops the transition immediately!
    document.querySelectorAll('[data-intro-fx]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const fxName = b.getAttribute('data-intro-fx') || 'burn';
        triggerEnter({ clientX: cw / 2, clientY: ch / 2 }, fxName);
      });
    });

    document.querySelectorAll('[data-replay-intro="true"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openIntro();
      });
    });

    window.addEventListener('keydown', (e) => {
      if (!isOpen || isExiting) return;
      if (e.key === 'Escape' || e.key === 'Enter') triggerEnter();
    });

    window.addEventListener('resize', () => {
      if (isOpen) resizeCanvases();
    });

    syncButtons();

    const params = new URLSearchParams(window.location.search);
    if (params.get('skipIntro') === '1' || (window.location.hash && window.location.hash !== '#hero')) {
      finishExit();
    } else {
      openIntro();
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
