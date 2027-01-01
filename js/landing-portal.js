/**
 * Cinematic Single-Screen Landing Portal (V9 — True Three.js 3D Face Model Edition)
 * - Clean upright metallic poster wordmark framing the center stage: HARSHIT / [3D FACE] / MISHRA
 * - Real-time Three.js sculpted 3D bust relief mesh (96x96 Gaussian-smoothed heightfield + crisp full-res photo texture)
 * - Dual-temperature Fresnel rim lighting (cool cyan left, warm gold right) + moving specular key + 3D orbital rings & star halo
 * - Click face to smoothly dissolve between crisp 3D Face Model <-> ultra-fine holographic 3D point-cloud sculpture
 * - Right-Edge Hover Rail Modes:
 *    - 3D Face (default): crisp sculpted WebGL 3D bust turning to follow your cursor
 *    - Flashlight: pitch-black before moving & outside cone; bright wide halogen beam inside on the crisp 3D face
 *    - Scatter: fine 3D particles spring away from cursor & snap back cleanly
 *    - Ink Photo: living organic sumi-e ink strokes revealing the crisp 3D-tilting portrait
 * - Slower Physical Reveal Transitions (on transCanvas):
 *    - Paper Burn (3400ms) | Glass Shatter (3200ms) | Silk Page (2900ms) | Ink Curtain (2900ms)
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
  let glCanvas = null;
  let canvas2d = null;
  let ctx2d = null;
  let inkLayerCanvas = null;
  let inkLayerCtx = null;
  let transCanvas = null;
  let transCtx = null;
  let lockupEl = null;
  let rimAuraEl = null;
  let spotLayerEl = null;
  let focusPillEl = null;
  let railEl = null;
  let railGrip = null;

  let ambientDust = [];
  let burnEmbers = [];
  let burnSmoke = [];
  let inkDrops = [];
  let cw = 0;
  let ch = 0;
  let dpr = 1;
  let ptrX = -9999;
  let ptrY = -9999;
  let spotX = 0;
  let spotY = 0;
  let normX = 0;
  let normY = 0;
  let curYaw = 0;
  let curPitch = 0;
  let hasPointerMoved = false;
  let beamPulse = 0;
  let morphTarget = 0;
  let morphVal = 0;
  let openStartTime = 0;
  let rafId = null;
  let isOpen = false;
  let isExiting = false;
  let exitToken = 0;
  let exitTimers = [];
  let revealFired = false;
  let avatarImg = null;
  let avatarReady = false;
  let spriteCanvas = null;
  let imgDrawRect = { x: 0, y: 0, size: 360, cx: 640, cy: 400 };
  let lastInkTrail = 0;
  let lastWordIdx = -1;
  let pillHideTimer = null;

  // Three.js 3D Face Model State
  let threeOk = false;
  let renderer = null;
  let scene = null;
  let camera = null;
  let bustGroup = null;
  let bustMesh = null;
  let bustMat = null;
  let bustGeo = null;
  let finePoints = null;
  let finePointsMat = null;
  let finePosArr = null;
  let fineBaseArr = null;
  let fineVelArr = null;
  let ringBezel = null;
  let ringOrbitA = null;
  let ringOrbitB = null;
  let haloStars = null;
  let portraitTex = null;

  function reducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function initAmbientDust() {
    ambientDust = [];
    const count = cw < 640 ? 34 : 72;
    for (let i = 0; i < count; i++) {
      ambientDust.push({
        x: Math.random() * cw,
        y: Math.random() * ch,
        vx: (Math.random() - 0.5) * 0.2,
        vy: -0.06 - Math.random() * 0.18,
        r: 0.65 + Math.random() * 1.5,
        alpha: 0.12 + Math.random() * 0.36,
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
    const sy = Math.max(0, (sh - crop) * 0.10);
    const res = 768;

    if (!spriteCanvas) {
      spriteCanvas = document.createElement('canvas');
      spriteCanvas.width = res;
      spriteCanvas.height = res;
    }
    const sCtx = spriteCanvas.getContext('2d');
    sCtx.clearRect(0, 0, res, res);
    sCtx.drawImage(avatarImg, sx, sy, crop, crop, 0, 0, res, res);
  }

  function buildWordMosaicTexture() {
    if (!cw || !ch) return;
    mosaicTex = document.createElement('canvas');
    mosaicTex.width = cw;
    mosaicTex.height = ch;
    const mCtx = mosaicTex.getContext('2d');
    mCtx.clearRect(0, 0, cw, ch);

    const lineH = cw < 640 ? 13 : 14;
    const fontSize = cw < 640 ? 8.5 : 9.5;
    mCtx.font = `500 ${fontSize}px "JetBrains Mono", monospace`;
    mCtx.textBaseline = 'top';
    wordMap = [];

    let wIdx = 0;
    for (let y = 0; y < ch; y += lineH) {
      let x = -((Math.floor(y / lineH) * 53) % 100);
      while (x < cw + 20) {
        const word = WORDS[wIdx % WORDS.length];
        wIdx++;
        const ww = mCtx.measureText(word).width;
        const cx = x + ww * 0.5;
        const cy = y + lineH * 0.5;

        const dx = (cx - cw * 0.5) / (cw * 0.48);
        const dy = (cy - ch * 0.5) / (ch * 0.52);
        const radial = Math.max(0, 1 - Math.hypot(dx, dy));
        const lum = 0.045 + radial * 0.09;

        mCtx.fillStyle = (wIdx % 4 === 0)
          ? `rgba(125, 211, 252, ${(lum * 0.95).toFixed(3)})`
          : `rgba(245, 196, 128, ${(lum * 0.92).toFixed(3)})`;
        mCtx.fillText(word, x, y);

        if (wordMap.length < 1200) wordMap.push({ x: cx, y: cy, word });
        x += ww + 12;
      }
    }
  }

  /**
   * 3-pass separable box blur for silky-smooth anatomical facial heightfield (zero spiky nose/eye tearing!)
   */
  function smoothHeightfield(src, size, passes) {
    let cur = new Float32Array(src);
    let next = new Float32Array(src.length);
    for (let p = 0; p < passes; p++) {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          let sum = 0;
          let cnt = 0;
          for (let ky = -2; ky <= 2; ky++) {
            const yy = y + ky;
            if (yy < 0 || yy >= size) continue;
            for (let kx = -2; kx <= 2; kx++) {
              const xx = x + kx;
              if (xx < 0 || xx >= size) continue;
              sum += cur[yy * size + xx];
              cnt++;
            }
          }
          next[y * size + x] = sum / cnt;
        }
      }
      const tmp = cur;
      cur = next;
      next = tmp;
    }
    return cur;
  }

  function updateCameraFraming() {
    if (!threeOk || !camera || !renderer || !bustGroup) return;
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / Math.max(1, ch);
    // Keep the sculpted 3D bust comfortably framed RIGHT between HARSHIT and MISHRA on both desktop & mobile
    const isMobile = cw < 640;
    const isShort = ch < 680;
    camera.position.z = isMobile ? 7.8 : isShort ? 6.8 : 6.75;
    camera.updateProjectionMatrix();
    const s = isMobile ? 0.78 : isShort ? 0.82 : 0.90;
    bustGroup.scale.set(s, s, s);
    bustGroup.position.y = isMobile ? 0.10 : 0.14;

    // Approximate screen pixel center & diameter for pointer hit detection & beam math
    const vFovRad = (camera.fov * Math.PI) / 180;
    const visibleH = 2 * Math.tan(vFovRad / 2) * camera.position.z;
    const pxPerUnit = ch / visibleH;
    const sizePx = 2.25 * s * pxPerUnit;
    imgDrawRect = {
      x: cw * 0.5 - sizePx * 0.5,
      y: ch * 0.5 - sizePx * 0.5,
      size: sizePx,
      cx: cw * 0.5,
      cy: ch * 0.5
    };
  }

  function buildThreeScene() {
    if (!window.THREE || !glCanvas || !spriteCanvas) return false;
    const THREE = window.THREE;

    try {
      renderer = new THREE.WebGLRenderer({ canvas: glCanvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch (err) {
      return false;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(36, cw / Math.max(1, ch), 0.1, 40);
    camera.position.set(0, 0, 5.35);

    bustGroup = new THREE.Group();
    scene.add(bustGroup);

    // High-res portrait texture
    portraitTex = new THREE.CanvasTexture(spriteCanvas);
    portraitTex.minFilter = THREE.LinearMipmapLinearFilter;
    portraitTex.magFilter = THREE.LinearFilter;
    portraitTex.generateMipmaps = true;
    portraitTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1);
    portraitTex.needsUpdate = true;

    // Sample heavily smoothed luminance heightfield once on load
    const seg = 96;
    const gridN = seg + 1;
    const hCanvas = document.createElement('canvas');
    hCanvas.width = gridN;
    hCanvas.height = gridN;
    const hCtx = hCanvas.getContext('2d', { willReadFrequently: true });
    hCtx.drawImage(spriteCanvas, 0, 0, gridN, gridN);
    const hRaw = hCtx.getImageData(0, 0, gridN, gridN).data;
    const lumField = new Float32Array(gridN * gridN);
    for (let i = 0; i < gridN * gridN; i++) {
      lumField[i] = (0.2126 * hRaw[i * 4] + 0.7152 * hRaw[i * 4 + 1] + 0.0722 * hRaw[i * 4 + 2]) / 255;
    }
    const smoothLum = smoothHeightfield(lumField, gridN, 3);

    // 1. Sculpted 3D Bust Relief Mesh (96x96 smooth curved portrait medallion)
    const bustSize = 2.38;
    bustGeo = new THREE.PlaneGeometry(bustSize, bustSize, seg, seg);
    const posAttr = bustGeo.attributes.position;
    for (let gy = 0; gy < gridN; gy++) {
      for (let gx = 0; gx < gridN; gx++) {
        const i = gy * gridN + gx;
        const nx = gx / seg - 0.5;
        const ny = gy / seg - 0.5;
        const rNorm = Math.hypot(nx / 0.49, ny / 0.49);
        const inside = Math.max(0, 1 - Math.min(1, rNorm * rNorm));
        // Gentle convex 3D sculpted bust + subtle Gaussian-smoothed anatomical relief (zero jagged tearing!)
        const dome = Math.pow(inside, 0.78) * 0.44;
        const centerFocus = Math.max(0, 1 - Math.hypot(nx / 0.30, (ny + 0.04) / 0.38));
        const relief = (smoothLum[i] - 0.34) * centerFocus * 0.16;
        posAttr.setZ(i, dome + relief);
      }
    }
    bustGeo.computeVertexNormals();

    // Custom GLSL Shader: razor-sharp photo texture + Fresnel dual-rim + dynamic specular + bright Flashlight!
    bustMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: {
        uTex: { value: portraitTex },
        uOpacity: { value: 1.0 },
        uIsFlash: { value: 0.0 },
        uUnifiedSpot: { value: 1.0 },
        uHasPtr: { value: 0.0 },
        uBeamUv: { value: new THREE.Vector2(0.5, 0.5) },
        uBeamRadius: { value: 0.62 },
        uLightDir: { value: new THREE.Vector3(0.35, 0.25, 1.0) },
        uTime: { value: 0.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform float uOpacity;
        uniform float uIsFlash;
        uniform float uUnifiedSpot;
        uniform float uHasPtr;
        uniform vec2 uBeamUv;
        uniform float uBeamRadius;
        uniform vec3 uLightDir;
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;

        void main() {
          vec2 centered = vUv - vec2(0.5);
          float dist = length(centered);
          // Feathered smooth medallion edge so zero hard square box ever shows
          float edgeMask = 1.0 - smoothstep(0.42, 0.495, dist);
          if (edgeMask < 0.01) discard;

          vec3 col = texture2D(uTex, vUv).rgb;
          // Crisp slight studio contrast lift (keeps Harshit's real skin tone natural & handsome!)
          col = pow(max(col, vec3(0.0)), vec3(0.96)) * 1.06;

          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPos);
          float ndotv = max(dot(N, V), 0.0);

          // Real 3D Fresnel dual-temperature studio rim light (cool cyan left, warm gold right)
          float fresnel = pow(1.0 - ndotv, 2.35);
          float leftRim = smoothstep(0.18, -0.70, N.x);
          float rightRim = smoothstep(-0.18, 0.70, N.x);
          vec3 rimCol = vec3(0.22, 0.74, 0.97) * leftRim * 0.58 + vec3(0.98, 0.72, 0.22) * rightRim * 0.68;
          col += rimCol * fresnel;

          // Subtle moving cursor specular sheen gliding over the sculpted 3D surface
          vec3 L = normalize(uLightDir);
          vec3 H = normalize(L + V);
          float spec = pow(max(dot(N, H), 0.0), 28.0) * 0.14;
          col += vec3(1.0, 0.96, 0.88) * spec;

          // Soft perimeter vignette blending edge cleanly into obsidian backdrop
          float vig = 1.0 - smoothstep(0.32, 0.495, dist) * 0.34;
          col *= vig;

          float alpha = edgeMask * uOpacity;

          // Flashlight-only legacy mode: pure black outside beam
          if (uIsFlash > 0.5) {
            if (uHasPtr < 0.5) discard;
            float bd = length(vUv - uBeamUv);
            float inBeam = 1.0 - smoothstep(uBeamRadius * 0.12, uBeamRadius, bd);
            if (inBeam < 0.01) discard;
            float beamLift = pow(inBeam, 0.85);
            col = col * (0.95 + beamLift * 0.48) + vec3(0.08, 0.06, 0.03) * beamLift;
            alpha *= beamLift;
          } else if (uUnifiedSpot > 0.5) {
            // Unified 3D Face + Full-Screen Flashlight: natural cinematic exposure without blowing out highlights!
            float bd = length(vUv - uBeamUv);
            float spot = 1.0 - smoothstep(uBeamRadius * 0.22, uBeamRadius * 1.45, bd);
            float glow = pow(spot, 0.9);
            col = col * (0.58 + glow * 0.48) + vec3(0.032, 0.024, 0.012) * glow;
            col += rimCol * fresnel * (0.38 + glow * 0.85);
          }

          gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
        }
      `
    });

    bustMesh = new THREE.Mesh(bustGeo, bustMat);
    bustGroup.add(bustMesh);

    // 2. Refined Holographic Fine 3D Point-Cloud Sculpture (click-morph & Scatter modes!)
    const pGrid = cw < 640 ? 64 : 88;
    const pCount = pGrid * pGrid;
    const positions = new Float32Array(pCount * 3);
    const colors = new Float32Array(pCount * 3);
    fineBaseArr = new Float32Array(pCount * 3);
    fineVelArr = new Float32Array(pCount * 3);

    const pCanvas = document.createElement('canvas');
    pCanvas.width = pGrid;
    pCanvas.height = pGrid;
    const pCtx = pCanvas.getContext('2d', { willReadFrequently: true });
    pCtx.drawImage(spriteCanvas, 0, 0, pGrid, pGrid);
    const pRaw = pCtx.getImageData(0, 0, pGrid, pGrid).data;

    let ptr = 0;
    for (let gy = 0; gy < pGrid; gy++) {
      for (let gx = 0; gx < pGrid; gx++) {
        const i = gy * pGrid + gx;
        const nx = gx / (pGrid - 1) - 0.5;
        const ny = 0.5 - gy / (pGrid - 1);
        const rNorm = Math.hypot(nx / 0.48, ny / 0.48);
        if (rNorm > 0.99) continue;

        const r = pRaw[i * 4] / 255;
        const g = pRaw[i * 4 + 1] / 255;
        const b = pRaw[i * 4 + 2] / 255;
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        if (lum < 0.04) continue;

        const inside = Math.max(0, 1 - rNorm * rNorm);
        const lx = nx * bustSize;
        const ly = ny * bustSize;
        const lz = Math.pow(inside, 0.78) * 0.46 + 0.03;

        positions[ptr * 3] = lx;
        positions[ptr * 3 + 1] = ly;
        positions[ptr * 3 + 2] = lz;
        fineBaseArr[ptr * 3] = lx;
        fineBaseArr[ptr * 3 + 1] = ly;
        fineBaseArr[ptr * 3 + 2] = lz;

        // Subtle cool-left / warm-right studio tint matching Harshit's portrait
        const warmBias = clamp((nx + 0.1) * 2.2, 0, 1);
        const coolBias = clamp((-nx + 0.1) * 2.2, 0, 1);
        colors[ptr * 3] = Math.min(1, r * 1.15 + warmBias * 0.18);
        colors[ptr * 3 + 1] = Math.min(1, g * 1.12 + warmBias * 0.08 + coolBias * 0.08);
        colors[ptr * 3 + 2] = Math.min(1, b * 1.15 + coolBias * 0.22);
        ptr++;
      }
    }

    const ptGeo = new THREE.BufferGeometry();
    finePosArr = positions.slice(0, ptr * 3);
    fineBaseArr = fineBaseArr.slice(0, ptr * 3);
    fineVelArr = fineVelArr.slice(0, ptr * 3);
    ptGeo.setAttribute('position', new THREE.BufferAttribute(finePosArr, 3));
    ptGeo.setAttribute('color', new THREE.BufferAttribute(colors.slice(0, ptr * 3), 3));

    finePointsMat = new THREE.PointsMaterial({
      size: cw < 640 ? 0.024 : 0.021,
      vertexColors: true,
      transparent: true,
      opacity: 0.0,
      sizeAttenuation: true,
      depthWrite: false
    });
    finePoints = new THREE.Points(ptGeo, finePointsMat);
    bustGroup.add(finePoints);

    // 3. Sculpted Thin Metallic Medallion Rim Bezel hugging the 3D bust edge
    const bezelGeo = new THREE.TorusGeometry(1.16, 0.015, 16, 128);
    const bezelMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.36
    });
    ringBezel = new THREE.Mesh(bezelGeo, bezelMat);
    ringBezel.position.z = 0.02;
    bustGroup.add(ringBezel);

    // 4. Two Whisper-Thin Outer 3D Halo Rings framing BEHIND the bust (never crossing Harshit's face!)
    const orbitAGeo = new THREE.TorusGeometry(1.30, 0.009, 12, 128);
    const orbitAMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.34
    });
    ringOrbitA = new THREE.Mesh(orbitAGeo, orbitAMat);
    ringOrbitA.position.z = -0.26;
    ringOrbitA.rotation.x = 0.32;
    ringOrbitA.rotation.y = 0.22;
    bustGroup.add(ringOrbitA);

    const orbitBGeo = new THREE.TorusGeometry(1.42, 0.008, 12, 128);
    const orbitBMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.28
    });
    ringOrbitB = new THREE.Mesh(orbitBGeo, orbitBMat);
    ringOrbitB.position.z = -0.42;
    ringOrbitB.rotation.x = -0.28;
    ringOrbitB.rotation.y = -0.34;
    bustGroup.add(ringOrbitB);

    // 5. Delicate Floating 3D Star/Dust Halo orbiting around the bust
    const starCount = 220;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const rad = 1.55 + Math.random() * 0.95;
      starPos[i * 3] = rad * Math.sin(ph) * Math.cos(th);
      starPos[i * 3 + 1] = rad * Math.cos(ph) * 0.85;
      starPos[i * 3 + 2] = rad * Math.sin(ph) * Math.sin(th);
      if (i % 2 === 0) {
        starCol[i * 3] = 0.98; starCol[i * 3 + 1] = 0.78; starCol[i * 3 + 2] = 0.38;
      } else {
        starCol[i * 3] = 0.49; starCol[i * 3 + 1] = 0.83; starCol[i * 3 + 2] = 0.99;
      }
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    haloStars = new THREE.Points(starGeo, new THREE.PointsMaterial({
      size: 0.025,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    }));
    bustGroup.add(haloStars);

    threeOk = true;
    updateCameraFraming();
    if (portalEl) portalEl.classList.add('has-3d-face');
    return true;
  }

  function resizeCanvases() {
    if (!bgCanvas || !mosaicCanvas || !canvas2d || !transCanvas || !inkLayerCanvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = window.innerWidth;
    ch = window.innerHeight;

    [bgCanvas, mosaicCanvas, canvas2d, inkLayerCanvas, transCanvas].forEach((el) => {
      el.width = Math.floor(cw * dpr);
      el.height = Math.floor(ch * dpr);
      el.style.width = `${cw}px`;
      el.style.height = `${ch}px`;
    });
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mosaicCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    inkLayerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    transCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    initAmbientDust();
    buildWordMosaicTexture();
    updateCameraFraming();
  }

  function drawAmbientDust(beamR) {
    bgCtx.clearRect(0, 0, cw, ch);
    for (let i = 0; i < ambientDust.length; i++) {
      const d = ambientDust[i];
      d.x += d.vx;
      d.y += d.vy;
      if (d.y < -10) { d.y = ch + 10; d.x = Math.random() * cw; }
      if (d.x < -10) d.x = cw + 10;
      if (d.x > cw + 10) d.x = -10;

      const bd = Math.hypot(d.x - spotX, d.y - spotY);
      const boost = activeMode === 'sculpture' ? Math.max(0, 1 - bd / (beamR * 1.15)) : 0;
      const a = Math.min(0.95, d.alpha * (0.38 + boost * 1.25));
      const rr = d.r * (1 + boost * 0.65);

      bgCtx.fillStyle = d.warm
        ? `rgba(253, 224, 130, ${a.toFixed(3)})`
        : `rgba(125, 211, 252, ${a.toFixed(3)})`;
      bgCtx.beginPath();
      bgCtx.arc(d.x, d.y, rr, 0, Math.PI * 2);
      bgCtx.fill();
    }
  }

  function drawWordMosaicLayer(elapsedSec, isUnifiedSpot, beamR) {
    mosaicCtx.clearRect(0, 0, cw, ch);
    if (!mosaicTex) return;

    const rm = reducedMotion();
    const pullT = rm ? 1 : clamp(elapsedSec / 2.2, 0, 1);
    const pullEase = 1 - Math.pow(1 - pullT, 3);
    const scale = 1.16 - pullEase * 0.16;
    const appear = Math.min(1, elapsedSec * 1.5);

    // Ghostly ambient layer across full screen
    mosaicCtx.save();
    mosaicCtx.translate(cw * 0.5 - normX * 12, ch * 0.5 - normY * 8);
    mosaicCtx.scale(scale, scale);
    mosaicCtx.globalAlpha = (isUnifiedSpot ? 0.24 : 0.62) * appear;
    mosaicCtx.drawImage(mosaicTex, -cw * 0.5, -ch * 0.5, cw, ch);
    mosaicCtx.restore();

    // Full-viewport flashlight pass: illuminates hidden background words brightly wherever the beam shines!
    if (isUnifiedSpot) {
      mosaicCtx.save();
      mosaicCtx.beginPath();
      mosaicCtx.arc(spotX, spotY, beamR * 1.05, 0, Math.PI * 2);
      mosaicCtx.clip();
      mosaicCtx.translate(cw * 0.5 - normX * 12, ch * 0.5 - normY * 8);
      mosaicCtx.scale(scale, scale);
      mosaicCtx.globalAlpha = 0.96 * appear;
      mosaicCtx.drawImage(mosaicTex, -cw * 0.5, -ch * 0.5, cw, ch);
      mosaicCtx.restore();

      // Soft feathered radial attenuation rim around the illuminated words
      const maskG = mosaicCtx.createRadialGradient(spotX, spotY, beamR * 0.16, spotX, spotY, beamR * 1.05);
      maskG.addColorStop(0, 'rgba(255, 249, 230, 0.08)');
      maskG.addColorStop(0.55, 'rgba(56, 189, 248, 0.025)');
      maskG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      mosaicCtx.fillStyle = maskG;
      mosaicCtx.fillRect(0, 0, cw, ch);
    }
  }

  function updateWordmarkParallax() {
    if (!lockupEl || !rimAuraEl) return;
    lockupEl.style.setProperty('--wm-x', `${(-normX * 22).toFixed(1)}px`);
    lockupEl.style.setProperty('--wm-y', `${(-normY * 14).toFixed(1)}px`);
    lockupEl.style.setProperty('--wm-ry', `${(normX * 5).toFixed(2)}deg`);
    lockupEl.style.setProperty('--wm-rx', `${(-normY * 3.5).toFixed(2)}deg`);
    rimAuraEl.style.setProperty('--aura-x', `${(normX * 16).toFixed(1)}px`);
    rimAuraEl.style.setProperty('--aura-y', `${(normY * 10).toFixed(1)}px`);
  }

  function drawInkPhotoMode(now) {
    ctx2d.clearRect(0, 0, cw, ch);
    inkLayerCtx.clearRect(0, 0, cw, ch);
    if (!spriteCanvas) return;

    const { cx, cy, size } = imgDrawRect;
    ctx2d.save();
    ctx2d.translate(cx + curYaw * 36, cy - curPitch * 28);
    ctx2d.transform(1 - Math.abs(curYaw) * 0.12, curPitch * 0.06, -curYaw * 0.06, 1 - Math.abs(curPitch) * 0.10, 0, 0);
    ctx2d.beginPath();
    ctx2d.arc(0, 0, size * 0.49, 0, Math.PI * 2);
    ctx2d.clip();
    ctx2d.drawImage(spriteCanvas, -size * 0.5, -size * 0.5, size, size);
    ctx2d.restore();

    inkLayerCtx.save();
    inkLayerCtx.beginPath();
    inkLayerCtx.arc(cx + curYaw * 36, cy - curPitch * 28, size * 0.495, 0, Math.PI * 2);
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

    ctx2d.strokeStyle = 'rgba(251, 191, 36, 0.28)';
    ctx2d.lineWidth = 1.5;
    ctx2d.beginPath();
    ctx2d.arc(cx + curYaw * 36, cy - curPitch * 28, size * 0.49, 0, Math.PI * 2);
    ctx2d.stroke();

    ctx2d.drawImage(inkLayerCanvas, 0, 0, cw, ch);
  }

  function updateFocusWordPill() {
    if (!focusPillEl || !hasPointerMoved || !wordMap.length) return;
    if (cw < 640) {
      focusPillEl.classList.remove('visible');
      return;
    }
    const distFromCenter = Math.hypot(ptrX - imgDrawRect.cx, ptrY - imgDrawRect.cy);
    if (distFromCenter > imgDrawRect.size * 0.68) {
      focusPillEl.classList.remove('visible');
      return;
    }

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

  function updateFineParticlesScatter(isScatter, ptrLocalX, ptrLocalY, rm) {
    if (!finePoints || !finePosArr || !fineBaseArr || !fineVelArr) return;
    const count = fineBaseArr.length / 3;
    const repelR = 0.68;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const bx = fineBaseArr[i3];
      const by = fineBaseArr[i3 + 1];
      const bz = fineBaseArr[i3 + 2];

      if (isScatter && hasPointerMoved && !rm) {
        const dx = finePosArr[i3] - ptrLocalX;
        const dy = finePosArr[i3 + 1] - ptrLocalY;
        const dist = Math.hypot(dx, dy);
        if (dist < repelR && dist > 0.001) {
          const force = ((repelR - dist) / repelR) * 0.055;
          fineVelArr[i3] += (dx / dist) * force;
          fineVelArr[i3 + 1] += (dy / dist) * force;
          fineVelArr[i3 + 2] += force * 0.7;
        }
        fineVelArr[i3] += (bx - finePosArr[i3]) * 0.065;
        fineVelArr[i3 + 1] += (by - finePosArr[i3 + 1]) * 0.065;
        fineVelArr[i3 + 2] += (bz - finePosArr[i3 + 2]) * 0.065;
        fineVelArr[i3] *= 0.84;
        fineVelArr[i3 + 1] *= 0.84;
        fineVelArr[i3 + 2] *= 0.84;
        finePosArr[i3] += fineVelArr[i3];
        finePosArr[i3 + 1] += fineVelArr[i3 + 1];
        finePosArr[i3 + 2] += fineVelArr[i3 + 2];
      } else {
        finePosArr[i3] += (bx - finePosArr[i3]) * 0.16;
        finePosArr[i3 + 1] += (by - finePosArr[i3 + 1]) * 0.16;
        finePosArr[i3 + 2] += (bz - finePosArr[i3 + 2]) * 0.16;
      }
    }
    finePoints.geometry.attributes.position.needsUpdate = true;
  }

  function drawFrame(now) {
    if (!isOpen) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(drawFrame);

    const rm = reducedMotion();
    const elapsedSec = (now - openStartTime) / 1000;
    if (beamPulse > 0.01) beamPulse *= 0.93;

    // Smooth 3D head/bust rotation following user cursor (±22° yaw, ±14° pitch)
    const idleYaw = Math.sin(now * 0.00055) * 0.11;
    const idlePitch = Math.cos(now * 0.00042) * 0.055;
    const targetYaw = hasPointerMoved ? clamp(normX * 0.42, -0.38, 0.38) : idleYaw;
    const targetPitch = hasPointerMoved ? clamp(normY * 0.28, -0.24, 0.24) : idlePitch;
    curYaw += (targetYaw - curYaw) * (rm ? 1 : 0.085);
    curPitch += (targetPitch - curPitch) * (rm ? 1 : 0.085);

    morphVal += (morphTarget - morphVal) * (rm ? 1 : 0.09);

    const isUnifiedSpot = activeMode === 'sculpture';
    const isScatter = activeMode === 'scatter';
    const isInk = activeMode === 'ink';
    portalEl.classList.remove('is-flashlight-idle');

    // Full-screen smooth studio spotlight target: sweeps gently across stage until pointer moves, then tracks cursor anywhere!
    const targetSpotX = hasPointerMoved
      ? ptrX
      : cw * 0.5 + (rm ? 0 : Math.sin(now * 0.00075) * Math.min(260, cw * 0.22));
    const targetSpotY = hasPointerMoved
      ? ptrY
      : ch * 0.47 + (rm ? 0 : Math.cos(now * 0.00062) * Math.min(120, ch * 0.13));
    if (!spotX && !spotY) { spotX = targetSpotX; spotY = targetSpotY; }
    spotX += (targetSpotX - spotX) * (rm ? 1 : 0.14);
    spotY += (targetSpotY - spotY) * (rm ? 1 : 0.14);

    const beamR = (cw < 640 ? 270 : 410) + beamPulse * 120;
    if (spotLayerEl) {
      spotLayerEl.style.opacity = isUnifiedSpot ? '1' : '0';
      spotLayerEl.style.setProperty('--spot-x', `${spotX.toFixed(1)}px`);
      spotLayerEl.style.setProperty('--spot-y', `${spotY.toFixed(1)}px`);
      spotLayerEl.style.setProperty('--spot-r', `${beamR.toFixed(0)}px`);
    }

    drawAmbientDust(beamR);
    drawWordMosaicLayer(elapsedSec, isUnifiedSpot, beamR);
    updateWordmarkParallax();

    ctx2d.clearRect(0, 0, cw, ch);

    if (isInk) {
      if (glCanvas) glCanvas.style.visibility = 'hidden';
      drawInkPhotoMode(now);
      return;
    }
    if (glCanvas) glCanvas.style.visibility = 'visible';

    // Volumetric halogen cone illuminating the whole 100vw x 100vh stage around the cursor/orbit beam
    if (isUnifiedSpot) {
      const g = ctx2d.createRadialGradient(spotX, spotY, 8, spotX, spotY, beamR * 0.95);
      g.addColorStop(0, 'rgba(255, 250, 236, 0.10)');
      g.addColorStop(0.42, 'rgba(251, 191, 36, 0.045)');
      g.addColorStop(0.72, 'rgba(56, 189, 248, 0.028)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx2d.fillStyle = g;
      ctx2d.fillRect(0, 0, cw, ch);
    }

    // Render True Three.js 3D Face Bust Model!
    if (threeOk && renderer && scene && camera && bustGroup && bustMat) {
      bustGroup.rotation.y = curYaw;
      bustGroup.rotation.x = curPitch;
      bustGroup.position.y = (cw < 640 ? 0.10 : 0.14) + (rm ? 0 : Math.sin(now * 0.0012) * 0.032);

      // Subtle gyroscopic halo motion safely BEHIND the 3D bust (never crosses Harshit's face!)
      if (ringOrbitA) {
        ringOrbitA.rotation.x = 0.28 + Math.sin(now * 0.00052) * 0.12;
        ringOrbitA.rotation.y = 0.22 + Math.cos(now * 0.00041) * 0.16;
      }
      if (ringOrbitB) {
        ringOrbitB.rotation.x = -0.24 + Math.cos(now * 0.00045) * 0.12;
        ringOrbitB.rotation.y = -0.28 + Math.sin(now * 0.00036) * 0.16;
      }
      if (haloStars) haloStars.rotation.y = now * 0.00018;

      if (ringBezel) ringBezel.visible = morphVal < 0.85;
      if (ringOrbitA) ringOrbitA.visible = true;
      if (ringOrbitB) ringOrbitB.visible = true;
      if (haloStars) haloStars.visible = true;

      // Project unified full-screen beam cleanly into bust UV (works seamlessly even when beam sweeps outside face!)
      const bu = clamp((spotX - imgDrawRect.x) / Math.max(1, imgDrawRect.size), -1.8, 2.8);
      const bv = clamp(1.0 - (spotY - imgDrawRect.y) / Math.max(1, imgDrawRect.size), -1.8, 2.8);
      bustMat.uniforms.uBeamUv.value.set(bu, bv);
      bustMat.uniforms.uBeamRadius.value = (cw < 640 ? 1.05 : 0.92) + beamPulse * 0.25;
      bustMat.uniforms.uIsFlash.value = 0.0;
      bustMat.uniforms.uUnifiedSpot.value = isUnifiedSpot ? 1.0 : 0.0;
      bustMat.uniforms.uHasPtr.value = hasPointerMoved ? 1.0 : 0.0;
      bustMat.uniforms.uLightDir.value.set(((spotX / Math.max(1, cw)) - 0.5) * 2.0 + 0.15, (0.5 - (spotY / Math.max(1, ch))) * 1.6 + 0.25, 1.0);
      bustMat.uniforms.uTime.value = elapsedSec;

      if (isScatter) {
        bustMat.uniforms.uOpacity.value = 0.0;
        finePointsMat.opacity = 1.0;
        const lx = (bu - 0.5) * 2.38;
        const ly = (bv - 0.5) * 2.38;
        updateFineParticlesScatter(true, lx, ly, rm);
      } else {
        // Unified 3D Face + Full-Screen Flashlight (click still morphs smoothly to fine 3D point cloud!)
        bustMat.uniforms.uOpacity.value = Math.max(0, 1 - morphVal * 1.08);
        finePointsMat.opacity = clamp(morphVal * 1.15, 0, 0.96);
        if (morphVal > 0.02) updateFineParticlesScatter(false, 0, 0, rm);
      }

      renderer.render(scene, camera);
    } else if (spriteCanvas) {
      // Crisp 2.5D Fallback if WebGL disabled
      const { cx, cy, size } = imgDrawRect;
      ctx2d.save();
      ctx2d.translate(cx + curYaw * 36, cy - curPitch * 28);
      ctx2d.beginPath();
      ctx2d.arc(0, 0, size * 0.48, 0, Math.PI * 2);
      ctx2d.clip();
      ctx2d.drawImage(spriteCanvas, -size * 0.5, -size * 0.5, size, size);
      ctx2d.restore();
    }
  }

  function clearExitTimers() {
    exitTimers.forEach((tid) => clearTimeout(tid));
    exitTimers = [];
  }

  function emitEarlyReveal() {
    if (revealFired) return;
    revealFired = true;
    document.body.classList.add('hero-entering');
    window.dispatchEvent(new CustomEvent('portfolio-intro-revealing'));
  }

  function finishExit() {
    if (!portalEl) return;
    exitToken++;
    clearExitTimers();
    emitEarlyReveal();
    document.documentElement.classList.remove('intro-pending');
    document.documentElement.style.overflow = '';
    portalEl.classList.remove('is-open', 'is-exiting', 'wordmark-ready', 'is-flashlight-idle', 'is-shaking');
    portalEl.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('intro-active');
    if (railEl) railEl.classList.remove('open');
    if (focusPillEl) focusPillEl.classList.remove('visible');
    transCtx.clearRect(0, 0, cw, ch);
    transCanvas.style.display = 'none';
    transCanvas.style.opacity = '';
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

  function runCanvasMaskExit(kind, originX, originY) {
    const myToken = ++exitToken;
    clearExitTimers();
    const start = performance.now();
    const duration = kind === 'burn' ? 1900 : 1700;
    const maxR = Math.hypot(Math.max(originX, cw - originX), Math.max(originY, ch - originY)) * 1.24;
    transCanvas.style.display = 'block';
    burnEmbers = [];
    burnSmoke = [];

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
      // Reveal hero immediately as the burn/ink curtain opens for silky continuous flow!
      if (p > 0.05) emitEarlyReveal();
      transCanvas.style.opacity = p > 0.68 ? String(Math.max(0, 1 - (p - 0.68) / 0.32)) : '1';
      const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const radius = ease * maxR;

      transCtx.clearRect(0, 0, cw, ch);
      transCtx.fillStyle = kind === 'burn' ? '#070606' : '#020408';
      transCtx.fillRect(0, 0, cw, ch);

      transCtx.save();
      transCtx.globalCompositeOperation = 'destination-out';
      tracePath(transCtx, radius, p, 0);
      transCtx.fill();
      transCtx.restore();

      if (kind === 'burn') {
        const flicker = 0.85 + Math.sin(now * 0.022) * 0.12 + Math.cos(now * 0.037) * 0.08;
        transCtx.save();
        transCtx.strokeStyle = `rgba(92, 42, 16, ${(0.55 * (1 - p * 0.35)).toFixed(3)})`;
        transCtx.lineWidth = Math.max(18, 72 * (1 - p * 0.3));
        tracePath(transCtx, radius, p, 22);
        transCtx.stroke();

        transCtx.strokeStyle = `rgba(10, 8, 7, ${(0.96 * (1 - p * 0.25)).toFixed(3)})`;
        transCtx.lineWidth = Math.max(10, 34 * (1 - p * 0.4));
        tracePath(transCtx, radius, p, 6);
        transCtx.stroke();

        transCtx.strokeStyle = `rgba(234, 88, 12, ${(0.92 * flicker * (1 - p * 0.15)).toFixed(3)})`;
        transCtx.lineWidth = Math.max(6, 22 * (1 - p * 0.45));
        transCtx.shadowColor = '#DC2626';
        transCtx.shadowBlur = 34;
        tracePath(transCtx, radius, p, 1);
        transCtx.stroke();

        transCtx.strokeStyle = `rgba(254, 240, 138, ${(0.95 * flicker * (1 - p * 0.2)).toFixed(3)})`;
        transCtx.lineWidth = Math.max(2, 6 * (1 - p * 0.5));
        transCtx.shadowColor = '#F59E0B';
        transCtx.shadowBlur = 16;
        tracePath(transCtx, radius, p, 0);
        transCtx.stroke();
        transCtx.restore();

        if (p < 0.88 && radius > 12) {
          for (let s = 0; s < 2; s++) {
            const ang = Math.random() * Math.PI * 2;
            const rr = raggedRadius(radius, ang, p) + 8;
            burnSmoke.push({ x: originX + Math.cos(ang) * rr, y: originY + Math.sin(ang) * rr, vx: (Math.random() - 0.5) * 0.7, vy: -0.55 - Math.random() * 1.15, r: 18 + Math.random() * 24, life: 1 });
          }
          for (let e = 0; e < 4; e++) {
            const ang = Math.random() * Math.PI * 2;
            const rr = raggedRadius(radius, ang, p);
            burnEmbers.push({ x: originX + Math.cos(ang) * rr, y: originY + Math.sin(ang) * rr, vx: (Math.random() - 0.5) * 2.2, vy: -1.1 - Math.random() * 2.6, drift: (Math.random() - 0.5) * 0.08, size: 1.4 + Math.random() * 2.2, life: 1 });
          }
        }
        for (let i = burnSmoke.length - 1; i >= 0; i--) {
          const sm = burnSmoke[i];
          sm.x += sm.vx; sm.y += sm.vy; sm.r += 0.55; sm.life -= 0.015;
          if (sm.life <= 0) { burnSmoke.splice(i, 1); continue; }
          const sg = transCtx.createRadialGradient(sm.x, sm.y, 2, sm.x, sm.y, sm.r);
          sg.addColorStop(0, `rgba(28, 22, 18, ${(sm.life * 0.24).toFixed(3)})`);
          sg.addColorStop(1, 'rgba(28, 22, 18, 0)');
          transCtx.fillStyle = sg;
          transCtx.beginPath(); transCtx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2); transCtx.fill();
        }
        for (let i = burnEmbers.length - 1; i >= 0; i--) {
          const em = burnEmbers[i];
          em.vx += em.drift; em.x += em.vx; em.y += em.vy; em.life -= 0.018;
          if (em.life <= 0) { burnEmbers.splice(i, 1); continue; }
          transCtx.fillStyle = em.life > 0.55 ? `rgba(254, 240, 138, ${em.life.toFixed(3)})` : `rgba(249, 115, 22, ${em.life.toFixed(3)})`;
          transCtx.beginPath(); transCtx.arc(em.x, em.y, em.size * em.life + 0.5, 0, Math.PI * 2); transCtx.fill();
        }
      } else {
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
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    requestAnimationFrame(step);
  }

  function runGlassShatterExit(originX, originY) {
    const myToken = ++exitToken;
    clearExitTimers();
    transCanvas.style.display = 'block';
    const start = performance.now();
    const duration = 1800;
    const crackPhase = 320;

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
        cx, cy,
        delay: d * 460 + Math.random() * 90,
        vx: Math.cos(ang) * (1.2 + Math.random() * 2.8),
        vy: Math.sin(ang) * (0.6 + Math.random() * 1.4) - 0.8,
        vRot: (Math.random() - 0.5) * 0.055,
        vTilt: (Math.random() * 0.015 + 0.008) * (Math.random() > 0.5 ? 1 : -1),
        tint: Math.random() > 0.45 ? 'cool' : 'warm',
        sheen: 0.16 + Math.random() * 0.22
      });
    };

    for (let r = 0; r < rays; r++) makeShard([{ x: originX, y: originY }, verts[0][r], verts[0][(r + 1) % rays]]);
    for (let ring = 0; ring < ringFracs.length - 1; ring++) {
      for (let r = 0; r < rays; r++) {
        const rn = (r + 1) % rays;
        const a = verts[ring][r], b = verts[ring][rn], c = verts[ring + 1][rn], d = verts[ring + 1][r];
        if ((ring + r) % 2 === 0) { makeShard([a, b, c]); makeShard([a, c, d]); }
        else { makeShard([a, b, d]); makeShard([b, c, d]); }
      }
    }

    function step(now) {
      if (myToken !== exitToken) return;
      const elapsed = now - start;
      const sp = clamp(elapsed / duration, 0, 1);
      if (sp > 0.06) emitEarlyReveal();
      transCanvas.style.opacity = sp > 0.68 ? String(Math.max(0, 1 - (sp - 0.68) / 0.32)) : '1';
      transCtx.clearRect(0, 0, cw, ch);
      const crackP = clamp(elapsed / 420, 0, 1);

      for (let i = 0; i < shards.length; i++) {
        const sh = shards[i];
        const fallT = elapsed > crackPhase + sh.delay ? (elapsed - (crackPhase + sh.delay)) / 1000 : 0;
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

        const g = transCtx.createLinearGradient(sh.pts[0].x, sh.pts[0].y, sh.pts[2].x, sh.pts[2].y);
        g.addColorStop(0, sh.tint === 'cool' ? '#0A1322' : '#0E0D14');
        g.addColorStop(0.55, '#04070D');
        g.addColorStop(1, sh.tint === 'cool' ? 'rgba(56, 189, 248, 0.72)' : 'rgba(251, 191, 36, 0.62)');
        transCtx.fillStyle = g;
        transCtx.fill();

        const edgeAlpha = elapsed < crackPhase ? (0.35 + crackP * 0.65) : (0.55 + sh.sheen);
        transCtx.strokeStyle = `rgba(240, 249, 255, ${edgeAlpha.toFixed(3)})`;
        transCtx.lineWidth = elapsed < crackPhase ? 1.8 : 1.5;
        transCtx.shadowColor = sh.tint === 'cool' ? 'rgba(125, 211, 252, 0.9)' : 'rgba(253, 230, 138, 0.85)';
        transCtx.shadowBlur = elapsed < crackPhase ? 10 : 6;
        transCtx.stroke();
        transCtx.restore();
      }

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
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    requestAnimationFrame(step);
  }

  function runSilkPageExit() {
    const myToken = ++exitToken;
    clearExitTimers();
    transCanvas.style.display = 'block';
    const start = performance.now();
    const duration = 1700;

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
      if (p > 0.05) emitEarlyReveal();
      transCanvas.style.opacity = p > 0.68 ? String(Math.max(0, 1 - (p - 0.68) / 0.32)) : '1';
      const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const edgeX = cw * 1.32 - ease * cw * 2.04;
      const waveAmp = 24 + Math.sin(p * Math.PI) * 58;
      const phase = p * 3.2;
      const pts = buildWaveEdge(edgeX, waveAmp, phase);

      transCtx.clearRect(0, 0, cw, ch);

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

      transCtx.save();
      transCtx.beginPath();
      pts.forEach((pt, idx) => { if (idx === 0) transCtx.moveTo(pt.x, pt.y); else transCtx.lineTo(pt.x, pt.y); });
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
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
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
        const rx = ((idx - (text.length - 1) / 2) * 20).toFixed(0);
        const ry = seedOffset === 0 ? -36 : 36;
        return `<span class="word-char" style="--sx:${rx}px;--sy:${ry}px;--sz:-80px;transition-delay:${idx * 55}ms">${ch}</span>`;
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
    revealFired = false;
    document.body.classList.remove('hero-entering');
    hasPointerMoved = false;
    morphTarget = 0;
    morphVal = 0;
    inkDrops = [];
    openStartTime = performance.now();
    portalEl.style.opacity = '';
    portalEl.style.transition = '';
    spotX = 0;
    spotY = 0;
    portalEl.classList.remove('is-exiting', 'wordmark-ready', 'is-flashlight-idle', 'is-shaking');
    portalEl.classList.add('is-open');
    portalEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('intro-active');
    document.documentElement.style.overflow = 'hidden';
    if (glCanvas) glCanvas.style.visibility = 'visible';
    const shardLayer = document.getElementById('introShardLayer');
    if (shardLayer) { shardLayer.style.display = 'none'; shardLayer.innerHTML = ''; }
    const crackSvg = document.getElementById('introCrackSvg');
    if (crackSvg) { crackSvg.classList.remove('visible'); crackSvg.innerHTML = ''; }
    const silkLayer = document.getElementById('introSilkLayer');
    if (silkLayer) silkLayer.classList.remove('visible', 'peeling');
    const sideRail = document.getElementById('sideMenuRail');
    if (sideRail) sideRail.classList.remove('open');
    const sideGrip = document.getElementById('sideRailGrip');
    if (sideGrip) sideGrip.setAttribute('aria-expanded', 'false');
    const sideDrawer = document.getElementById('sideGlassDrawer');
    if (sideDrawer) sideDrawer.setAttribute('aria-hidden', 'true');
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenu) mobileMenu.classList.remove('open');
    const hamburger = document.getElementById('hamburger');
    if (hamburger) { hamburger.classList.remove('active'); hamburger.setAttribute('aria-expanded', 'false'); }
    if (transCanvas) {
      transCtx.clearRect(0, 0, cw, ch);
      transCanvas.style.display = 'none';
      transCanvas.style.opacity = '';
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
    glCanvas = document.getElementById('intro3dCanvas');
    canvas2d = document.getElementById('introPortraitCanvas');
    inkLayerCanvas = document.getElementById('introInkMaskCanvas');
    transCanvas = document.getElementById('introTransitionCanvas');
    lockupEl = document.getElementById('introWordmarkLockup');
    rimAuraEl = document.getElementById('introRimAura');
    spotLayerEl = document.getElementById('introGlobalSpotlight');
    focusPillEl = document.getElementById('introFocusWordPill');
    railEl = document.getElementById('introEffectsRail');
    railGrip = document.getElementById('introRailGrip');
    if (!portalEl || !bgCanvas || !mosaicCanvas || !canvas2d || !inkLayerCanvas || !transCanvas) return;

    bgCtx = bgCanvas.getContext('2d');
    mosaicCtx = mosaicCanvas.getContext('2d');
    ctx2d = canvas2d.getContext('2d');
    inkLayerCtx = inkLayerCanvas.getContext('2d');
    transCtx = transCanvas.getContext('2d');

    avatarImg = new Image();
    avatarImg.crossOrigin = 'anonymous';
    avatarImg.src = 'image.png';
    avatarImg.onload = () => {
      avatarReady = true;
      preparePortraitSprite();
      if (!threeOk) buildThreeScene();
      updateCameraFraming();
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
          inkDrops.push({ x: e.clientX, y: e.clientY, maxR: cw < 640 ? 68 : 98, born: now, seed: Math.random() * 10 });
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
      } else if (activeMode === 'sculpture') {
        // Click smoothly morphs between crisp sculpted 3D Face Model <-> fine holographic 3D point cloud!
        const distToFace = Math.hypot(e.clientX - imgDrawRect.cx, e.clientY - imgDrawRect.cy);
        if (distToFace < imgDrawRect.size * 0.58) {
          morphTarget = morphTarget > 0.5 ? 0 : 1;
        }
      }
    });

    portalEl.addEventListener('dblclick', (e) => {
      if (e.target && e.target.closest('#introEffectsRail, button, a')) return;
      triggerEnter(e);
    });

    // Scroll down or swipe up on intro smoothly triggers reveal transition (guarded against load jitter!)
    let touchStartY = null;
    portalEl.addEventListener('wheel', (e) => {
      if (!isOpen || isExiting) return;
      if (performance.now() - openStartTime < 1000) return;
      if (e.target && e.target.closest('#introEffectsRail')) return;
      if (Math.abs(e.deltaY) > 48) {
        triggerEnter(e);
      }
    }, { passive: true });
    portalEl.addEventListener('touchstart', (e) => {
      if (e.target && e.target.closest('#introEffectsRail, button, a')) return;
      touchStartY = e.touches && e.touches[0] ? e.touches[0].clientY : null;
    }, { passive: true });
    portalEl.addEventListener('touchmove', (e) => {
      if (!isOpen || isExiting || touchStartY === null) return;
      if (performance.now() - openStartTime < 800) return;
      if (e.touches && e.touches[0] && Math.abs(touchStartY - e.touches[0].clientY) > 64) {
        touchStartY = null;
        triggerEnter();
      }
    }, { passive: true });

    // Right-Edge Semi-Circle Radial Arc Menu (full top-to-bottom rotary scroll + spotlight hover + instant close outside!)
    if (railEl && railGrip) {
      const arcMenu = document.getElementById('introArcMenu');
      const arcItems = document.getElementById('introArcItems');
      const arcNodes = arcItems ? Array.from(arcItems.querySelectorAll('.intro-arc-node')) : [];
      let rScrollIdx = Math.floor((arcNodes.length - 1) / 2);
      let rSnapTimer = null;
      let rInvokeTimer = null;
      let rAutoArmed = false;

      const clearRightTimers = () => {
        if (rSnapTimer) { clearTimeout(rSnapTimer); rSnapTimer = null; }
        if (rInvokeTimer) { clearTimeout(rInvokeTimer); rInvokeTimer = null; }
        arcNodes.forEach((n) => n.classList.remove('is-invoking'));
      };

      const layoutRightArc = () => {
        if (!arcNodes.length) return;
        const isMob = window.innerWidth < 640;
        const rx = isMob ? 128 : 206;
        const maxY = isMob ? 200 : 250;
        const stepY = isMob ? 48 : 56;
        arcNodes.forEach((el, idx) => {
          const offset = idx - rScrollIdx;
          const ty = offset * stepY;
          const clampedVis = Math.abs(ty) <= maxY;
          const normY = Math.min(1, Math.abs(ty) / (maxY + 26));
          const tx = -(28 + Math.sqrt(Math.max(0.02, 1 - normY * normY)) * (rx - 28));
          const scale = Math.max(0.80, 1.05 - normY * 0.24);
          const op = clampedVis ? Math.max(0.32, 1 - normY * 0.62) : 0;

          el.style.setProperty('--rarc-x', `${tx.toFixed(1)}px`);
          el.style.setProperty('--rarc-y', `${ty.toFixed(1)}px`);
          el.style.setProperty('--rarc-scale', scale.toFixed(3));
          el.style.setProperty('--rarc-op', op.toFixed(3));
          el.classList.toggle('is-center', Math.abs(offset) < 0.45);
          el.style.visibility = clampedVis ? 'visible' : 'hidden';
        });
      };
      layoutRightArc();
      window.addEventListener('resize', layoutRightArc);

      // Scroll-and-stop rotary dial: snapping + auto-invoking the settled item cleanly!
      window.addEventListener('wheel', (e) => {
        if (!isOpen || isExiting || !railEl.classList.contains('open')) return;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const hitR = vw < 640 ? 285 : 365;
        if (Math.hypot(vw - e.clientX, e.clientY - vh * 0.5) <= hitR) {
          e.preventDefault();
          e.stopPropagation();
          clearRightTimers();
          rAutoArmed = true;
          rScrollIdx = Math.max(0, Math.min(arcNodes.length - 1, rScrollIdx + (e.deltaY > 0 ? 0.65 : -0.65)));
          layoutRightArc();

          rSnapTimer = setTimeout(() => {
            if (!isOpen || isExiting || !railEl.classList.contains('open') || !rAutoArmed) return;
            const targetIdx = Math.max(0, Math.min(arcNodes.length - 1, Math.round(rScrollIdx)));
            rScrollIdx = targetIdx;
            layoutRightArc();
            const targetNode = arcNodes[targetIdx];
            if (!targetNode) return;
            const isFx = targetNode.hasAttribute('data-intro-fx');
            targetNode.classList.add('is-invoking');
            targetNode.style.setProperty('--invoke-ms', isFx ? '860ms' : '560ms');
            rInvokeTimer = setTimeout(() => {
              targetNode.classList.remove('is-invoking');
              rAutoArmed = false;
              if (!isOpen || isExiting || !railEl.classList.contains('open')) return;
              targetNode.click();
            }, isFx ? 860 : 560);
          }, 150);
        }
      }, { passive: false, capture: true });

      const setRailOpen = (open) => {
        if (!open) { clearRightTimers(); rAutoArmed = false; }
        if (open) layoutRightArc();
        railEl.classList.toggle('open', open);
        railGrip.setAttribute('aria-expanded', String(open));
      };

      railGrip.addEventListener('pointerenter', () => setRailOpen(true));
      document.addEventListener('pointermove', (e) => {
        if (!isOpen || isExiting || !railEl.classList.contains('open')) return;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const hitR = vw < 640 ? 285 : 360;
        const dist = Math.hypot(vw - e.clientX, e.clientY - vh * 0.5);
        if (dist > hitR) setRailOpen(false);
      }, { passive: true });
      railGrip.addEventListener('click', (e) => {
        e.stopPropagation();
        setRailOpen(!railEl.classList.contains('open'));
      });
    }

    document.querySelectorAll('[data-intro-mode]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        activeMode = b.getAttribute('data-intro-mode') || 'sculpture';
        if (activeMode === 'flashlight') hasPointerMoved = false;
        if (activeMode === 'sculpture') morphTarget = 0;
        if (focusPillEl) focusPillEl.classList.remove('visible');
        syncButtons();
      });
    });

    document.querySelectorAll('[data-intro-fx]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        triggerEnter({ clientX: cw / 2, clientY: ch / 2 }, b.getAttribute('data-intro-fx') || 'burn');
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
    const navEntry = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
    const isReload = Boolean(navEntry && navEntry.type === 'reload');
    const shouldSkip = params.get('skipIntro') === '1' || (!isReload && window.location.hash && window.location.hash !== '#hero');
    if (shouldSkip) {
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
