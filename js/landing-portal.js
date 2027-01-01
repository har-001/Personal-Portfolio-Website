/**
 * Cinematic Single-Screen Landing Portal (V8 — Reel-Inspired Edition)
 * References synthesized cleanly:
 *  - @giftiee.in (DhR29Uaooub): micro-word mosaic portrait texture, slow pull-out & warm cursor touch glow + keyword pill
 *  - @nordicdesigns.co (DhON7VaIjjC): monumental slanted backdrop wordmark + dual cool/warm studio rim aura
 *  - @sl.devspace (DfSNfcsIAlG): Z-depth 3D dot-sculpture bust turning to follow cursor + click-to-dissolve real photo
 *
 * Modes (Right-Edge Hover Rail):
 *  - 3D Face (default): live cursor-following 3D dot bust; click face to morph seamlessly into crisp real photo
 *  - Flashlight: pitch-black before moving & outside cone; VERY bright wide halogen beam inside revealing vivid 3D face
 *  - Scatter: spring-physics particle repel + rebound on 3D tilting bust
 *  - Ink Photo: liquid velvet ink veil punched open with organic ink strokes over crisp 3D-tilting photo
 *
 * Slow, Physical Reveal Transitions:
 *  - Paper Burn (3400ms) | Glass Shatter (3200ms) | Silk Page (2800ms) | Ink Curtain (2900ms)
 */
(function () {
  'use strict';

  const WORDS = [
    'HARSHIT', 'MISHRA', 'DATA ANALYTICS', 'PYTHON', 'MACHINE LEARNING',
    'SQL', 'POWER BI', 'DEEP LEARNING', 'NLP', 'COMPUTER VISION',
    'NEURAL NETWORKS', 'FULL-STACK', 'N8N AUTOMATION', 'FASTAPI',
    'SCIKIT-LEARN', 'TENSORFLOW', 'REACT', 'STATISTICS', 'GIT', 'AI & ML'
  ];

  let activeMode = 'sculpture';
  let activeTransition = 'burn';
  let portalEl = null;
  let bgCanvas = null;
  let bgCtx = null;
  let mosaicCanvas = null;
  let mosaicCtx = null;
  let mosaicTex = null;
  let wordMap = [];
  let canvas = null;
  let ctx = null;
  let inkLayerCanvas = null;
  let inkLayerCtx = null;
  let transCanvas = null;
  let transCtx = null;
  let crackSvg = null;
  let shardLayer = null;
  let silkLayer = null;
  let lockupEl = null;
  let rimAuraEl = null;
  let focusPillEl = null;
  let railEl = null;
  let railGrip = null;

  let particles = [];
  let ambientDust = [];
  let exitToken = 0;
  let exitTimers = [];
  let burnEmbers = [];
  let burnSmoke = [];
  let inkDrops = [];
  let cw = 0;
  let ch = 0;
  let dpr = 1;
  let ptrX = -9999;
  let ptrY = -9999;
  let normX = 0;
  let normY = 0;
  let curYaw = 0;
  let curPitch = 0;
  let hasPointerMoved = false;
  let beamPulse = 0;
  let photoTarget = 0;
  let photoMorph = 0;
  let openStartTime = 0;
  let rafId = null;
  let isOpen = false;
  let isExiting = false;
  let avatarImg = null;
  let avatarReady = false;
  let imgDrawRect = { x: 0, y: 0, size: 420, cx: 640, cy: 400 };
  let lastInkTrail = 0;
  let lastWordIdx = -1;
  let pillHideTimer = null;

  // Reusable offscreen portrait sprite & flashlight mask canvas (zero per-frame getImageData!)
  let spriteCanvas = null;
  let flashMaskCanvas = null;
  let flashMaskCtx = null;

  function reducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function initAmbientDust() {
    ambientDust = [];
    const count = cw < 640 ? 42 : 90;
    for (let i = 0; i < count; i++) {
      ambientDust.push({
        x: Math.random() * cw,
        y: Math.random() * ch,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.07 - Math.random() * 0.22,
        r: 0.7 + Math.random() * 1.9,
        alpha: 0.14 + Math.random() * 0.42,
        warm: i % 3 !== 0
      });
    }
  }

  function preparePortraitSprite() {
    if (!avatarReady || !avatarImg.naturalWidth) return;
    const sw = avatarImg.naturalWidth;
    const sh = avatarImg.naturalHeight;
    const crop = Math.min(sw, sh);
    const sx = (sw - crop) / 2;
    const sy = Math.max(0, (sh - crop) * 0.12);
    const res = 512;

    if (!spriteCanvas) {
      spriteCanvas = document.createElement('canvas');
      spriteCanvas.width = res;
      spriteCanvas.height = res;
    }
    const sCtx = spriteCanvas.getContext('2d');
    sCtx.clearRect(0, 0, res, res);

    // Feathered soft vignette circle so portrait blends seamlessly over giant wordmark
    sCtx.save();
    sCtx.beginPath();
    sCtx.arc(res / 2, res / 2, res * 0.49, 0, Math.PI * 2);
    sCtx.clip();
    sCtx.drawImage(avatarImg, sx, sy, crop, crop, 0, 0, res, res);

    // Subtle feathered outer fade ring
    const vig = sCtx.createRadialGradient(res / 2, res * 0.48, res * 0.30, res / 2, res / 2, res * 0.50);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(0.75, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2,4,8,0.92)');
    sCtx.fillStyle = vig;
    sCtx.fillRect(0, 0, res, res);
    sCtx.restore();
  }

  function buildWordMosaicTexture() {
    if (!cw || !ch) return;
    mosaicTex = document.createElement('canvas');
    mosaicTex.width = cw;
    mosaicTex.height = ch;
    const mCtx = mosaicTex.getContext('2d');
    mCtx.clearRect(0, 0, cw, ch);

    // Sample portrait brightness map once into small array if ready
    let lumMap = null;
    const mw = 80;
    const mh = 50;
    if (avatarReady && avatarImg.naturalWidth) {
      const off = document.createElement('canvas');
      off.width = mw;
      off.height = mh;
      const oCtx = off.getContext('2d', { willReadFrequently: true });
      const sw = avatarImg.naturalWidth;
      const sh = avatarImg.naturalHeight;
      const crop = Math.min(sw, sh);
      oCtx.drawImage(avatarImg, (sw - crop) / 2, Math.max(0, (sh - crop) * 0.12), crop, crop, 0, 0, mw, mh);
      lumMap = oCtx.getImageData(0, 0, mw, mh).data;
    }

    const lineH = cw < 640 ? 11 : 12;
    const fontSize = cw < 640 ? 9 : 10;
    mCtx.font = `500 ${fontSize}px "JetBrains Mono", monospace`;
    mCtx.textBaseline = 'top';
    wordMap = [];

    let wIdx = 0;
    for (let y = 0; y < ch; y += lineH) {
      let x = -((Math.floor(y / lineH) * 43) % 90);
      while (x < cw + 20) {
        const word = WORDS[wIdx % WORDS.length];
        wIdx++;
        const ww = mCtx.measureText(word).width;
        const cx = x + ww * 0.5;
        const cy = y + lineH * 0.5;

        // Compute soft ambient luminance influenced by portrait silhouette
        const dx = (cx - cw * 0.5) / (cw * 0.44);
        const dy = (cy - ch * 0.5) / (ch * 0.50);
        const radial = Math.max(0, 1 - Math.hypot(dx, dy));

        let lum = 0.08 + radial * 0.16;
        if (lumMap) {
          const sx = Math.floor((cx - (cw - ch * 0.72) / 2) / (ch * 0.72) * mw);
          const sy = Math.floor((cy / ch) * mh);
          if (sx >= 0 && sx < mw && sy >= 0 && sy < mh) {
            const ii = (sy * mw + sx) * 4;
            const pLum = (0.2126 * lumMap[ii] + 0.7152 * lumMap[ii + 1] + 0.0722 * lumMap[ii + 2]) / 255;
            lum = Math.max(lum, 0.06 + pLum * 0.34 * radial);
          }
        }

        const isCool = (cx < cw * 0.44) && (wIdx % 4 === 0);
        mCtx.fillStyle = isCool
          ? `rgba(125, 211, 252, ${(lum * 0.55).toFixed(3)})`
          : `rgba(245, 196, 128, ${(lum * 0.62).toFixed(3)})`;
        mCtx.fillText(word, x, y);

        if (wordMap.length < 1800 && lum > 0.12) {
          wordMap.push({ x: cx, y: cy, word });
        }
        x += ww + 8;
      }
    }
  }

  function samplePortrait() {
    if (!canvas || !avatarReady || !avatarImg.naturalWidth) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const side = Math.min(vw * (vw < 640 ? 0.78 : 0.44), vh * 0.68, 520);
    const ox = (vw - side) / 2;
    const oy = (vh - side) / 2 + vh * 0.015;
    imgDrawRect = { x: ox, y: oy, size: side, cx: ox + side / 2, cy: oy + side / 2 };

    const grid = vw < 640 ? 48 : 74;
    const off = document.createElement('canvas');
    off.width = grid;
    off.height = grid;
    const oCtx = off.getContext('2d', { willReadFrequently: true });
    const sw = avatarImg.naturalWidth;
    const sh = avatarImg.naturalHeight;
    const crop = Math.min(sw, sh);
    oCtx.drawImage(avatarImg, (sw - crop) / 2, Math.max(0, (sh - crop) * 0.12), crop, crop, 0, 0, grid, grid);
    const raw = oCtx.getImageData(0, 0, grid, grid).data;

    // Precompute luminance array for 3D depth gradients & silhouette rim detection
    const lums = new Float32Array(grid * grid);
    for (let i = 0; i < grid * grid; i++) {
      lums[i] = (0.2126 * raw[i * 4] + 0.7152 * raw[i * 4 + 1] + 0.0722 * raw[i * 4 + 2]) / 255;
    }

    const step = side / grid;
    particles = [];
    for (let gy = 0; gy < grid; gy++) {
      for (let gx = 0; gx < grid; gx++) {
        const i = gy * grid + gx;
        const idx = i * 4;
        const r = raw[idx];
        const g = raw[idx + 1];
        const b = raw[idx + 2];
        const lum = lums[i];
        if (lum < 0.045) continue;

        const nx = (gx + 0.5) / grid - 0.5;
        const ny = (gy + 0.5) / grid - 0.5;
        const distNorm = Math.hypot(nx, ny) * 2;
        if (distNorm > 1.0) continue;

        // Subject ellipsoid weight around Harshit's face + clasped hands so bust pops OUT in 3D Z
        const headW = Math.max(0, 1 - Math.hypot(nx / 0.30, (ny + 0.07) / 0.34));
        const handsW = Math.max(0, 1 - Math.hypot(nx / 0.25, (ny - 0.20) / 0.22));
        const subjectW = Math.min(1, Math.max(headW, handsW * 0.88));

        // Edge sharpness boosts rim highlights & depth creases
        const gxDiff = gx > 0 && gx < grid - 1 ? Math.abs(lums[i + 1] - lums[i - 1]) : 0;
        const gyDiff = gy > 0 && gy < grid - 1 ? Math.abs(lums[i + grid] - lums[i - grid]) : 0;
        const edge = Math.min(1, (gxDiff + gyDiff) * 2.2);

        const lx = (gx + 0.5) * step - side / 2;
        const ly = (gy + 0.5) * step - side / 2;
        // 3D depth relief: nose/forehead/face/hands bulge forward toward viewer
        const lz = subjectW * (34 + lum * 78) + edge * 22 - (1 - subjectW) * 32;

        // Subtle dual-temperature rim lighting (cool cyan left, warm amber/crimson right)
        const rimFactor = Math.min(1, edge * 1.15 + Math.max(0, distNorm - 0.56) * 0.72);
        const warmSide = clamp((nx + 0.12) * 3.0, 0, 1);
        const coolSide = clamp((-nx + 0.08) * 3.0, 0, 1);
        const dr = Math.min(255, Math.round(r + rimFactor * (warmSide * 62 - coolSide * 10)));
        const dg = Math.min(255, Math.round(g + rimFactor * (warmSide * 26 + coolSide * 38)));
        const db = Math.min(255, Math.round(b + rimFactor * (coolSide * 74 - warmSide * 12)));

        const fade = distNorm > 0.82 ? Math.max(0, (1.0 - distNorm) / 0.18) : 1;
        const ang = Math.atan2(ny, nx) + (Math.random() - 0.5) * 0.95;
        const spread = side * (0.55 + Math.random() * 0.85);

        particles.push({
          lx,
          ly,
          lz,
          hx: imgDrawRect.cx + lx,
          hy: imgDrawRect.cy + ly,
          x: reducedMotion() ? imgDrawRect.cx + lx : imgDrawRect.cx + Math.cos(ang) * spread,
          y: reducedMotion() ? imgDrawRect.cy + ly : imgDrawRect.cy + Math.sin(ang) * spread,
          vx: 0,
          vy: 0,
          r,
          g,
          b,
          dr,
          dg,
          db,
          lum,
          subjectW,
          edge,
          rad: Math.max(1.25, step * (0.31 + lum * 0.29 + subjectW * 0.08)),
          fade,
          delay: 0.16 + Math.hypot(nx, ny) * 0.42 + Math.random() * 0.14
        });
      }
    }

    // Painter's depth order (back-to-front baseline)
    particles.sort((a, b) => a.lz - b.lz);
    preparePortraitSprite();
    buildWordMosaicTexture();
  }

  function resizeCanvases() {
    if (!canvas || !bgCanvas || !mosaicCanvas || !transCanvas || !inkLayerCanvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = window.innerWidth;
    ch = window.innerHeight;

    [bgCanvas, mosaicCanvas, canvas, inkLayerCanvas, transCanvas].forEach((el) => {
      el.width = Math.floor(cw * dpr);
      el.height = Math.floor(ch * dpr);
      el.style.width = `${cw}px`;
      el.style.height = `${ch}px`;
    });
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mosaicCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    inkLayerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    transCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!flashMaskCanvas) flashMaskCanvas = document.createElement('canvas');
    flashMaskCanvas.width = Math.floor(cw);
    flashMaskCanvas.height = Math.floor(ch);
    flashMaskCtx = flashMaskCanvas.getContext('2d');

    initAmbientDust();
    if (avatarReady) {
      samplePortrait();
    } else {
      buildWordMosaicTexture();
    }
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
        ? `rgba(251, 191, 36, ${(d.alpha * 0.56).toFixed(3)})`
        : `rgba(125, 211, 252, ${(d.alpha * 0.52).toFixed(3)})`;
      bgCtx.beginPath();
      bgCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      bgCtx.fill();
    }
  }

  function drawWordMosaicLayer(elapsedSec, isFlashlightIdle, isFlashlightActive, beamRadius) {
    mosaicCtx.clearRect(0, 0, cw, ch);
    if (!mosaicTex || isFlashlightIdle) return;

    const rm = reducedMotion();
    // Smooth cinematic camera pull-out inspired by @giftiee.in
    const pullT = rm ? 1 : clamp(elapsedSec / 2.6, 0, 1);
    const pullEase = 1 - Math.pow(1 - pullT, 3);
    const scale = 1.28 - pullEase * 0.28;
    const shiftX = -normX * 14;
    const shiftY = -normY * 10;

    mosaicCtx.save();
    mosaicCtx.translate(cw * 0.5 + shiftX, ch * 0.5 + shiftY);
    mosaicCtx.scale(scale, scale);
    mosaicCtx.globalAlpha = isFlashlightActive ? 0.16 : 0.72 * Math.min(1, elapsedSec * 1.15);
    mosaicCtx.drawImage(mosaicTex, -cw * 0.5, -ch * 0.5, cw, ch);
    mosaicCtx.restore();

    // Warm golden interactive word-glow spotlight beneath cursor
    if (hasPointerMoved && !isFlashlightIdle) {
      const glowR = isFlashlightActive ? beamRadius * 0.92 : 190;
      mosaicCtx.save();
      const g = mosaicCtx.createRadialGradient(ptrX, ptrY, 8, ptrX, ptrY, glowR);
      g.addColorStop(0, isFlashlightActive ? 'rgba(255, 240, 195, 0.20)' : 'rgba(251, 191, 36, 0.16)');
      g.addColorStop(0.55, 'rgba(245, 158, 11, 0.05)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      mosaicCtx.fillStyle = g;
      mosaicCtx.fillRect(0, 0, cw, ch);
      mosaicCtx.restore();
    }
  }

  function updateWordmarkParallax() {
    if (!lockupEl || !rimAuraEl) return;
    lockupEl.style.setProperty('--wm-x', `${(-normX * 26).toFixed(1)}px`);
    lockupEl.style.setProperty('--wm-y', `${(-normY * 16).toFixed(1)}px`);
    lockupEl.style.setProperty('--wm-ry', `${(normX * 7).toFixed(2)}deg`);
    lockupEl.style.setProperty('--wm-rx', `${(-normY * 5).toFixed(2)}deg`);
    rimAuraEl.style.setProperty('--aura-x', `${(normX * 18).toFixed(1)}px`);
    rimAuraEl.style.setProperty('--aura-y', `${(normY * 12).toFixed(1)}px`);
  }

  function drawTiltedPhotoSprite(targetCtx, alpha, clipToBeam, beamRadius) {
    if (!spriteCanvas || alpha <= 0.01) return;
    const { cx, cy, size } = imgDrawRect;

    targetCtx.save();
    targetCtx.translate(cx + curYaw * 48, cy - curPitch * 36);
    // Subtle 3D foreshortening matching the dot sculpture's yaw/pitch
    const sx = 1 - Math.abs(curYaw) * 0.14;
    const sy = 1 - Math.abs(curPitch) * 0.12;
    targetCtx.transform(sx, curPitch * 0.08, -curYaw * 0.08, sy, 0, 0);

    // Subtle dual-rim halo framing the crisp 3D-tilting portrait
    if (!clipToBeam) {
      targetCtx.shadowColor = curYaw >= 0 ? 'rgba(245, 158, 11, 0.42)' : 'rgba(56, 189, 248, 0.42)';
      targetCtx.shadowBlur = 46;
    }
    targetCtx.globalAlpha = alpha;
    targetCtx.drawImage(spriteCanvas, -size * 0.5, -size * 0.5, size, size);
    targetCtx.restore();
  }

  function drawInkPhotoMode(now) {
    ctx.clearRect(0, 0, cw, ch);
    inkLayerCtx.clearRect(0, 0, cw, ch);
    if (!spriteCanvas) return;

    const { cx, cy, size } = imgDrawRect;
    drawTiltedPhotoSprite(ctx, 1, false, 0);

    inkLayerCtx.save();
    inkLayerCtx.beginPath();
    inkLayerCtx.arc(cx + curYaw * 48, cy - curPitch * 36, size * 0.495, 0, Math.PI * 2);
    inkLayerCtx.fillStyle = 'rgba(2, 4, 9, 0.96)';
    inkLayerCtx.fill();

    inkLayerCtx.globalCompositeOperation = 'destination-out';
    for (let i = inkDrops.length - 1; i >= 0; i--) {
      const dr = inkDrops[i];
      const age = (now - dr.born) / 5600;
      if (age >= 1) {
        inkDrops.splice(i, 1);
        continue;
      }
      const grow = Math.min(1, age * 4.2);
      const shrink = age > 0.68 ? Math.max(0, 1 - (age - 0.68) / 0.32) : 1;
      const rad = dr.maxR * grow * shrink;
      inkLayerCtx.beginPath();
      const lobes = 18;
      for (let k = 0; k <= lobes; k++) {
        const ang = (k / lobes) * Math.PI * 2;
        const wob = 1 + Math.sin(ang * 4 + dr.seed) * 0.17 + Math.cos(ang * 7 - dr.seed * 1.4) * 0.08;
        const vx = dr.x + Math.cos(ang) * rad * wob;
        const vy = dr.y + Math.sin(ang) * rad * wob;
        if (k === 0) inkLayerCtx.moveTo(vx, vy);
        else inkLayerCtx.lineTo(vx, vy);
      }
      inkLayerCtx.closePath();
      inkLayerCtx.fill();
    }
    inkLayerCtx.restore();

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.20)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(cx + curYaw * 48, cy - curPitch * 36, size * 0.49, 0, Math.PI * 2);
    ctx.stroke();

    ctx.drawImage(inkLayerCanvas, 0, 0, cw, ch);
  }

  function updateFocusWordPill() {
    if (!focusPillEl || !hasPointerMoved || activeMode === 'flashlight' && !hasPointerMoved) return;
    if (cw < 640 || !wordMap.length) {
      focusPillEl.classList.remove('visible');
      return;
    }
    const distFromCenter = Math.hypot(ptrX - imgDrawRect.cx, ptrY - imgDrawRect.cy);
    if (distFromCenter > imgDrawRect.size * 0.56) {
      focusPillEl.classList.remove('visible');
      return;
    }

    // Pick closest keyword gracefully
    let bestIdx = -1;
    let bestD = 90;
    for (let i = 0; i < wordMap.length; i += 3) {
      const wm = wordMap[i];
      const d = Math.hypot(wm.x - ptrX, wm.y - ptrY);
      if (d < bestD) { bestD = d; bestIdx = i; }
    }
    if (bestIdx >= 0 && bestIdx !== lastWordIdx) {
      lastWordIdx = bestIdx;
      focusPillEl.textContent = wordMap[bestIdx].word;
    }
    focusPillEl.classList.add('visible');
    if (pillHideTimer) clearTimeout(pillHideTimer);
    pillHideTimer = setTimeout(() => focusPillEl.classList.remove('visible'), 1400);
  }

  function drawFrame(now) {
    if (!isOpen || !ctx) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(drawFrame);

    const rm = reducedMotion();
    const elapsedSec = (now - openStartTime) / 1000;
    if (beamPulse > 0.01) beamPulse *= 0.93;

    // Smooth 3D cursor tracking (yaw & pitch) — idle gentle breathing float before cursor moves
    const idleYaw = Math.sin(now * 0.00055) * 0.10;
    const idlePitch = Math.cos(now * 0.00042) * 0.055;
    const targetYaw = hasPointerMoved ? clamp(normX * 0.58, -0.36, 0.36) : idleYaw;
    const targetPitch = hasPointerMoved ? clamp(-normY * 0.38, -0.24, 0.24) : idlePitch;
    curYaw += (targetYaw - curYaw) * (rm ? 1 : 0.09);
    curPitch += (targetPitch - curPitch) * (rm ? 1 : 0.09);

    // Smooth click-to-dissolve morph between 3D dot sculpture & crisp real portrait
    photoMorph += (photoTarget - photoMorph) * (rm ? 1 : 0.095);

    const isFlashlight = activeMode === 'flashlight';
    const isScatter = activeMode === 'scatter';
    const isFlashlightIdle = isFlashlight && !hasPointerMoved;
    portalEl.classList.toggle('is-flashlight-idle', isFlashlightIdle);

    // Much brighter, wider halogen studio beam for Flashlight mode!
    const beamRadius = (cw < 640 ? 225 : 315) + beamPulse * 120;

    drawAmbientDust();
    drawWordMosaicLayer(elapsedSec, isFlashlightIdle, isFlashlight, beamRadius);
    updateWordmarkParallax();

    if (activeMode === 'ink') {
      drawInkPhotoMode(now);
      return;
    }

    ctx.clearRect(0, 0, cw, ch);

    // Subtle pulsing torch center ring when flashlight hasn't moved yet so visitor knows immediately to sweep!
    if (isFlashlightIdle) {
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.004);
      ctx.save();
      ctx.strokeStyle = `rgba(253, 230, 138, ${(0.22 + pulse * 0.28).toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(cw * 0.5, ch * 0.5, 22 + pulse * 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 250, 240, ${(0.35 + pulse * 0.35).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cw * 0.5, ch * 0.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // 1. Bright Halogen Beam Glow & Masked Crisp Real-Face Undertone inside Flashlight cone!
    if (isFlashlight && hasPointerMoved) {
      // Mask crisp portrait smoothly inside the bright flashlight cone so Harshit's eyes/face pop unmistakably
      if (spriteCanvas && flashMaskCtx) {
        flashMaskCtx.clearRect(0, 0, cw, ch);
        drawTiltedPhotoSprite(flashMaskCtx, 0.72, true, beamRadius);
        flashMaskCtx.globalCompositeOperation = 'destination-in';
        const mGrad = flashMaskCtx.createRadialGradient(ptrX, ptrY, 12, ptrX, ptrY, beamRadius * 0.96);
        mGrad.addColorStop(0, 'rgba(255,255,255,0.95)');
        mGrad.addColorStop(0.55, 'rgba(255,255,255,0.68)');
        mGrad.addColorStop(0.84, 'rgba(255,255,255,0.18)');
        mGrad.addColorStop(1, 'rgba(255,255,255,0)');
        flashMaskCtx.fillStyle = mGrad;
        flashMaskCtx.fillRect(0, 0, cw, ch);
        flashMaskCtx.globalCompositeOperation = 'source-over';
        ctx.drawImage(flashMaskCanvas, 0, 0, cw, ch);
      }

      // Vivid studio halogen spotlight glow cone
      const fGrad = ctx.createRadialGradient(ptrX, ptrY, 10, ptrX, ptrY, beamRadius * 1.12);
      fGrad.addColorStop(0, 'rgba(255, 250, 240, 0.34)');
      fGrad.addColorStop(0.32, 'rgba(253, 224, 71, 0.14)');
      fGrad.addColorStop(0.65, 'rgba(245, 158, 11, 0.055)');
      fGrad.addColorStop(1, 'rgba(2, 4, 8, 0)');
      ctx.fillStyle = fGrad;
      ctx.fillRect(0, 0, cw, ch);
    }

    // 2. If user clicked the face to morph into real photo in 3D Face / Scatter mode, draw crisp tilted photo behind fading dots
    if (!isFlashlight && photoMorph > 0.02) {
      drawTiltedPhotoSprite(ctx, photoMorph, false, 0);
    }

    // 3. Draw 3D Perspective-Rotated Dot Sculpture (follows cursor smoothly in Yaw & Pitch!)
    const cosY = Math.cos(curYaw);
    const sinY = Math.sin(curYaw);
    const cosX = Math.cos(curPitch);
    const sinX = Math.sin(curPitch);
    const fov = 760;
    const dotGlobalAlpha = isFlashlight ? 1 : (1 - photoMorph * 0.92);

    if (dotGlobalAlpha > 0.02) {
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Rotate 3D bust coordinates (lx, ly, lz) by cursor-driven yaw/pitch
        const x1 = p.lx * cosY + p.lz * sinY;
        const z1 = -p.lx * sinY + p.lz * cosY;
        const y2 = p.ly * cosX - z1 * sinX;
        const z2 = p.ly * sinX + z1 * cosX;
        const persp = fov / (fov - z2);
        const projX = imgDrawRect.cx + x1 * persp;
        const projY = imgDrawRect.cy + y2 * persp;

        if (!rm && elapsedSec < 1.35) {
          const t = clamp((elapsedSec - p.delay) / 0.62, 0, 1);
          const ease = 1 - Math.pow(1 - t, 3.2);
          if (t > 0) {
            p.x += (projX - p.x) * (0.14 + ease * 0.26);
            p.y += (projY - p.y) * (0.14 + ease * 0.26);
          }
        } else if (isScatter && !rm) {
          const dx = p.x - ptrX;
          const dy = p.y - ptrY;
          const dist = Math.hypot(dx, dy);
          const repelR = cw < 640 ? 105 : 155;
          if (dist < repelR && dist > 0.1) {
            const force = ((repelR - dist) / repelR) * 8.6;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
          p.vx += (projX - p.x) * 0.085;
          p.vy += (projY - p.y) * 0.085;
          p.vx *= 0.82;
          p.vy *= 0.82;
          p.x += p.vx;
          p.y += p.vy;
        } else {
          p.x += (projX - p.x) * 0.24;
          p.y += (projY - p.y) * 0.24;
        }

        const assembleFade = rm ? 1 : clamp((elapsedSec - p.delay) / 0.48, 0, 1);
        let alpha = p.fade * assembleFade * dotGlobalAlpha;
        let radius = p.rad * persp;
        let cr = p.dr;
        let cg = p.dg;
        let cb = p.db;

        if (isFlashlight) {
          const dist = Math.hypot(p.x - ptrX, p.y - ptrY);
          if (dist >= beamRadius) continue; // pitch black outside the flashlight cone!
          const inBeam = 1 - dist / beamRadius;
          const eased = Math.pow(inBeam, 1.08);
          alpha = p.fade * assembleFade * eased;
          radius = p.rad * persp * (0.85 + eased * 0.55);
          // Warm halogen exposure boost inside beam so face reads brightly & crisply
          const boost = 1 + eased * 0.42;
          cr = Math.min(255, Math.round(p.dr * boost + 26 * eased));
          cg = Math.min(255, Math.round(p.dg * boost + 18 * eased));
          cb = Math.min(255, Math.round(p.db * boost + 8 * eased));
        } else if (isScatter) {
          const disp = Math.min(1, Math.hypot(p.x - projX, p.y - projY) / 65);
          radius = p.rad * persp * (0.95 + disp * 0.34);
          alpha = p.fade * assembleFade * (0.82 + disp * 0.18) * dotGlobalAlpha;
        } else {
          // 3D Face sculpture mode: subtle specular boost on forward-facing features + rim edge pop
          const depthLift = clamp((z2 + 30) / 110, 0, 1);
          alpha *= (0.48 + depthLift * 0.52);
          radius *= (0.86 + depthLift * 0.28);
        }

        if (alpha < 0.025) continue;
        ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function clearExitTimers() {
    exitTimers.forEach((tid) => clearTimeout(tid));
    exitTimers = [];
  }

  function finishExit() {
    if (!portalEl) return;
    exitToken++;
    clearExitTimers();
    portalEl.classList.remove('is-open', 'is-exiting', 'wordmark-ready', 'is-flashlight-idle', 'is-shaking');
    portalEl.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('intro-active');
    if (railEl) railEl.classList.remove('open');
    if (focusPillEl) focusPillEl.classList.remove('visible');
    if (crackSvg) {
      crackSvg.innerHTML = '';
      crackSvg.classList.remove('visible');
    }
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
    burnSmoke = [];
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.dispatchEvent(new CustomEvent('portfolio-intro-complete'));
  }

  /**
   * Realistic Slower Canvas Exit: Paper Burn (3400ms) or Sumi-e Ink Curtain (2900ms)
   */
  function runCanvasMaskExit(kind, originX, originY) {
    const myToken = ++exitToken;
    clearExitTimers();
    const start = performance.now();
    const duration = kind === 'burn' ? 3400 : 2900;
    const maxR = Math.hypot(Math.max(originX, cw - originX), Math.max(originY, ch - originY)) * 1.24;
    transCanvas.style.display = 'block';
    burnEmbers = [];
    burnSmoke = [];

    // Precompute ragged multi-octave paper-fiber harmonic phases so burn edge looks authentically torn
    const p1 = Math.random() * 6.28;
    const p2 = Math.random() * 6.28;
    const p3 = Math.random() * 6.28;
    const p4 = Math.random() * 6.28;

    function raggedRadius(baseR, ang, p) {
      if (kind === 'burn') {
        const jagged =
          Math.sin(ang * 5 + p1) * 0.052 +
          Math.cos(ang * 11 + p2 - p * 0.7) * 0.036 +
          Math.sin(ang * 19 + p3 + p * 1.4) * 0.022 +
          Math.cos(ang * 31 + p4) * 0.011;
        return baseR * (1 + jagged);
      }
      const inkLobe =
        Math.sin(ang * 4 + p1 + p * 0.8) * 0.088 +
        Math.cos(ang * 9 + p2 - p * 1.1) * 0.044 +
        Math.sin(ang * 15 + p3 + p * 1.6) * 0.018;
      return baseR * (1 + inkLobe);
    }

    function tracePath(targetCtx, baseR, p, expand = 0) {
      const steps = 160;
      targetCtx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const ang = (i / steps) * Math.PI * 2;
        const rr = Math.max(0, raggedRadius(baseR, ang, p) + expand);
        const vx = originX + Math.cos(ang) * rr;
        const vy = originY + Math.sin(ang) * rr;
        if (i === 0) targetCtx.moveTo(vx, vy);
        else targetCtx.lineTo(vx, vy);
      }
      targetCtx.closePath();
    }

    function step(now) {
      if (myToken !== exitToken) return;
      const p = clamp((now - start) / duration, 0, 1);
      // Heavy realistic start-slow, swell, settle curve
      const ease = p < 0.35 ? 2.1 * p * p : 1 - Math.pow(1 - p, 2.25);
      const radius = ease * maxR;

      transCtx.clearRect(0, 0, cw, ch);
      transCtx.fillStyle = kind === 'burn' ? '#070606' : '#020408';
      transCtx.fillRect(0, 0, cw, ch);

      // Cut transparent reveal window
      transCtx.save();
      transCtx.globalCompositeOperation = 'destination-out';
      tracePath(transCtx, radius, p, 0);
      transCtx.fill();
      transCtx.restore();

      if (kind === 'burn') {
        const flicker = 0.85 + Math.sin(now * 0.022) * 0.12 + Math.cos(now * 0.037) * 0.08;

        // 1. Heat-scorch warm brown stain halo ahead of the flames
        transCtx.save();
        transCtx.strokeStyle = `rgba(92, 42, 16, ${(0.55 * (1 - p * 0.35)).toFixed(3)})`;
        transCtx.lineWidth = Math.max(18, 72 * (1 - p * 0.3));
        tracePath(transCtx, radius, p, 22);
        transCtx.stroke();

        // 2. Curled carbonized black ash rim
        transCtx.strokeStyle = `rgba(10, 8, 7, ${(0.96 * (1 - p * 0.25)).toFixed(3)})`;
        transCtx.lineWidth = Math.max(10, 34 * (1 - p * 0.4));
        tracePath(transCtx, radius, p, 6);
        transCtx.stroke();

        // 3. Flickering crimson-orange combustion band
        transCtx.strokeStyle = `rgba(234, 88, 12, ${(0.92 * flicker * (1 - p * 0.15)).toFixed(3)})`;
        transCtx.lineWidth = Math.max(6, 22 * (1 - p * 0.45));
        transCtx.shadowColor = '#DC2626';
        transCtx.shadowBlur = 34;
        tracePath(transCtx, radius, p, 1);
        transCtx.stroke();

        // 4. White-gold intense ignition core line right on the tear edge
        transCtx.strokeStyle = `rgba(254, 240, 138, ${(0.95 * flicker * (1 - p * 0.2)).toFixed(3)})`;
        transCtx.lineWidth = Math.max(2, 6 * (1 - p * 0.5));
        transCtx.shadowColor = '#F59E0B';
        transCtx.shadowBlur = 16;
        tracePath(transCtx, radius, p, 0);
        transCtx.stroke();
        transCtx.restore();

        // 5. Spawn rising translucent smoke puffs + drifting glowing embers
        if (p < 0.88 && radius > 12) {
          for (let s = 0; s < 2; s++) {
            const ang = Math.random() * Math.PI * 2;
            const rr = raggedRadius(radius, ang, p) + 8;
            burnSmoke.push({
              x: originX + Math.cos(ang) * rr,
              y: originY + Math.sin(ang) * rr,
              vx: (Math.random() - 0.5) * 0.7,
              vy: -0.55 - Math.random() * 1.15,
              r: 18 + Math.random() * 24,
              life: 1
            });
          }
          for (let e = 0; e < 4; e++) {
            const ang = Math.random() * Math.PI * 2;
            const rr = raggedRadius(radius, ang, p);
            burnEmbers.push({
              x: originX + Math.cos(ang) * rr,
              y: originY + Math.sin(ang) * rr,
              vx: (Math.random() - 0.5) * 2.2,
              vy: -1.1 - Math.random() * 2.6,
              drift: (Math.random() - 0.5) * 0.08,
              size: 1.4 + Math.random() * 2.2,
              life: 1
            });
          }
        }

        // Draw smoke wisps first
        for (let i = burnSmoke.length - 1; i >= 0; i--) {
          const sm = burnSmoke[i];
          sm.x += sm.vx;
          sm.y += sm.vy;
          sm.r += 0.55;
          sm.life -= 0.015;
          if (sm.life <= 0) { burnSmoke.splice(i, 1); continue; }
          const sg = transCtx.createRadialGradient(sm.x, sm.y, 2, sm.x, sm.y, sm.r);
          sg.addColorStop(0, `rgba(28, 22, 18, ${(sm.life * 0.24).toFixed(3)})`);
          sg.addColorStop(1, 'rgba(28, 22, 18, 0)');
          transCtx.fillStyle = sg;
          transCtx.beginPath();
          transCtx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
          transCtx.fill();
        }

        // Draw curving bright ember sparks
        for (let i = burnEmbers.length - 1; i >= 0; i--) {
          const em = burnEmbers[i];
          em.vx += em.drift;
          em.x += em.vx;
          em.y += em.vy;
          em.life -= 0.018;
          if (em.life <= 0) { burnEmbers.splice(i, 1); continue; }
          transCtx.fillStyle = em.life > 0.55
            ? `rgba(254, 240, 138, ${em.life.toFixed(3)})`
            : `rgba(249, 115, 22, ${em.life.toFixed(3)})`;
          transCtx.beginPath();
          transCtx.arc(em.x, em.y, em.size * em.life + 0.5, 0, Math.PI * 2);
          transCtx.fill();
        }
      } else {
        // Realistic Sumi-e Watercolor Wet-Edge Ink Dispersion
        transCtx.save();
        transCtx.strokeStyle = `rgba(30, 58, 138, ${(0.58 * (1 - p * 0.65)).toFixed(3)})`;
        transCtx.lineWidth = Math.max(12, 42 * (1 - p * 0.55));
        tracePath(transCtx, radius, p, 10);
        transCtx.stroke();

        transCtx.strokeStyle = `rgba(56, 189, 248, ${(0.42 * (1 - p)).toFixed(3)})`;
        transCtx.lineWidth = Math.max(4, 14 * (1 - p * 0.5));
        transCtx.shadowColor = '#0284C7';
        transCtx.shadowBlur = 24;
        tracePath(transCtx, radius, p, 0);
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

  /**
   * Realistic Canvas Glass Shatter (3200ms):
   *  - True opaque tinted obsidian glass sheet with crisp radial Voronoi/polar fracture panes
   *  - Phase 1 (0-620ms): radiating bright ice-white jagged spiderweb cracks + subtle impact tremor
   *  - Phase 2 (620-3200ms): beveled refractive polygon shards with real crisp glass-edge highlights tumble downward with gravity!
   */
  function runGlassShatterExit(originX, originY) {
    const myToken = ++exitToken;
    clearExitTimers();
    transCanvas.style.display = 'block';
    const start = performance.now();
    const duration = 3200;
    const crackPhase = 620;

    // Build polar jagged fracture grid of real polygon shards radiating from impact
    const rays = 14;
    const ringFracs = [0.16, 0.36, 0.62, 0.94, 1.38];
    const maxDist = Math.hypot(Math.max(originX, cw - originX), Math.max(originY, ch - originY)) * 1.15;
    const verts = [];
    for (let ring = 0; ring < ringFracs.length; ring++) {
      const rv = [];
      for (let r = 0; r < rays; r++) {
        const ang = (r / rays) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
        const rad = maxDist * ringFracs[ring] * (0.86 + Math.random() * 0.28);
        rv.push({ x: originX + Math.cos(ang) * rad, y: originY + Math.sin(ang) * rad });
      }
      verts.push(rv);
    }

    const shards = [];
    const makeShard = (pts) => {
      const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
      const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
      const d = Math.hypot(cx - originX, cy - originY) / maxDist;
      const ang = Math.atan2(cy - originY, cx - originX);
      shards.push({
        pts: pts.map((p) => ({ x: p.x - cx, y: p.y - cy })),
        cx,
        cy,
        delay: d * 460 + Math.random() * 90,
        vx: Math.cos(ang) * (1.2 + Math.random() * 2.8),
        vy: Math.sin(ang) * (0.6 + Math.random() * 1.4) - 0.8,
        rot: 0,
        vRot: (Math.random() - 0.5) * 0.055,
        tiltScale: 1,
        vTilt: (Math.random() * 0.015 + 0.008) * (Math.random() > 0.5 ? 1 : -1),
        tint: Math.random() > 0.45 ? 'cool' : 'warm',
        sheen: 0.16 + Math.random() * 0.22
      });
    };

    // Inner fan triangles around impact point
    for (let r = 0; r < rays; r++) {
      const rn = (r + 1) % rays;
      makeShard([{ x: originX, y: originY }, verts[0][r], verts[0][rn]]);
    }
    // Outer ring quads split diagonally into dramatic angular glass shards
    for (let ring = 0; ring < ringFracs.length - 1; ring++) {
      for (let r = 0; r < rays; r++) {
        const rn = (r + 1) % rays;
        const a = verts[ring][r];
        const b = verts[ring][rn];
        const c = verts[ring + 1][rn];
        const d = verts[ring + 1][r];
        if ((ring + r) % 2 === 0) {
          makeShard([a, b, c]);
          makeShard([a, c, d]);
        } else {
          makeShard([a, b, d]);
          makeShard([b, c, d]);
        }
      }
    }

    function step(now) {
      if (myToken !== exitToken) return;
      const elapsed = now - start;
      transCtx.clearRect(0, 0, cw, ch);

      const crackP = clamp(elapsed / 420, 0, 1);

      for (let i = 0; i < shards.length; i++) {
        const sh = shards[i];
        const fallT = elapsed > crackPhase + sh.delay
          ? (elapsed - (crackPhase + sh.delay)) / 1000
          : 0;
        const fade = fallT > 0 ? clamp(1 - fallT * 0.62, 0, 1) : 1;
        if (fade <= 0.01) continue;

        const px = sh.cx + sh.vx * fallT * 75;
        const py = sh.cy + sh.vy * fallT * 60 + 0.5 * 520 * fallT * fallT;
        const rot = sh.vRot * fallT * 60;
        const sy = Math.max(0.18, Math.abs(Math.cos(fallT * 1.9 + sh.vTilt * 18)));

        transCtx.save();
        transCtx.globalAlpha = fade;
        transCtx.translate(px, py);
        transCtx.rotate(rot);
        transCtx.scale(1, sy);

        transCtx.beginPath();
        transCtx.moveTo(sh.pts[0].x, sh.pts[0].y);
        for (let k = 1; k < sh.pts.length; k++) transCtx.lineTo(sh.pts[k].x, sh.pts[k].y);
        transCtx.closePath();

        // Deep opaque smoked architectural glass body + prism tint sheen
        const g = transCtx.createLinearGradient(sh.pts[0].x, sh.pts[0].y, sh.pts[2].x, sh.pts[2].y);
        g.addColorStop(0, sh.tint === 'cool' ? '#0A1322' : '#0E0D14');
        g.addColorStop(0.55, '#04070D');
        g.addColorStop(1, sh.tint === 'cool' ? 'rgba(56, 189, 248, 0.72)' : 'rgba(251, 191, 36, 0.62)');
        transCtx.fillStyle = g;
        transCtx.fill();

        // Bright beveled ice-white specular glass fracture edge!
        const edgeAlpha = elapsed < crackPhase ? (0.35 + crackP * 0.65) : (0.55 + sh.sheen);
        transCtx.strokeStyle = `rgba(240, 249, 255, ${edgeAlpha.toFixed(3)})`;
        transCtx.lineWidth = elapsed < crackPhase ? 1.8 : 1.5;
        transCtx.shadowColor = sh.tint === 'cool' ? 'rgba(125, 211, 252, 0.9)' : 'rgba(253, 230, 138, 0.85)';
        transCtx.shadowBlur = elapsed < crackPhase ? 10 : 6;
        transCtx.stroke();
        transCtx.restore();
      }

      // Impact flash center flare during crack strike
      if (elapsed < 380) {
        const fp = 1 - elapsed / 380;
        const fg = transCtx.createRadialGradient(originX, originY, 4, originX, originY, 160 * (1 - fp * 0.3));
        fg.addColorStop(0, `rgba(255, 255, 255, ${(fp * 0.78).toFixed(3)})`);
        fg.addColorStop(0.35, `rgba(125, 211, 252, ${(fp * 0.36).toFixed(3)})`);
        fg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        transCtx.fillStyle = fg;
        transCtx.fillRect(0, 0, cw, ch);
      }

      if (elapsed < duration) requestAnimationFrame(step);
      else finishExit();
    }

    portalEl.classList.add('is-exiting', 'is-shaking');
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    requestAnimationFrame(step);
  }

  /**
   * Realistic Curved Canvas Silk Curtain / Page Peel (2900ms):
   *  - Runs directly on transCanvas (100% reliable, silky-smooth curved fabric wave!)
   *  - Projects a realistic soft cast shadow over the live Hero underneath
   *  - Renders heavy obsidian woven silk with billowing S-curve trailing fold & luminous satin crest highlight
   */
  function runSilkPageExit() {
    const myToken = ++exitToken;
    clearExitTimers();
    transCanvas.style.display = 'block';
    const start = performance.now();
    const duration = 2900;

    function buildWaveEdge(edgeXBase, waveAmp, phase) {
      const steps = 40;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const y = t * ch;
        const slant = (t - 0.5) * cw * 0.24;
        const billow = Math.sin(t * Math.PI * 1.65 + phase) * waveAmp + Math.cos(t * Math.PI * 3.1 - phase * 0.6) * (waveAmp * 0.28);
        pts.push({ x: edgeXBase + slant + billow, y });
      }
      return pts;
    }

    function step(now) {
      if (myToken !== exitToken) return;
      const p = clamp((now - start) / duration, 0, 1);
      // Heavy luxury curtain ease: slow weighty peel accelerating smoothly, soft settle
      const ease = p < 0.5 ? 2.2 * p * p : 1 - Math.pow(-2 * p + 2, 2.3) / 2;
      const edgeX = cw * 1.24 - ease * cw * 1.68;
      const waveAmp = 24 + Math.sin(p * Math.PI) * 58;
      const phase = p * 3.2;
      const pts = buildWaveEdge(edgeX, waveAmp, phase);

      transCtx.clearRect(0, 0, cw, ch);

      // 1. Soft cast shadow falling onto revealed Hero ahead of the silk edge
      transCtx.save();
      transCtx.beginPath();
      transCtx.moveTo(-40, 0);
      pts.forEach((pt) => transCtx.lineTo(pt.x + 68, pt.y));
      transCtx.lineTo(-40, ch);
      transCtx.closePath();
      const sGrad = transCtx.createLinearGradient(edgeX - 40, 0, edgeX + 110, 0);
      sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
      sGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.24)');
      sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      transCtx.fillStyle = sGrad;
      transCtx.fill();
      transCtx.restore();

      // 2. Main heavy obsidian satin silk body with billowing vertical drape sheen
      transCtx.save();
      transCtx.beginPath();
      transCtx.moveTo(-40, 0);
      pts.forEach((pt) => transCtx.lineTo(pt.x, pt.y));
      transCtx.lineTo(-40, ch);
      transCtx.closePath();
      const fGrad = transCtx.createLinearGradient(edgeX - 420, 0, edgeX + 12, 0);
      fGrad.addColorStop(0, '#020408');
      fGrad.addColorStop(0.55, '#07101F');
      fGrad.addColorStop(0.76, '#14243D');
      fGrad.addColorStop(0.88, '#263B59');
      fGrad.addColorStop(0.95, 'rgba(241, 245, 249, 0.84)');
      fGrad.addColorStop(1, 'rgba(251, 191, 36, 0.55)');
      transCtx.fillStyle = fGrad;
      transCtx.fill();

      // Soft feathered cloth fold shading inside the draped silk (zero hard stripes!)
      transCtx.clip();
      for (let f = 0; f < 4; f++) {
        const off = 85 + f * 120;
        const rGrad = transCtx.createLinearGradient(edgeX - off - 95, 0, edgeX - off + 95, 0);
        if (f % 2 === 0) {
          rGrad.addColorStop(0, 'rgba(226, 232, 240, 0)');
          rGrad.addColorStop(0.5, 'rgba(226, 232, 240, 0.11)');
          rGrad.addColorStop(1, 'rgba(226, 232, 240, 0)');
        } else {
          rGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
          rGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.42)');
          rGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        }
        transCtx.strokeStyle = rGrad;
        transCtx.lineWidth = 118;
        transCtx.lineCap = 'round';
        transCtx.beginPath();
        pts.forEach((pt, idx) => {
          const rx = pt.x - off + Math.sin(idx * 0.18 + f + phase) * 20;
          if (idx === 0) transCtx.moveTo(rx, pt.y);
          else transCtx.lineTo(rx, pt.y);
        });
        transCtx.stroke();
      }
      transCtx.restore();

      // 3. Crisp bright satin cylinder rim specular highlight right along the curled edge
      transCtx.save();
      transCtx.beginPath();
      pts.forEach((pt, idx) => {
        if (idx === 0) transCtx.moveTo(pt.x, pt.y);
        else transCtx.lineTo(pt.x, pt.y);
      });
      transCtx.strokeStyle = `rgba(248, 250, 252, ${(0.88 * (1 - p * 0.25)).toFixed(3)})`;
      transCtx.lineWidth = 5;
      transCtx.shadowColor = 'rgba(125, 211, 252, 0.72)';
      transCtx.shadowBlur = 18;
      transCtx.stroke();
      transCtx.restore();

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

    if (fxKind === 'shatter') runGlassShatterExit(ox, oy);
    else if (fxKind === 'silk') runSilkPageExit();
    else runCanvasMaskExit(fxKind, ox, oy);
  }

  function buildWordmarkSpans() {
    const line1 = document.getElementById('introWordLine1');
    const line2 = document.getElementById('introWordLine2');
    if (!line1 || !line2) return;

    const makeLetters = (el, text, seedOffset) => {
      el.innerHTML = text.split('').map((ch, idx) => {
        const rx = ((idx - (text.length - 1) / 2) * 44 + ((idx + seedOffset) % 2 === 0 ? -48 : 48)).toFixed(0);
        const ry = (((idx + seedOffset) % 2 === 0 ? -78 : 78) + ((idx % 3) - 1) * 28).toFixed(0);
        const rz = (-160 - idx * 18).toFixed(0);
        const rot = ((idx + seedOffset) % 2 === 0 ? -18 : 18).toFixed(0);
        return `<span class="word-char" style="--sx:${rx}px;--sy:${ry}px;--sz:${rz}px;--srot:${rot}deg;transition-delay:${idx * 65}ms">${ch}</span>`;
      }).join('');
    };

    makeLetters(line1, 'HARSHIT', 0);
    makeLetters(line2, 'MISHRA', 1);
  }

  function openIntro() {
    if (!portalEl) return;
    exitToken++;
    clearExitTimers();
    isOpen = true;
    isExiting = false;
    hasPointerMoved = false;
    photoTarget = 0;
    photoMorph = 0;
    inkDrops = [];
    openStartTime = performance.now();
    portalEl.classList.remove('is-exiting', 'wordmark-ready', 'is-flashlight-idle', 'is-shaking');
    portalEl.classList.add('is-open');
    portalEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('intro-active');
    if (transCanvas) {
      transCtx.clearRect(0, 0, cw, ch);
      transCanvas.style.display = 'none';
    }
    buildWordmarkSpans();
    resizeCanvases();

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
    mosaicCanvas = document.getElementById('introWordMosaicCanvas');
    canvas = document.getElementById('introPortraitCanvas');
    inkLayerCanvas = document.getElementById('introInkMaskCanvas');
    transCanvas = document.getElementById('introTransitionCanvas');
    crackSvg = document.getElementById('introCrackSvg');
    shardLayer = document.getElementById('introShardLayer');
    silkLayer = document.getElementById('introSilkLayer');
    lockupEl = document.getElementById('introWordmarkLockup');
    rimAuraEl = document.getElementById('introRimAura');
    focusPillEl = document.getElementById('introFocusWordPill');
    railEl = document.getElementById('introEffectsRail');
    railGrip = document.getElementById('introRailGrip');
    if (!portalEl || !bgCanvas || !mosaicCanvas || !canvas || !inkLayerCanvas || !transCanvas) return;

    bgCtx = bgCanvas.getContext('2d');
    mosaicCtx = mosaicCanvas.getContext('2d');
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
      normX = cw ? (e.clientX / cw - 0.5) * 2 : 0;
      normY = ch ? (e.clientY / ch - 0.5) * 2 : 0;
      hasPointerMoved = true;

      if (activeMode !== 'ink') updateFocusWordPill();

      if (activeMode === 'ink') {
        const now = performance.now();
        if (now - lastInkTrail > 36) {
          lastInkTrail = now;
          if (inkDrops.length > 38) inkDrops.shift();
          inkDrops.push({
            x: e.clientX,
            y: e.clientY,
            maxR: cw < 640 ? 68 : 98,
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
      normX = cw ? (e.clientX / cw - 0.5) * 2 : 0;
      normY = ch ? (e.clientY / ch - 0.5) * 2 : 0;
      hasPointerMoved = true;
      beamPulse = 1.0;

      if (activeMode === 'ink') {
        inkDrops.push({ x: e.clientX, y: e.clientY, maxR: 138, born: performance.now(), seed: Math.random() * 10 });
      } else if (activeMode === 'sculpture' || activeMode === 'scatter') {
        // Click toggles smoothly between 3D dot sculpture and crisp real photo (inspired by @sl.devspace)!
        const distToFace = Math.hypot(e.clientX - imgDrawRect.cx, e.clientY - imgDrawRect.cy);
        if (distToFace < imgDrawRect.size * 0.56) {
          photoTarget = photoTarget > 0.5 ? 0 : 1;
        }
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
        activeMode = b.getAttribute('data-intro-mode') || 'sculpture';
        if (activeMode === 'flashlight') hasPointerMoved = false;
        if (activeMode === 'sculpture') photoTarget = 0;
        if (focusPillEl) focusPillEl.classList.remove('visible');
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
