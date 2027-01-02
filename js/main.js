/* ================================================================
   HARSHIT MISHRA — MAIN PORTFOLIO ENGINE
   Midnight Blue + Light Mode • Physical 3D Spring ID Card & Dot Dissolve
   Verified Projects & Case Studies • Accessible Modals & Honest Contact
   ================================================================ */

const PORTFOLIO_URLS = {
  liveSite: 'https://personal-portfolio-website-26gf.vercel.app/',
  email: 'harshitmishra1208@gmail.com'
};

document.addEventListener('DOMContentLoaded', () => {
  initScrollProgress();
  initNavbar();
  initSmoothAnchorScroll();
  initSideHoverMenu();
  initMobileMenu();
  initThemeToggle();
  initImageSkeletons();
  // Defer heavy background WebGL until idle so first paint is instant
  const startBg3D = () => initFullPageSpace3D();
  if (typeof requestIdleCallback === 'function') requestIdleCallback(startBg3D, { timeout: 500 });
  else setTimeout(startBg3D, 120);
  initPhysical3DIDCard();
  initCardBreakoutModal();
  initRevealAnimations();
  renderEducation();
  renderSkills();
  initSkillModal();
  renderProjects();
  renderCaseStudies();
  initCaseStudyModal();
  renderCertificates();
  initCertificateModal();
  initResumeModal();
  initInteractive3DCardTilt();
  initContactForm();
});

function isLightThemeActive() {
  return document.documentElement.getAttribute('data-theme') === 'light' || document.body.classList.contains('light-theme');
}

function isReducedMotionPreferred() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

/* ----------------------------------------------------------------
   1. SCROLL PROGRESS INDICATOR
   ---------------------------------------------------------------- */
function initScrollProgress() {
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  }, { passive: true });
}

/* ----------------------------------------------------------------
   2. NAVIGATION SCROLLSPY, CAPSULE GLIDER & SMART HIDE-ON-SCROLL-DOWN
   ---------------------------------------------------------------- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const capsule = document.getElementById('navCapsule');
  const glider = document.getElementById('navActiveGlider');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  if (!navbar) return;

  function moveGliderTo(linkEl) {
    if (!glider || !capsule || !linkEl) return;
    const capRect = capsule.getBoundingClientRect();
    if (capRect.width <= 0) return;
    const linkRect = linkEl.getBoundingClientRect();
    const offsetX = linkRect.left - capRect.left - 4;
    glider.style.width = `${linkRect.width}px`;
    glider.style.transform = `translateX(${offsetX}px)`;
    glider.style.opacity = '1';
  }

  const syncInitialGlider = () => {
    const active = capsule ? capsule.querySelector('.nav-link.active') : null;
    if (active) moveGliderTo(active);
  };
  syncInitialGlider();
  requestAnimationFrame(syncInitialGlider);
  window.addEventListener('load', syncInitialGlider);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncInitialGlider);
  }

  if (capsule) {
    navLinks.forEach((lnk) => {
      lnk.addEventListener('mouseenter', () => moveGliderTo(lnk));
    });
    capsule.addEventListener('mouseleave', () => {
      const active = capsule.querySelector('.nav-link.active');
      if (active) moveGliderTo(active);
    });
    window.addEventListener('resize', () => {
      const active = capsule.querySelector('.nav-link.active');
      if (active) moveGliderTo(active);
    });
  }

  let lastScrollY = window.scrollY;

  window.addEventListener('scroll', () => {
    const currentY = window.scrollY;
    navbar.classList.toggle('scrolled', currentY > 36);

    const mobileMenu = document.getElementById('mobileMenu');
    const mobileOpen = mobileMenu && mobileMenu.classList.contains('open');
    const focusInNav = navbar.contains(document.activeElement);

    if (!mobileOpen && !focusInNav && currentY > 140 && currentY > lastScrollY + 6) {
      navbar.classList.add('nav-hidden');
    } else if (currentY < lastScrollY - 4 || currentY <= 80) {
      navbar.classList.remove('nav-hidden');
    }
    lastScrollY = currentY;

    let currentId = 'hero';
    sections.forEach(sec => {
      const top = sec.offsetTop - 130;
      const height = sec.offsetHeight;
      if (currentY >= top && currentY < top + height) {
        currentId = sec.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      const target = link.getAttribute('href');
      const isNowActive = target === `#${currentId}`;
      link.classList.toggle('active', isNowActive);
      if (isNowActive) moveGliderTo(link);
    });

    document.querySelectorAll('.side-link').forEach(slink => {
      slink.classList.toggle('active', slink.getAttribute('href') === `#${currentId}`);
    });
  }, { passive: true });
}

/* ----------------------------------------------------------------
   2A. SILKY SMOOTH EASED ANCHOR SCROLLING (Light 60fps Navigation Feel)
   ---------------------------------------------------------------- */
function initSmoothAnchorScroll() {
  if (isReducedMotionPreferred()) return;
  let scrollRaf = null;

  function cancelScroll() {
    if (scrollRaf) {
      cancelAnimationFrame(scrollRaf);
      scrollRaf = null;
    }
  }
  window.addEventListener('wheel', cancelScroll, { passive: true });
  window.addEventListener('touchstart', cancelScroll, { passive: true });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || link.hasAttribute('data-replay-intro')) return;
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (!target) return;

    e.preventDefault();
    cancelScroll();
    const startY = window.scrollY;
    const navOffset = hash === '#hero' ? 0 : 72;
    const targetY = Math.max(0, target.getBoundingClientRect().top + startY - navOffset);
    const dist = targetY - startY;
    if (Math.abs(dist) < 4) return;
    const duration = Math.min(720, Math.max(360, Math.abs(dist) * 0.42));
    const t0 = performance.now();

    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      // Smooth cubic ease-in-out for a calm, weightless glide
      const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, startY + dist * ease);
      if (p < 1) scrollRaf = requestAnimationFrame(step);
      else scrollRaf = null;
    }
    scrollRaf = requestAnimationFrame(step);
  });
}

/* ----------------------------------------------------------------
   2B. LEFT-EDGE SEMI-CIRCLE RADIAL ARC MENU (Hover / Wheel-Scrollable)
   ---------------------------------------------------------------- */
function initSideHoverMenu() {
  const rail = document.getElementById('sideMenuRail');
  const grip = document.getElementById('sideRailGrip');
  const drawer = document.getElementById('sideGlassDrawer');
  const arcContainer = document.getElementById('sideArcItems');
  if (!rail || !grip || !drawer) return;

  const nodes = arcContainer ? Array.from(arcContainer.querySelectorAll('.side-arc-node')) : [];
  let closeTimer = null;
  let snapTimer = null;
  let invokeTimer = null;
  let scrollArmed = false;
  let scrollIdx = Math.floor((nodes.length - 1) / 2);

  function clearDialTimers() {
    if (snapTimer) { clearTimeout(snapTimer); snapTimer = null; }
    if (invokeTimer) { clearTimeout(invokeTimer); invokeTimer = null; }
    nodes.forEach((n) => n.classList.remove('is-invoking'));
  }

  function scheduleDialInvoke() {
    clearDialTimers();
    if (!scrollArmed || !rail.classList.contains('open')) return;
    snapTimer = setTimeout(() => {
      if (!scrollArmed || !rail.classList.contains('open')) return;
      const targetIdx = Math.max(0, Math.min(nodes.length - 1, Math.round(scrollIdx)));
      scrollIdx = targetIdx;
      layoutArcNodes();
      const targetNode = nodes[targetIdx];
      if (!targetNode) return;
      const isExternal = targetNode.getAttribute('href') === 'ai-hub.html';
      const settleMs = isExternal ? 1050 : 660;
      targetNode.classList.add('is-invoking');
      targetNode.style.setProperty('--invoke-ms', `${settleMs}ms`);
      invokeTimer = setTimeout(() => {
        targetNode.classList.remove('is-invoking');
        scrollArmed = false;
        if (!rail.classList.contains('open')) return;
        targetNode.click();
      }, settleMs);
    }, 150);
  }

  function layoutArcNodes() {
    if (!nodes.length) return;
    const isMobile = window.innerWidth < 640;
    const isTablet = window.innerWidth < 1024;
    const radiusX = isMobile ? 128 : isTablet ? 182 : 212;
    const maxY = isMobile ? 215 : isTablet ? 255 : 272;
    const stepY = isMobile ? 42 : 48;

    nodes.forEach((el, idx) => {
      const offset = idx - scrollIdx;
      const ty = offset * stepY;
      const clampedVis = Math.abs(ty) <= maxY;
      const normY = Math.min(1, Math.abs(ty) / (maxY + 24));
      const tx = 28 + Math.sqrt(Math.max(0.02, 1 - normY * normY)) * (radiusX - 28);
      const scale = Math.max(0.80, 1.05 - normY * 0.24);
      const op = clampedVis ? Math.max(0.32, 1 - normY * 0.62) : 0;

      el.style.setProperty('--arc-x', `${tx.toFixed(1)}px`);
      el.style.setProperty('--arc-y', `${ty.toFixed(1)}px`);
      el.style.setProperty('--arc-scale', scale.toFixed(3));
      el.style.setProperty('--arc-op', op.toFixed(3));
      el.style.setProperty('--arc-delay', '0ms');
      el.classList.toggle('is-center', Math.abs(offset) < 0.45);
      el.style.visibility = clampedVis ? 'visible' : 'hidden';
    });
  }

  function setOpen(open) {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    if (!open) {
      clearDialTimers();
      scrollArmed = false;
    }
    if (open) layoutArcNodes();
    rail.classList.toggle('open', open);
    grip.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  layoutArcNodes();
  window.addEventListener('resize', layoutArcNodes);

  // Geometric semicircle hit-zone: stays OPEN anywhere inside the arc, closes INSTANTLY outside!
  grip.addEventListener('pointerenter', () => setOpen(true));
  document.addEventListener('pointermove', (e) => {
    if (!rail.classList.contains('open')) return;
    const vh = window.innerHeight;
    const hitR = window.innerWidth < 640 ? 285 : 360;
    const dist = Math.hypot(e.clientX, e.clientY - vh * 0.5);
    if (dist > hitR) setOpen(false);
  }, { passive: true });

  // Full top-to-bottom rotary wheel scrolling across ALL semicircle items (Intro -> AI Hub)
  window.addEventListener('wheel', (e) => {
    if (!rail.classList.contains('open')) return;
    const vh = window.innerHeight;
    const hitR = window.innerWidth < 640 ? 285 : 365;
    if (Math.hypot(e.clientX, e.clientY - vh * 0.5) <= hitR) {
      e.preventDefault();
      e.stopPropagation();
      scrollArmed = true;
      const delta = e.deltaY > 0 ? 0.65 : -0.65;
      scrollIdx = Math.max(0, Math.min(nodes.length - 1, scrollIdx + delta));
      layoutArcNodes();
      scheduleDialInvoke();
    }
  }, { passive: false, capture: true });

  // Touch swipe rotation on mobile/tablet
  let arcTouchY = null;
  drawer.addEventListener('touchstart', (e) => {
    arcTouchY = e.touches && e.touches[0] ? e.touches[0].clientY : null;
  }, { passive: true });
  drawer.addEventListener('touchmove', (e) => {
    if (!rail.classList.contains('open') || arcTouchY === null) return;
    const y = e.touches && e.touches[0] ? e.touches[0].clientY : arcTouchY;
    const dy = arcTouchY - y;
    if (Math.abs(dy) > 10) {
      scrollArmed = true;
      scrollIdx = Math.max(0, Math.min(nodes.length - 1, scrollIdx + dy * 0.025));
      arcTouchY = y;
      layoutArcNodes();
      scheduleDialInvoke();
    }
  }, { passive: true });

  grip.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!rail.classList.contains('open'));
  });

  drawer.querySelectorAll('a, button').forEach((el) => {
    el.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('click', (e) => {
    if (!rail.contains(e.target)) setOpen(false);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && rail.classList.contains('open')) {
      setOpen(false);
      grip.focus();
    }
  });
}

/* ----------------------------------------------------------------
   2C. UNIVERSAL IMAGE SKELETON SHIMMER LOADER
   ---------------------------------------------------------------- */
function initImageSkeletons() {
  function attach(el) {
    if (!el || el.dataset.skelBound === '1' || el.classList.contains('cert-stage-asset')) return;
    el.dataset.skelBound = '1';
    const parent = el.parentElement;
    const isFrame = el.tagName === 'IFRAME';

    const markLoaded = () => {
      el.classList.add('is-loaded');
      el.classList.remove('is-skeleton-loading');
      if (parent && parent.classList.contains('img-skeleton-active')) {
        parent.classList.remove('img-skeleton-active');
      }
    };

    if (!isFrame && el.complete && el.naturalWidth > 0) {
      markLoaded();
      return;
    }

    el.classList.add('has-skeleton', 'is-skeleton-loading');
    if (parent) parent.classList.add('img-skeleton-active');
    el.addEventListener('load', markLoaded, { once: true });
    el.addEventListener('error', markLoaded, { once: true });
    if (isFrame) setTimeout(markLoaded, 2600);
  }

  document.querySelectorAll('img, iframe').forEach(attach);

  if (typeof MutationObserver !== 'undefined') {
    const obs = new MutationObserver((mutations) => {
      mutations.forEach((m) => {
        m.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return;
          if (node.tagName === 'IMG' || node.tagName === 'IFRAME') attach(node);
          else if (node.querySelectorAll) node.querySelectorAll('img, iframe').forEach(attach);
        });
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }
}

/* ----------------------------------------------------------------
   3. MOBILE DRAWER MENU (Escape Close & Focus Restoration)
   ---------------------------------------------------------------- */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-link');
  if (!hamburger || !mobileMenu) return;

  function setMenuOpen(open) {
    mobileMenu.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      const firstLink = mobileMenu.querySelector('a');
      if (firstLink) firstLink.focus();
    }
  }

  hamburger.addEventListener('click', () => {
    setMenuOpen(!mobileMenu.classList.contains('open'));
  });

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
      setMenuOpen(false);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      setMenuOpen(false);
      hamburger.focus();
    }
  });
}

/* ----------------------------------------------------------------
   4. THEME TOGGLE (System First -> Remembered Manual Choice -> 3D Sync)
   ---------------------------------------------------------------- */
function initThemeToggle() {
  const toggle = document.getElementById('themeToggle');
  const sunIcon = document.getElementById('themeIconSun');
  const moonIcon = document.getElementById('themeIconMoon');

  function applyTheme(theme, persist = false) {
    const isLight = theme === 'light';
    if (persist) document.documentElement.classList.add('theme-switching');
    document.documentElement.setAttribute('data-theme', theme);
    document.body.classList.toggle('light-theme', isLight);

    if (sunIcon && moonIcon) {
      sunIcon.style.display = isLight ? 'none' : 'block';
      moonIcon.style.display = isLight ? 'block' : 'none';
    }
    if (toggle) {
      toggle.setAttribute('aria-pressed', isLight ? 'true' : 'false');
    }
    if (persist) {
      try { localStorage.setItem('harshit_portfolio_theme', theme); } catch (e) { }
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.documentElement.classList.remove('theme-switching');
        });
      });
    }
    window.dispatchEvent(new CustomEvent('portfolio-theme-change', { detail: { theme, isLight } }));
  }

  // Sync initial UI state set by early head script
  const initialTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(initialTheme, false);

  // Follow system preference dynamically ONLY if visitor has not saved a manual override
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onSystemChange = (e) => {
      try {
        if (!localStorage.getItem('harshit_portfolio_theme')) {
          applyTheme(e.matches ? 'light' : 'dark', false);
        }
      } catch (err) { }
    };
    if (mq.addEventListener) mq.addEventListener('change', onSystemChange);
  }

  if (toggle) {
    toggle.addEventListener('click', () => {
      const nextTheme = isLightThemeActive() ? 'dark' : 'light';
      applyTheme(nextTheme, true);
    });
  }
}

/* ----------------------------------------------------------------
   5. ARCHITECTURAL 3D DEPTH STAGE & SCROLL CAMERA (Theme-Aware & Throttled)
   ---------------------------------------------------------------- */
function initFullPageSpace3D() {
  const canvas = document.getElementById('webglCanvas');
  if (!canvas || typeof THREE === 'undefined' || isReducedMotionPreferred()) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 6, 108);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
  } catch (e) {
    return;
  }

  const isLightInit = isLightThemeActive();
  const fx = window.PortfolioStudioFX;

  if (fx) fx.applyColorGrading(renderer, isLightInit);
  scene.fog = new THREE.FogExp2(isLightInit ? 0xf8fafc : 0x05080f, 0.0042);

  // Subtle 3D Architectural Perspective Horizon Grid
  const gridFloor = new THREE.GridHelper(340, 32, isLightInit ? 0x0284c7 : 0x38bdf8, isLightInit ? 0x94a3b8 : 0x1e293b);
  gridFloor.position.set(0, -32, -25);
  gridFloor.material.transparent = true;
  gridFloor.material.opacity = isLightInit ? 0.12 : 0.16;
  scene.add(gridFloor);

  // Asymmetric 3D Wireframe Geometric Landmarks for Spatial Depth
  const polyMat = new THREE.MeshBasicMaterial({
    color: isLightInit ? 0x0284c7 : 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: isLightInit ? 0.12 : 0.18
  });
  const polyNode = new THREE.Mesh(new THREE.IcosahedronGeometry(18, 1), polyMat);
  polyNode.position.set(46, 14, -44);
  scene.add(polyNode);

  const torusMat = new THREE.MeshBasicMaterial({
    color: isLightInit ? 0x64748b : 0x7dd3fc,
    wireframe: true,
    transparent: true,
    opacity: isLightInit ? 0.10 : 0.13
  });
  const torusNode = new THREE.Mesh(new THREE.TorusKnotGeometry(13, 2.8, 64, 10), torusMat);
  torusNode.position.set(-50, -10, -56);
  scene.add(torusNode);

  const horizonRingMat = new THREE.MeshBasicMaterial({
    color: isLightInit ? 0x0284c7 : 0x38bdf8,
    transparent: true,
    opacity: isLightInit ? 0.11 : 0.14
  });
  const horizonRing = new THREE.Mesh(new THREE.TorusGeometry(36, 0.22, 12, 96), horizonRingMat);
  horizonRing.position.set(0, -4, -38);
  horizonRing.rotation.x = Math.PI / 2.25;
  scene.add(horizonRing);

  // Calibrated 3D Particle Field
  const starCount = window.innerWidth < 768 ? 280 : 540;
  const starGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 380;
    positions[i + 1] = (Math.random() - 0.5) * 320;
    positions[i + 2] = (Math.random() - 0.5) * 260;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const starMat = new THREE.PointsMaterial({
    color: isLightInit ? 0x64748b : 0x7dd3fc,
    map: fx ? fx.createSoftSpriteTexture() : null,
    size: 2.8,
    transparent: true,
    depthWrite: false,
    opacity: isLightInit ? 0.34 : 0.56
  });

  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  function syncSpaceTheme(isLight) {
    if (fx) fx.applyColorGrading(renderer, isLight);
    if (scene.fog) scene.fog.color.setHex(isLight ? 0xf8fafc : 0x05080f);
    starMat.color.setHex(isLight ? 0x64748b : 0x7dd3fc);
    starMat.opacity = isLight ? 0.34 : 0.56;
    polyMat.color.setHex(isLight ? 0x0284c7 : 0x38bdf8);
    polyMat.opacity = isLight ? 0.12 : 0.18;
    torusMat.color.setHex(isLight ? 0x64748b : 0x7dd3fc);
    torusMat.opacity = isLight ? 0.10 : 0.13;
    horizonRingMat.color.setHex(isLight ? 0x0284c7 : 0x38bdf8);
    horizonRingMat.opacity = isLight ? 0.11 : 0.14;
    gridFloor.material.opacity = isLight ? 0.12 : 0.16;
  }

  window.addEventListener('portfolio-theme-change', (e) => {
    syncSpaceTheme(Boolean(e.detail && e.detail.isLight));
  });

  let ptrX = 0;
  let ptrY = 0;
  window.addEventListener('pointermove', (e) => {
    ptrX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    ptrY = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
  }, { passive: true });

  let rafId = null;
  const clock = new THREE.Clock();

  function render() {
    if (document.hidden) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(render);
    const t = clock.getElapsedTime();
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const scrollProgress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);

    // Smooth Scroll-Driven & Pointer-Parallax 3D Camera Motion
    const targetCamX = ptrX * 4.5;
    const targetCamY = 6 - scrollProgress * 14 - ptrY * 3.0;
    const targetCamZ = 108 - scrollProgress * 32;
    camera.position.x += (targetCamX - camera.position.x) * 0.05;
    camera.position.y += (targetCamY - camera.position.y) * 0.05;
    camera.position.z += (targetCamZ - camera.position.z) * 0.05;
    camera.lookAt(0, -scrollProgress * 6, -32);

    polyNode.rotation.x = t * 0.14 + scrollProgress * 1.6;
    polyNode.rotation.y = t * 0.22;
    torusNode.rotation.x = t * 0.11 - scrollProgress * 1.4;
    torusNode.rotation.y = -t * 0.17;
    horizonRing.rotation.z = t * 0.08 + scrollProgress * 2.2;
    gridFloor.position.z = -25 + ((scrollProgress * 32) % 10.6);

    starField.rotation.y = t * 0.012 + ptrX * 0.04;
    starField.rotation.x = t * 0.005 + scrollProgress * 0.25;
    renderer.render(scene, camera);
  }
  render();

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !rafId) render();
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

/* ----------------------------------------------------------------
   6. GENUINE PHYSICAL 3D ID CARD (Spring Drag, Theme Sync & Breakout)
   ---------------------------------------------------------------- */
let openBreakoutWithOptions = () => { };

function initPhysical3DIDCard() {
  const stage = document.getElementById('idCardStage');
  const fallback = document.getElementById('idCardFallback');
  const resetBtn = document.getElementById('cardResetBtn');
  const flipBtn = document.getElementById('cardFlipBtn');
  const dotModeBtn = document.getElementById('cardDotModeBtn');
  const tiltSensorBtn = document.getElementById('cardTiltSensorBtn');
  const hintText = document.getElementById('cardHintText');

  if (!stage) return;

  if (dotModeBtn) {
    dotModeBtn.addEventListener('click', () => {
      openBreakoutWithOptions({ dotMode: true });
    });
  }

  if (typeof THREE === 'undefined') {
    if (fallback) fallback.style.display = 'flex';
    return;
  }

  let width = stage.clientWidth || 380;
  let height = stage.clientHeight || 500;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
  camera.position.set(0, 0.08, 4.9);

  let renderer;
  const fx = window.PortfolioStudioFX;
  const isLightInit = isLightThemeActive();

  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    if (fx) fx.applyColorGrading(renderer, isLightInit);
    stage.insertBefore(renderer.domElement, stage.firstChild);
    if (fallback) fallback.style.display = 'none';
  } catch (e) {
    if (fallback) fallback.style.display = 'flex';
    return;
  }

  // Procedural Studio HDRI Environment & Deep Obsidian Fog
  let envTexture = fx ? fx.createStudioEnvironment(renderer, isLightInit) : null;
  if (envTexture) scene.environment = envTexture;
  scene.fog = new THREE.FogExp2(isLightInit ? 0xf8fafc : 0x05080f, 0.036);

  // Calibrated Studio Lighting (Preserves Rich Dark Obsidian Contrast & Razor-Sharp Light Ink)
  const ambientLight = new THREE.AmbientLight(0xffffff, isLightInit ? 0.42 : 0.34);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xfffaf0, isLightInit ? 0.62 : 0.94);
  keyLight.position.set(2.8, 4.2, 3.4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 14;
  keyLight.shadow.camera.left = -2.4;
  keyLight.shadow.camera.right = 2.4;
  keyLight.shadow.camera.top = 2.6;
  keyLight.shadow.camera.bottom = -2.6;
  keyLight.shadow.radius = 4.5;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(isLightInit ? 0x0284c7 : 0x38bdf8, isLightInit ? 0.38 : 0.68);
  rimLight.position.set(-3.2, 2.2, -2.6);
  scene.add(rimLight);

  const hemiFill = new THREE.HemisphereLight(0xfffcf5, 0x05080f, isLightInit ? 0.20 : 0.30);
  scene.add(hemiFill);

  // Overhead Volumetric Spotlight Cone behind card depth so face & skin contrast stay crisp
  const volBeam = fx
    ? fx.createVolumetricCone({ radiusTop: 0.24, radiusBot: 1.65, height: 3.2, color: isLightInit ? 0x0284c7 : 0x38bdf8, opacity: isLightInit ? 0.032 : 0.058 })
    : null;
  if (volBeam) {
    volBeam.mesh.position.set(0, 0.38, -1.15);
    volBeam.mesh.renderOrder = 0;
    scene.add(volBeam.mesh);
  }

  const pCount = 44;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const ang = (i / pCount) * Math.PI * 2;
    const rad = 1.28 + (i % 5) * 0.22;
    pPos[i * 3] = Math.cos(ang) * rad;
    pPos[i * 3 + 1] = ((i % 9) - 4) * 0.32;
    pPos[i * 3 + 2] = Math.sin(ang) * rad * 0.7;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: isLightInit ? 0x0284c7 : 0x7dd3fc,
    map: fx ? fx.createSoftSpriteTexture() : null,
    size: 0.09,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: isLightInit ? 0.32 : 0.56
  });
  const cardParticles = new THREE.Points(pGeo, pMat);
  scene.add(cardParticles);

  // Real-Time Planar Reflection Floor + Soft Shadow Receiver
  const FLOOR_Y = -1.36;
  const mirrorFloor = fx
    ? fx.createPlanarMirrorFloor(renderer, camera, {
      floorY: FLOOR_Y,
      radius: 2.2,
      resolution: 512,
      isLight: isLightInit,
      lookTarget: new THREE.Vector3(0, 0, 0)
    })
    : null;
  if (mirrorFloor) {
    scene.add(mirrorFloor.floorMesh);
    scene.add(mirrorFloor.shadowMesh);
  }

  // Soft Fallback Shadow Disc if Mirror Unavailable
  const sCanvas = document.createElement('canvas');
  sCanvas.width = 256;
  sCanvas.height = 128;
  const sCtx = sCanvas.getContext('2d');
  const sGrad = sCtx.createRadialGradient(128, 64, 8, 128, 64, 118);
  sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.48)');
  sGrad.addColorStop(0.6, 'rgba(0, 0, 0, 0.14)');
  sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 256, 128);

  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 0.88),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(sCanvas),
      transparent: true,
      opacity: mirrorFloor ? 0.22 : 0.58,
      depthWrite: false
    })
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, FLOOR_Y + 0.008, 0);
  scene.add(shadowMesh);

  // Physical ID Card Assembly
  const cardPivot = new THREE.Group();
  scene.add(cardPivot);

  const cardW = 1.62;
  const cardH = 2.40;
  const cardR = 0.11;
  const cardDepth = 0.088;

  const shape = new THREE.Shape();
  shape.moveTo(-cardW / 2 + cardR, cardH / 2);
  shape.lineTo(cardW / 2 - cardR, cardH / 2);
  shape.quadraticCurveTo(cardW / 2, cardH / 2, cardW / 2, cardH / 2 - cardR);
  shape.lineTo(cardW / 2, -cardH / 2 + cardR);
  shape.quadraticCurveTo(cardW / 2, -cardH / 2, cardW / 2 - cardR, -cardH / 2);
  shape.lineTo(-cardW / 2 + cardR, -cardH / 2);
  shape.quadraticCurveTo(-cardW / 2, -cardH / 2, -cardW / 2, -cardH / 2 + cardR);
  shape.lineTo(-cardW / 2, cardH / 2 - cardR);
  shape.quadraticCurveTo(-cardW / 2, cardH / 2, -cardW / 2 + cardR, cardH / 2);

  const chassisGeo = new THREE.ExtrudeGeometry(shape, {
    depth: cardDepth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.022,
    bevelThickness: 0.022,
    curveSegments: 20
  });
  chassisGeo.center();

  const chassisMat = new THREE.MeshPhysicalMaterial({
    color: isLightInit ? 0x94a3b8 : 0x1e2430,
    metalness: 0.86,
    roughness: 0.24,
    clearcoat: 0.82,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.88
  });
  const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat);
  chassisMesh.castShadow = true;
  chassisMesh.receiveShadow = true;
  cardPivot.add(chassisMesh);

  // Top metallic lanyard slot detail (Brushed Titanium PBR)
  const claspMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    metalness: 0.94,
    roughness: 0.16,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.45
  });
  const claspRing = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.075, 0.13), claspMat);
  claspRing.position.set(0, cardH / 2 + 0.015, 0);
  claspRing.castShadow = true;
  cardPivot.add(claspRing);

  // Raised Hollow 3D Portrait Photo Frame & Faithful Studio Portrait Plate
  const pFrameW = 0.595;
  const pFrameH = 0.595;
  const pFrameCenterY = 0.45;
  const barThick = 0.022;
  const barZ = cardDepth / 2 + 0.028;

  const topBar = new THREE.Mesh(new THREE.BoxGeometry(pFrameW + barThick * 2, barThick, 0.018), claspMat);
  topBar.position.set(0, pFrameCenterY + pFrameH / 2 + barThick / 2, barZ);
  cardPivot.add(topBar);

  const botBar = new THREE.Mesh(new THREE.BoxGeometry(pFrameW + barThick * 2, barThick, 0.018), claspMat);
  botBar.position.set(0, pFrameCenterY - pFrameH / 2 - barThick / 2, barZ);
  cardPivot.add(botBar);

  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(barThick, pFrameH, 0.018), claspMat);
  leftBar.position.set(-(pFrameW / 2 + barThick / 2), pFrameCenterY, barZ);
  cardPivot.add(leftBar);

  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(barThick, pFrameH, 0.018), claspMat);
  rightBar.position.set(pFrameW / 2 + barThick / 2, pFrameCenterY, barZ);
  cardPivot.add(rightBar);

  // Dedicated Crisp Portrait Photo Canvas (Zero Blue HDRI Wash)
  const portraitCanvas = document.createElement('canvas');
  portraitCanvas.width = 512;
  portraitCanvas.height = 512;
  const pCtx = portraitCanvas.getContext('2d');
  const portraitTex = new THREE.CanvasTexture(portraitCanvas);
  portraitTex.anisotropy = 8;
  if ('sRGBEncoding' in THREE) portraitTex.encoding = THREE.sRGBEncoding;

  const portraitMat = new THREE.MeshStandardMaterial({
    map: portraitTex,
    roughness: 0.72,
    metalness: 0.0,
    envMapIntensity: 0.04
  });
  const portraitMesh = new THREE.Mesh(new THREE.PlaneGeometry(pFrameW - 0.012, pFrameH - 0.012), portraitMat);
  portraitMesh.position.set(0, pFrameCenterY, cardDepth / 2 + 0.029);
  cardPivot.add(portraitMesh);

  // Raised Physical Brushed Gold 3D EMV Smart Chip
  const emvChipMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    metalness: 0.96,
    roughness: 0.20,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.5
  });
  const emvChipMesh = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.145, 0.016), emvChipMat);
  emvChipMesh.position.set(-0.525, -0.575, cardDepth / 2 + 0.028);
  emvChipMesh.castShadow = true;
  cardPivot.add(emvChipMesh);

  // Ultra-clear edge glaze (zero milky veil over portrait skin tones)
  const glassCoverMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: isLightInit ? 0.02 : 0.032,
    roughness: 0.08,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 0.65,
    envMapIntensity: isLightInit ? 0.22 : 0.34,
    depthWrite: false
  });
  const glassCover = new THREE.Mesh(new THREE.PlaneGeometry(pFrameW, pFrameH), glassCoverMat);
  glassCover.position.set(0, pFrameCenterY, cardDepth / 2 + 0.038);
  cardPivot.add(glassCover);

  // Architectural 3D Gyroscopic Orbital Rings Around Card (PBR Clearcoat)
  const gyroGroup = new THREE.Group();
  scene.add(gyroGroup);

  const gyroMat1 = new THREE.MeshPhysicalMaterial({
    color: isLightInit ? 0x0284c7 : 0x38bdf8,
    metalness: 0.78,
    roughness: 0.22,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.3,
    transparent: true,
    opacity: isLightInit ? 0.38 : 0.46
  });
  const gyroRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.011, 14, 84), gyroMat1);
  gyroRing1.rotation.set(1.18, 0.34, 0);
  gyroRing1.castShadow = true;
  gyroGroup.add(gyroRing1);

  const gyroMat2 = new THREE.MeshPhysicalMaterial({
    color: isLightInit ? 0x64748b : 0x94a3b8,
    metalness: 0.84,
    roughness: 0.22,
    clearcoat: 0.85,
    envMapIntensity: 1.25,
    transparent: true,
    opacity: isLightInit ? 0.28 : 0.34
  });
  const gyroRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.70, 0.008, 12, 84), gyroMat2);
  gyroRing2.rotation.set(0.95, -0.46, 0);
  gyroGroup.add(gyroRing2);

  const satNodeGeo = new THREE.OctahedronGeometry(0.055, 0);
  const satNode1 = new THREE.Mesh(satNodeGeo, gyroMat1);
  satNode1.position.set(1.70, 0, 0);
  gyroRing2.add(satNode1);
  const satNode2 = new THREE.Mesh(satNodeGeo, gyroMat1);
  satNode2.position.set(-1.70, 0, 0);
  gyroRing2.add(satNode2);

  // High-Definition Printed Front & Back Canvas Plates
  const frontCanvas = document.createElement('canvas');
  frontCanvas.width = 1024;
  frontCanvas.height = 1520;
  const fCtx = frontCanvas.getContext('2d');
  const frontTex = new THREE.CanvasTexture(frontCanvas);
  frontTex.anisotropy = 8;

  const backCanvas = document.createElement('canvas');
  backCanvas.width = 1024;
  backCanvas.height = 1520;
  const bCtx = backCanvas.getContext('2d');
  const backTex = new THREE.CanvasTexture(backCanvas);
  backTex.anisotropy = 8;

  const faceGeo = new THREE.PlaneGeometry(cardW - 0.04, cardH - 0.04);
  const frontFaceMat = new THREE.MeshPhysicalMaterial({
    map: frontTex,
    roughness: isLightInit ? 0.90 : 0.88,
    metalness: 0.0,
    clearcoat: 0.04,
    clearcoatRoughness: 0.42,
    envMapIntensity: 0.04
  });
  const frontMesh = new THREE.Mesh(faceGeo, frontFaceMat);
  frontMesh.position.z = cardDepth / 2 + 0.025;
  frontMesh.castShadow = true;
  frontMesh.receiveShadow = true;
  cardPivot.add(frontMesh);

  const backFaceMat = new THREE.MeshPhysicalMaterial({
    map: backTex,
    roughness: isLightInit ? 0.90 : 0.88,
    metalness: 0.0,
    clearcoat: 0.04,
    clearcoatRoughness: 0.42,
    envMapIntensity: 0.04
  });
  const backMesh = new THREE.Mesh(faceGeo, backFaceMat);
  backMesh.position.z = -(cardDepth / 2 + 0.025);
  backMesh.rotation.y = Math.PI;
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;
  cardPivot.add(backMesh);

  let loadedAvatar = null;

  function drawPortraitPlate(avatarImg, isLight) {
    pCtx.clearRect(0, 0, 512, 512);
    pCtx.fillStyle = isLight ? '#E2E8F0' : '#080D16';
    pCtx.fillRect(0, 0, 512, 512);
    if (avatarImg && avatarImg.complete && avatarImg.naturalWidth > 0) {
      const sw = avatarImg.naturalWidth;
      const sh = avatarImg.naturalHeight;
      const side = Math.min(sw, sh);
      const sx = (sw - side) / 2;
      const sy = Math.max(0, (sh - side) * 0.22);
      pCtx.drawImage(avatarImg, sx, sy, side, side, 0, 0, 512, 512);
      const vig = pCtx.createRadialGradient(256, 232, 130, 256, 256, 360);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(5,8,15,0.28)');
      pCtx.fillStyle = vig;
      pCtx.fillRect(0, 0, 512, 512);
    } else {
      pCtx.fillStyle = isLight ? '#090E17' : '#F8FAFC';
      pCtx.font = '600 132px "Space Grotesk", sans-serif';
      pCtx.textAlign = 'center';
      pCtx.fillText('HM', 256, 296);
    }
    portraitTex.needsUpdate = true;
  }

  function drawCardFaces(avatarImg) {
    const isLight = isLightThemeActive();
    drawPortraitPlate(avatarImg, isLight);
    const bgTop = isLight ? '#E6ECF4' : '#0B111C';
    const bgBot = isLight ? '#D3DCE8' : '#05080F';
    const strokeCol = isLight ? 'rgba(9, 14, 23, 0.32)' : 'rgba(248, 250, 252, 0.14)';
    const textMain = isLight ? '#090E17' : '#F8FAFC';
    const textSec = isLight ? '#1E293B' : '#A6B4C6';
    const textMute = isLight ? '#334155' : '#728298';
    const accent = isLight ? '#0369A1' : '#38BDF8';
    const boxFill = isLight ? '#F8FAFC' : '#101827';

    // ----- FRONT FACE -----
    const w = 1024;
    const h = 1520;
    fCtx.save();
    const gradF = fCtx.createLinearGradient(0, 0, 0, h);
    gradF.addColorStop(0, bgTop);
    gradF.addColorStop(1, bgBot);
    fCtx.fillStyle = gradF;
    fCtx.fillRect(0, 0, w, h);

    // Subtle Hairline Border
    fCtx.strokeStyle = strokeCol;
    fCtx.lineWidth = 3;
    fCtx.beginPath();
    fCtx.roundRect(28, 28, w - 56, h - 56, 44);
    fCtx.stroke();

    // Lanyard Slot Cutout Visual at Top
    fCtx.fillStyle = isLight ? '#E2E8F0' : '#050C16';
    fCtx.beginPath();
    fCtx.roundRect(w / 2 - 90, 56, 180, 22, 11);
    fCtx.fill();

    // Institution Header
    fCtx.textAlign = 'left';
    fCtx.fillStyle = accent;
    fCtx.font = '600 30px "Space Grotesk", sans-serif';
    fCtx.fillText('IIMT COLLEGE OF ENGINEERING', 72, 152);

    fCtx.fillStyle = textMute;
    fCtx.font = '500 21px "JetBrains Mono", monospace';
    fCtx.fillText('AKTU  |  DEPT. OF INFORMATION TECHNOLOGY', 72, 188);

    // Verified Status Dot & Label
    fCtx.fillStyle = '#10B981';
    fCtx.beginPath();
    fCtx.arc(834, 150, 7, 0, Math.PI * 2);
    fCtx.fill();
    fCtx.textAlign = 'right';
    fCtx.fillStyle = textSec;
    fCtx.font = '500 22px "JetBrains Mono", monospace';
    fCtx.fillText('VERIFIED', 952, 158);

    // Divider line
    fCtx.strokeStyle = strokeCol;
    fCtx.lineWidth = 2;
    fCtx.beginPath();
    fCtx.moveTo(72, 224);
    fCtx.lineTo(w - 72, 224);
    fCtx.stroke();

    // Official Portrait (Rounded Square Apple Studio Style)
    const imgSize = 380;
    const ix = (w - imgSize) / 2;
    const iy = 280;

    fCtx.save();
    fCtx.beginPath();
    fCtx.roundRect(ix, iy, imgSize, imgSize, 42);
    fCtx.clip();
    if (avatarImg && avatarImg.complete && avatarImg.naturalWidth > 0) {
      // Exact aspect-preserving center cover crop + studio contrast vignette
      const sw = avatarImg.naturalWidth;
      const sh = avatarImg.naturalHeight;
      const side = Math.min(sw, sh);
      const sx = (sw - side) / 2;
      const sy = Math.max(0, (sh - side) * 0.25);
      fCtx.drawImage(avatarImg, sx, sy, side, side, ix, iy, imgSize, imgSize);
      const vig = fCtx.createRadialGradient(w / 2, iy + imgSize * 0.46, imgSize * 0.28, w / 2, iy + imgSize * 0.5, imgSize * 0.7);
      vig.addColorStop(0, 'rgba(255,255,255,0)');
      vig.addColorStop(1, 'rgba(7,17,31,0.28)');
      fCtx.fillStyle = vig;
      fCtx.fillRect(ix, iy, imgSize, imgSize);
    } else {
      fCtx.fillStyle = boxFill;
      fCtx.fillRect(ix, iy, imgSize, imgSize);
      fCtx.fillStyle = textMain;
      fCtx.font = '600 112px sans-serif';
      fCtx.textAlign = 'center';
      fCtx.fillText('HM', w / 2, iy + 225);
    }
    fCtx.restore();

    fCtx.strokeStyle = strokeCol;
    fCtx.lineWidth = 3;
    fCtx.beginPath();
    fCtx.roundRect(ix, iy, imgSize, imgSize, 42);
    fCtx.stroke();

    // Name & Mixed Headline Role
    fCtx.textAlign = 'center';
    fCtx.fillStyle = textMain;
    fCtx.font = '600 66px "Space Grotesk", sans-serif';
    fCtx.fillText('Harshit Mishra', w / 2, 765);

    fCtx.fillStyle = accent;
    fCtx.font = '500 28px "JetBrains Mono", monospace';
    fCtx.fillText('Data Analytics | AI & ML Engineer', w / 2, 818);

    fCtx.fillStyle = textSec;
    fCtx.font = '500 25px "Inter", sans-serif';
    fCtx.fillText('Full-Stack Dev • B.Tech IT', w / 2, 864);

    // Minimalist Skill Tags Row
    const pills = ['Python', 'Scikit-Learn', 'TensorFlow', 'React.js'];
    const pillW = 205;
    const gap = 18;
    const startX = (w - (pills.length * pillW + (pills.length - 1) * gap)) / 2;
    pills.forEach((p, idx) => {
      const px = startX + idx * (pillW + gap);
      fCtx.fillStyle = boxFill;
      fCtx.beginPath();
      fCtx.roundRect(px, 924, pillW, 56, 12);
      fCtx.fill();
      fCtx.strokeStyle = strokeCol;
      fCtx.lineWidth = 2;
      fCtx.stroke();

      fCtx.fillStyle = textMain;
      fCtx.font = '500 22px "JetBrains Mono", monospace';
      fCtx.fillText(p, px + pillW / 2, 959);
    });

    // Physical Brushed Gold EMV Chip + Telemetry Box
    fCtx.fillStyle = boxFill;
    fCtx.beginPath();
    fCtx.roundRect(72, 1044, w - 144, 176, 20);
    fCtx.fill();
    fCtx.strokeStyle = strokeCol;
    fCtx.stroke();

    const chipX = 112;
    const chipY = 1084;
    const chipW = 132;
    const chipH = 92;
    const cGrad = fCtx.createLinearGradient(chipX, chipY, chipX + chipW, chipY + chipH);
    cGrad.addColorStop(0, '#D97706');
    cGrad.addColorStop(0.45, '#FDE68A');
    cGrad.addColorStop(1, '#B45309');
    fCtx.fillStyle = cGrad;
    fCtx.beginPath();
    fCtx.roundRect(chipX, chipY, chipW, chipH, 12);
    fCtx.fill();
    fCtx.strokeStyle = 'rgba(120, 53, 15, 0.55)';
    fCtx.lineWidth = 2;
    fCtx.stroke();
    fCtx.beginPath();
    fCtx.moveTo(chipX + 8, chipY + chipH / 2);
    fCtx.lineTo(chipX + chipW - 8, chipY + chipH / 2);
    fCtx.moveTo(chipX + chipW / 2, chipY + 8);
    fCtx.lineTo(chipX + chipW / 2, chipY + chipH - 8);
    fCtx.stroke();

    fCtx.textAlign = 'left';
    fCtx.fillStyle = textMain;
    fCtx.font = '600 25px "JetBrains Mono", monospace';
    fCtx.fillText('CREDENTIAL ID: HM-2026-IT', 284, 1118);
    fCtx.fillStyle = textSec;
    fCtx.font = '500 22px "JetBrains Mono", monospace';
    fCtx.fillText('Lucknow / Greater Noida, India', 284, 1158);

    // Footer Signature Line
    fCtx.fillStyle = textMute;
    fCtx.font = '500 20px "JetBrains Mono", monospace';
    fCtx.textAlign = 'center';
    fCtx.fillText('DRAG FOR SPRING PHYSICS • CLICK TO INSPECT IN HD', w / 2, 1420);
    fCtx.restore();
    frontTex.needsUpdate = true;

    // ----- BACK FACE -----
    bCtx.save();
    const gradB = bCtx.createLinearGradient(0, 0, 0, h);
    gradB.addColorStop(0, bgTop);
    gradB.addColorStop(1, bgBot);
    bCtx.fillStyle = gradB;
    bCtx.fillRect(0, 0, w, h);

    bCtx.strokeStyle = strokeCol;
    bCtx.lineWidth = 3;
    bCtx.beginPath();
    bCtx.roundRect(28, 28, w - 56, h - 56, 44);
    bCtx.stroke();

    // Magnetic Strip
    bCtx.fillStyle = isLight ? '#1E293B' : '#030811';
    bCtx.fillRect(0, 88, w, 92);

    bCtx.textAlign = 'left';
    bCtx.fillStyle = accent;
    bCtx.font = '600 30px "Space Grotesk", sans-serif';
    bCtx.fillText('VERIFIED ENGINEERING ARCHIVE', 72, 246);
    bCtx.fillStyle = textMute;
    bCtx.font = '500 20px "JetBrains Mono", monospace';
    bCtx.fillText('SOURCED FROM RESUME & PUBLIC REPOSITORIES', 72, 282);

    const drawBox = (y, title, lines) => {
      bCtx.fillStyle = boxFill;
      bCtx.beginPath();
      bCtx.roundRect(72, y, w - 144, 246, 20);
      bCtx.fill();
      bCtx.strokeStyle = strokeCol;
      bCtx.lineWidth = 2;
      bCtx.stroke();

      bCtx.fillStyle = accent;
      bCtx.font = '600 24px "Space Grotesk", sans-serif';
      bCtx.fillText(title, 108, y + 52);

      bCtx.fillStyle = textMain;
      bCtx.font = '400 22px "Inter", sans-serif';
      lines.forEach((ln, i) => {
        bCtx.fillText(ln, 108, y + 102 + i * 48);
      });
    };

    drawBox(326, 'Education Milestones', [
      'B.Tech CSE (IT) — IIMT College, AKTU',
      'Class XII CBSE — Army Public School, Lucknow',
      'Class X CBSE — Army Public School, Lucknow'
    ]);

    drawBox(602, 'Industrial Internships', [
      'AI Web Developer — Inamigos Foundation (Jul–Aug 2026)',
      'Python Programming Intern — InternPe (May–Jun 2025)',
      'Documented completion letters archived in repo'
    ]);

    drawBox(878, 'Verified Repositories (@har-001 & @harshit-001-it)', [
      'Personal Portfolio Website (Live on Vercel)',
      'Diabetes & Heart Disease Risk Prediction Models',
      'Human Emotion Recognition, Sonar & Fake News NLP'
    ]);

    bCtx.fillStyle = textSec;
    bCtx.font = '500 22px "JetBrains Mono", monospace';
    bCtx.fillText('harshitmishra1208@gmail.com  •  +91 8299608457', 72, 1210);
    bCtx.fillStyle = textMute;
    bCtx.fillText('github.com/har-001  |  github.com/harshit-001-it', 72, 1248);

    bCtx.textAlign = 'center';
    bCtx.fillStyle = textMute;
    bCtx.font = '500 21px "JetBrains Mono", monospace';
    bCtx.fillText('CLICK OR PRESS FLIP TO RETURN TO FRONT FACE', w / 2, 1420);
    bCtx.restore();
    backTex.needsUpdate = true;
  }

  function sync3DTheme(isLight) {
    if (fx) {
      fx.applyColorGrading(renderer, isLight);
      const newEnv = fx.createStudioEnvironment(renderer, isLight);
      if (newEnv) {
        if (envTexture && envTexture.dispose) envTexture.dispose();
        envTexture = newEnv;
        scene.environment = envTexture;
      }
    }
    if (scene.fog) scene.fog.color.setHex(isLight ? 0xf8fafc : 0x05080f);
    ambientLight.intensity = isLight ? 0.42 : 0.34;
    keyLight.intensity = isLight ? 0.62 : 0.94;
    hemiFill.intensity = isLight ? 0.20 : 0.30;
    rimLight.color.setHex(isLight ? 0x0284c7 : 0x38bdf8);
    rimLight.intensity = isLight ? 0.38 : 0.68;
    chassisMat.color.setHex(isLight ? 0x94a3b8 : 0x1e2430);
    chassisMat.roughness = isLight ? 0.26 : 0.24;
    frontFaceMat.roughness = isLight ? 0.90 : 0.88;
    frontFaceMat.clearcoat = 0.04;
    frontFaceMat.envMapIntensity = 0.04;
    backFaceMat.roughness = frontFaceMat.roughness;
    backFaceMat.clearcoat = 0.04;
    backFaceMat.envMapIntensity = 0.04;
    glassCoverMat.opacity = isLight ? 0.02 : 0.032;
    glassCoverMat.envMapIntensity = isLight ? 0.22 : 0.34;
    gyroMat1.color.setHex(isLight ? 0x0284c7 : 0x38bdf8);
    gyroMat1.opacity = isLight ? 0.34 : 0.42;
    gyroMat2.color.setHex(isLight ? 0x64748b : 0x94a3b8);
    gyroMat2.opacity = isLight ? 0.24 : 0.32;
    if (volBeam) {
      volBeam.material.uniforms.uColor.value.setHex(isLight ? 0x0284c7 : 0x38bdf8);
      volBeam.material.uniforms.uOpacity.value = isLight ? 0.032 : 0.058;
    }
    pMat.color.setHex(isLight ? 0x0284c7 : 0x7dd3fc);
    pMat.opacity = isLight ? 0.32 : 0.56;
    if (mirrorFloor) mirrorFloor.syncTheme(isLight);
    shadowMesh.material.opacity = mirrorFloor ? (isLight ? 0.12 : 0.22) : (isLight ? 0.24 : 0.58);
    drawCardFaces(loadedAvatar);
  }

  sync3DTheme(isLightThemeActive());
  window.addEventListener('portfolio-theme-change', (e) => {
    sync3DTheme(Boolean(e.detail && e.detail.isLight));
  });

  const avatar = new Image();
  avatar.crossOrigin = 'anonymous';
  avatar.src = 'image.png';
  avatar.onload = () => {
    loadedAvatar = avatar;
    drawCardFaces(avatar);
  };
  avatar.onerror = () => drawCardFaces(null);

  // Physics State: Angular Spring + Damped Release Swing & Natural Settling
  let isFlipped = false;
  let isDragging = false;
  let totalDrag = 0;
  let prevPtrX = 0;
  let prevPtrY = 0;
  let targetCamZ = 4.9;
  let portalZoomActive = false;

  const BASE_REST_X = 0.07;
  const BASE_REST_Y = -0.26;

  let rotX = BASE_REST_X;
  let rotY = BASE_REST_Y;
  let velX = 0;
  let velY = 0;
  let hoverTargetX = 0;
  let hoverTargetY = 0;
  let tiltOffsetX = 0;
  let tiltOffsetY = 0;

  const SPRING_K = 0.085;
  const DAMPING = 0.84;

  function triggerFlip() {
    isFlipped = !isFlipped;
    velY += isFlipped ? 0.14 : -0.14;
    if (flipBtn) flipBtn.classList.toggle('active', isFlipped);
    if (hintText) {
      hintText.textContent = isFlipped
        ? 'Showing back credentials • Click to inspect HD or Flip again'
        : 'Scroll for Portal Zoom • Drag to rotate • Click HD';
    }
  }

  function resetOrientation() {
    isFlipped = false;
    portalZoomActive = false;
    targetCamZ = 4.9;
    rotX = BASE_REST_X;
    rotY = BASE_REST_Y;
    velX = 0;
    velY = 0;
    hoverTargetX = 0;
    hoverTargetY = 0;
    if (flipBtn) flipBtn.classList.remove('active');
    if (hintText) {
      hintText.textContent = 'Scroll for Portal Zoom • Drag to rotate • Click HD';
    }
  }

  // Hover + Wheel Portal Zoom into portrait (hands control back to page scroll at limits)
  stage.addEventListener('wheel', (e) => {
    if (isReducedMotionPreferred()) return;
    const zoomingIn = e.deltaY < 0;
    const zoomingOut = e.deltaY > 0;
    if (zoomingIn && targetCamZ > 2.22) {
      e.preventDefault();
      targetCamZ = Math.max(2.15, targetCamZ + e.deltaY * 0.0045);
      portalZoomActive = targetCamZ < 3.6;
    } else if (zoomingOut && targetCamZ < 4.86) {
      e.preventDefault();
      targetCamZ = Math.min(4.9, targetCamZ + e.deltaY * 0.0045);
      portalZoomActive = targetCamZ < 3.6;
    }
  }, { passive: false });

  stage.addEventListener('dblclick', (e) => {
    if (e.target && e.target.closest('button')) return;
    portalZoomActive = !portalZoomActive;
    targetCamZ = portalZoomActive ? 2.25 : 4.9;
  });

  if (flipBtn) flipBtn.addEventListener('click', (e) => { e.stopPropagation(); triggerFlip(); });
  if (resetBtn) resetBtn.addEventListener('click', (e) => { e.stopPropagation(); resetOrientation(); });

  stage.addEventListener('pointerdown', (e) => {
    if (e.target && e.target.closest('button')) return;
    isDragging = true;
    totalDrag = 0;
    prevPtrX = e.clientX;
    prevPtrY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    if (isDragging) {
      const dx = e.clientX - prevPtrX;
      const dy = e.clientY - prevPtrY;
      totalDrag += Math.hypot(dx, dy);

      rotY += dx * 0.011;
      rotX = Math.max(-0.55, Math.min(0.55, rotX + dy * 0.008));

      // Inject physical velocity for release swing & wobble
      velY = dx * 0.0045;
      velX = dy * 0.0035;

      prevPtrX = e.clientX;
      prevPtrY = e.clientY;
    } else {
      const rect = stage.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        hoverTargetY = nx * 0.24;
        hoverTargetX = ny * 0.16;
      } else {
        hoverTargetX = 0;
        hoverTargetY = 0;
      }
    }
  }, { passive: true });

  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  stage.addEventListener('click', (e) => {
    if (e.target && e.target.closest('button')) return;
    if (totalDrag > 12) return;
    openBreakoutWithOptions({ flipped: isFlipped });
  });

  // Keyboard Accessibility on Stage
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerFlip();
    } else if (e.key === 'ArrowRight') {
      velY += 0.09;
    } else if (e.key === 'ArrowLeft') {
      velY -= 0.09;
    } else if (e.key === 'r' || e.key === 'R') {
      resetOrientation();
    }
  });

  // Optional Permission-Based Device Orientation Tilt (Mobile/Tablet)
  if (typeof DeviceOrientationEvent !== 'undefined' && tiltSensorBtn && ('ontouchstart' in window || navigator.maxTouchPoints > 0)) {
    tiltSensorBtn.style.display = 'inline-flex';
    let tiltActive = false;

    const handleOrientation = (ev) => {
      if (!tiltActive || ev.gamma === null || ev.beta === null) return;
      tiltOffsetY = Math.max(-0.35, Math.min(0.35, (ev.gamma || 0) * 0.01));
      tiltOffsetX = Math.max(-0.25, Math.min(0.25, ((ev.beta || 45) - 45) * 0.008));
    };

    tiltSensorBtn.addEventListener('click', async () => {
      if (tiltActive) {
        tiltActive = false;
        tiltOffsetX = 0;
        tiltOffsetY = 0;
        tiltSensorBtn.classList.remove('active');
        tiltSensorBtn.textContent = 'Enable Tilt';
        return;
      }
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        try {
          const perm = await DeviceOrientationEvent.requestPermission();
          if (perm !== 'granted') return;
        } catch (err) {
          return;
        }
      }
      tiltActive = true;
      tiltSensorBtn.classList.add('active');
      tiltSensorBtn.textContent = 'Tilt Active';
      window.addEventListener('deviceorientation', handleOrientation, true);
    });
  }

  // Offscreen & Hidden-Tab Pausing for Battery & Performance
  let isVisible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible && !rafId) animate();
    }, { threshold: 0.05 }).observe(stage);
  }

  let rafId = null;
  const cardClock = new THREE.Clock();

  function animate() {
    if (!isVisible || document.hidden) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(animate);
    const t = cardClock.getElapsedTime();
    const reduced = isReducedMotionPreferred();

    const idleY = reduced ? 0 : Math.sin(t * 0.72) * 0.13;
    const idleX = reduced ? 0 : Math.cos(t * 0.55) * 0.03;
    const restY = (isFlipped ? Math.PI : BASE_REST_Y) + hoverTargetY + tiltOffsetY + idleY;
    const restX = BASE_REST_X + hoverTargetX + tiltOffsetX + idleX;

    if (!isDragging) {
      if (reduced) {
        rotX = isFlipped ? 0 : BASE_REST_X;
        rotY = isFlipped ? Math.PI : BASE_REST_Y;
        velX = 0;
        velY = 0;
      } else {
        const forceY = (restY - rotY) * SPRING_K;
        const forceX = (restX - rotX) * SPRING_K;
        velY = (velY + forceY) * DAMPING;
        velX = (velX + forceX) * DAMPING;
        rotY += velY;
        rotX += velX;
      }
    }

    cardPivot.rotation.y = rotY;
    cardPivot.rotation.x = rotX;
    cardPivot.position.y = (reduced ? 0 : Math.sin(t * 1.4) * 0.03) + Math.abs(Math.sin(rotY)) * 0.02;

    if (!reduced) {
      gyroRing1.rotation.z = t * 0.24;
      gyroRing2.rotation.z = -t * 0.18;
      gyroGroup.rotation.y = rotY * 0.18;
      cardParticles.rotation.y = t * 0.12;
      cardParticles.position.y = Math.sin(t * 0.6) * 0.06;
    }

    // Smooth Portal Zoom Camera Interpolation toward Portrait Center
    const zoomNorm = Math.min(1, Math.max(0, (4.9 - camera.position.z) / (4.9 - 2.15)));
    camera.position.z += (targetCamZ - camera.position.z) * 0.12;
    const lookY = zoomNorm * 0.43;
    camera.position.y = 0.08 + zoomNorm * 0.36;
    camera.lookAt(0, lookY, 0);
    gyroGroup.scale.setScalar(1 + zoomNorm * 0.24);

    shadowMesh.scale.x = 0.85 + Math.abs(Math.cos(rotY)) * 0.2;
    if (mirrorFloor) {
      mirrorFloor.updateReflection(scene, camera, [volBeam ? volBeam.mesh : null, shadowMesh, cardParticles]);
    }
    renderer.render(scene, camera);
  }
  animate();

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && isVisible && !rafId) animate();
  });

  window.addEventListener('resize', () => {
    width = stage.clientWidth || 380;
    height = stage.clientHeight || 500;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
}

/* ----------------------------------------------------------------
   6B. BREAKOUT HD INSPECTION MODAL + 3D DOT-SCULPTURE PORTRAIT DISSOLVE
   ---------------------------------------------------------------- */
function initCardBreakoutModal() {
  const modal = document.getElementById('cardBreakoutModal');
  const backdrop = document.getElementById('cardBreakoutBackdrop');
  const closeBtn = document.getElementById('breakoutCloseTriggerBtn');
  const flipBtn = document.getElementById('breakoutFlipTriggerBtn');
  const dotToggleBtn = document.getElementById('breakoutDotToggleBtn');
  const triggerBtn = document.getElementById('cardBreakoutTriggerBtn');

  const card3D = document.getElementById('breakoutCard3D');
  const cardStage = document.getElementById('breakoutCardStage');
  const avatarFrame = document.getElementById('breakoutAvatarFrame');
  const glareFront = document.getElementById('breakoutGlareFront');
  const glareBack = document.getElementById('breakoutGlareBack');

  const dotCanvas = document.getElementById('breakoutDotCanvas');
  const portraitImg = document.getElementById('breakoutPortraitImg');

  if (!modal) return;

  let isFlipped = false;
  let isDotMode = false;
  let lastTriggerEl = null;

  // Pre-sample portrait ONCE on load into luminance dot-sculpture cells
  let dotCells = [];
  let dotSampled = false;

  function samplePortraitOnce() {
    if (!dotCanvas || !portraitImg || !portraitImg.complete || !portraitImg.naturalWidth || dotSampled) return;
    dotSampled = true;
    const cols = 30;
    const rows = 30;
    const off = document.createElement('canvas');
    off.width = cols;
    off.height = rows;
    const oCtx = off.getContext('2d', { willReadFrequently: true });
    oCtx.drawImage(portraitImg, 0, 0, cols, rows);
    const data = oCtx.getImageData(0, 0, cols, rows).data;

    dotCells = [];
    const cellPx = dotCanvas.width / cols;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = (y * cols + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        dotCells.push({
          cx: (x + 0.5) * cellPx,
          cy: (y + 0.5) * cellPx,
          lum,
          maxR: cellPx * 0.45
        });
      }
    }
    renderDotMatrix(0, 0);
  }

  function renderDotMatrix(shiftX = 0, shiftY = 0) {
    if (!dotCanvas || !dotCells.length) return;
    const ctx = dotCanvas.getContext('2d');
    const isLight = isLightThemeActive();
    ctx.clearRect(0, 0, dotCanvas.width, dotCanvas.height);
    ctx.fillStyle = isLight ? '#F5F7FA' : '#07111F';
    ctx.fillRect(0, 0, dotCanvas.width, dotCanvas.height);

    for (let i = 0; i < dotCells.length; i++) {
      const c = dotCells[i];
      if (c.lum < 0.08) continue;
      const depthShift = c.lum * 6;
      const rad = Math.max(0.8, c.lum * c.maxR);
      ctx.fillStyle = c.lum > 0.68 ? (isLight ? '#0284C7' : '#38BDF8') : (isLight ? '#0B1626' : '#E2EAF4');
      ctx.beginPath();
      ctx.arc(c.cx + shiftX * depthShift, c.cy + shiftY * depthShift, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (portraitImg) {
    if (portraitImg.complete) samplePortraitOnce();
    portraitImg.addEventListener('load', samplePortraitOnce);
  }

  function setDotMode(enabled) {
    isDotMode = enabled;
    samplePortraitOnce();
    if (avatarFrame) avatarFrame.classList.toggle('dots-active', enabled);
    if (dotToggleBtn) dotToggleBtn.classList.toggle('active', enabled);
  }

  openBreakoutWithOptions = function (opts = {}) {
    lastTriggerEl = document.activeElement;
    isFlipped = Boolean(opts.flipped);
    setDotMode(Boolean(opts.dotMode));

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (card3D) {
      card3D.classList.toggle('is-flipped', isFlipped);
      card3D.style.transform = `perspective(1400px) rotateX(0deg) rotateY(${isFlipped ? 180 : 0}deg)`;
    }
    if (closeBtn) closeBtn.focus();
  };

  function closeModal() {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  function toggleFlip() {
    isFlipped = !isFlipped;
    if (card3D) card3D.classList.toggle('is-flipped', isFlipped);
  }

  if (triggerBtn) triggerBtn.addEventListener('click', (e) => { e.stopPropagation(); openBreakoutWithOptions(); });
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', closeModal);
  if (flipBtn) flipBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFlip(); });

  if (dotToggleBtn) {
    dotToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setDotMode(!isDotMode);
    });
  }

  if (avatarFrame) {
    avatarFrame.addEventListener('click', (e) => {
      e.stopPropagation();
      setDotMode(!isDotMode);
    });
  }

  if (cardStage) {
    cardStage.addEventListener('mousemove', (e) => {
      if (!card3D || isReducedMotionPreferred()) return;
      const rect = cardStage.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((y - rect.height / 2) / (rect.height / 2)) * -10;
      const ry = ((x - rect.width / 2) / (rect.width / 2)) * 10;

      const baseY = isFlipped ? 180 : 0;
      card3D.style.transform = `perspective(1400px) rotateX(${rx.toFixed(2)}deg) rotateY(${(baseY + ry).toFixed(2)}deg)`;

      const gx = `${(x / rect.width) * 100}%`;
      const gy = `${(y / rect.height) * 100}%`;
      if (glareFront) {
        glareFront.style.setProperty('--glare-x', gx);
        glareFront.style.setProperty('--glare-y', gy);
      }
      if (glareBack) {
        glareBack.style.setProperty('--glare-x', gx);
        glareBack.style.setProperty('--glare-y', gy);
      }
      if (isDotMode) {
        renderDotMatrix((x / rect.width - 0.5) * 2, (y / rect.height - 0.5) * 2);
      }
    });

    cardStage.addEventListener('mouseleave', () => {
      if (!card3D) return;
      card3D.style.transform = `perspective(1400px) rotateX(0deg) rotateY(${isFlipped ? 180 : 0}deg)`;
      if (isDotMode) renderDotMatrix(0, 0);
    });

    cardStage.addEventListener('click', () => toggleFlip());
  }

  window.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('active')) return;
    if (e.key === 'Escape') closeModal();
    if ((e.key === ' ' || e.key === 'Enter') && (!e.target || !e.target.closest('button'))) {
      e.preventDefault();
      toggleFlip();
    }
  });
}

/* ----------------------------------------------------------------
   7. REVEAL ANIMATIONS
   ---------------------------------------------------------------- */
function initRevealAnimations() {
  const reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || isReducedMotionPreferred()) {
    reveals.forEach(el => el.classList.add('active'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  reveals.forEach(el => observer.observe(el));
}

/* ----------------------------------------------------------------
   8. EDUCATION RENDERING (Verified Resume Records)
   ---------------------------------------------------------------- */
function renderEducation() {
  const container = document.getElementById('educationTimeline');
  if (!container) return;

  const eduList = [
    {
      degree: 'B.Tech — Computer Science & Engineering (IT)',
      institution: 'IIMT College of Engineering, Greater Noida (AKTU)',
      period: '2023 – 2027',
      details: 'Coursework and practical focus in machine learning, neural networks, data structures, relational databases, and Python software engineering.'
    },
    {
      degree: 'Class XII (Senior Secondary) — CBSE',
      institution: 'Army Public School, Sardar Patel Marg, Lucknow',
      period: '2022 – 2023',
      details: 'Senior secondary concentration in Mathematics, Physics, and Computer Science.'
    },
    {
      degree: 'Class X (Secondary) — CBSE',
      institution: 'Army Public School, Sardar Patel Marg, Lucknow',
      period: '2020 – 2021',
      details: 'Secondary schooling concentration across mathematics, science, and computer foundations.'
    }
  ];

  container.innerHTML = eduList.map(item => `
    <div class="timeline-item reveal active">
      <div class="timeline-dot" aria-hidden="true"></div>
      <div class="timeline-card studio-card">
        <div class="timeline-badge-row">
          <span class="company-badge">${item.institution}</span>
          <span class="date-badge tabular-nums">${item.period}</span>
        </div>
        <h3 class="role-title">${item.degree}</h3>
        <p class="role-desc">${item.details}</p>
      </div>
    </div>
  `).join('');
}

/* ----------------------------------------------------------------
   9. SKILLS MATRIX & 5-STEP LEARNING ROADMAPS (SVG Line Icons)
   ---------------------------------------------------------------- */
const SVG_ICONS = {
  brain: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-1.04Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-1.04Z"/></svg>',
  code: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  chart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
  globe: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  database: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>',
  users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>'
};

const SKILL_ROADMAP_DATABASE = {
  'Machine Learning': {
    roadmap: [
      { step: '01', title: 'Math & Statistical Foundations', desc: 'Linear algebra matrices, multivariable gradients, probability distributions, and hypothesis evaluation.' },
      { step: '02', title: 'Python Analytics Stack', desc: 'Vectorized computing with NumPy and tabular preprocessing with Pandas.' },
      { step: '03', title: 'Supervised & Unsupervised Algorithms', desc: 'Logistic regression, SVM, Random Forests, XGBoost, and K-Means clustering.' },
      { step: '04', title: 'Validation & Metrics', desc: 'Stratified k-fold validation, precision-recall trade-offs, ROC-AUC, and confusion matrices.' },
      { step: '05', title: 'Leak-Free Pipelines & Serving', desc: 'Scikit-Learn ColumnTransformer pipelines serialized with Joblib for FastAPI/Flask endpoints.' }
    ],
    resources: [
      { name: 'Scikit-Learn User Guide', url: 'https://scikit-learn.org/stable/user_guide.html', desc: 'Reference manual for estimators and evaluation workflows.' },
      { name: 'Kaggle Learn ML Courses', url: 'https://www.kaggle.com/learn', desc: 'Interactive browser notebooks for real datasets and validation.' }
    ],
    projects: ['Tabular health risk classifier with reproducible model benchmark logging.', 'Structured acoustic signal classification pipeline.']
  },
  'Neural Networks': {
    roadmap: [
      { step: '01', title: 'Perceptrons & Activations', desc: 'Weights, biases, and non-linearities (ReLU, Sigmoid, Softmax).' },
      { step: '02', title: 'Backpropagation Mechanics', desc: 'Loss computation (Cross-Entropy, MSE) and chain-rule parameter updates.' },
      { step: '03', title: 'Optimization & Normalization', desc: 'SGD, Adam optimizers, and Batch Normalization for training stability.' },
      { step: '04', title: 'Regularization', desc: 'Prevent overfitting with Dropout, early stopping, and data augmentation.' },
      { step: '05', title: 'CNNs & Transfer Learning', desc: 'Fine-tune lightweight backbones like MobileNetV2 for vision tasks.' }
    ],
    resources: [
      { name: 'DeepLearning.AI Specialization', url: 'https://www.deeplearning.ai/courses/deep-learning-specialization/', desc: 'Structured deep learning engineering curriculum.' },
      { name: 'Neural Networks from Scratch', url: 'https://nnfs.io/', desc: 'Implementing neural layers and backprop directly in NumPy.' }
    ],
    projects: ['Handwritten digit MLP implemented in pure NumPy.', 'Fine-tuned MobileNetV2 facial expression model.']
  },
  'TensorFlow': {
    roadmap: [
      { step: '01', title: 'Tensors & Execution Graphs', desc: 'Tensor shapes, broadcasting, device placement, and eager execution.' },
      { step: '02', title: 'Keras Functional API', desc: 'Building compositional multi-input and residual layer graphs.' },
      { step: '03', title: 'Custom Training with GradientTape', desc: 'Custom training steps, metrics, and loss tracking.' },
      { step: '04', title: 'tf.data Input Pipelines', desc: 'Prefetching, batching, and augmentation without CPU bottlenecks.' },
      { step: '05', title: 'Quantization & Deployment', desc: 'Exporting SavedModel and TensorFlow Lite artifacts.' }
    ],
    resources: [
      { name: 'TensorFlow Official Tutorials', url: 'https://www.tensorflow.org/tutorials', desc: 'Tested end-to-end classification and deployment guides.' },
      { name: 'Keras Developer Guides', url: 'https://keras.io/guides/', desc: 'Idiomatic patterns for training and transfer learning.' }
    ],
    projects: ['MobileNetV2 transfer learning classifier.', 'Exported TFLite binary inference module.']
  },
  'Python': {
    roadmap: [
      { step: '01', title: 'Core Types & Flow', desc: 'Primitives, functions, scoping, and structured exception handling.' },
      { step: '02', title: 'Collections & Comprehensions', desc: 'Dictionaries, sets, slicing, list comprehensions, and generators.' },
      { step: '03', title: 'Object-Oriented Structure', desc: 'Modular classes, inheritance, dataclasses, and context managers.' },
      { step: '04', title: 'Type Hints & Async', desc: 'Typing annotations, virtual environments, and async I/O workflows.' },
      { step: '05', title: 'Testing & Web Backends', desc: 'Pytest unit validation alongside Flask and FastAPI services.' }
    ],
    resources: [
      { name: 'Official Python Tutorial', url: 'https://docs.python.org/3/tutorial/', desc: 'Authoritative Python standard library and syntax guide.' },
      { name: 'Real Python', url: 'https://realpython.com/', desc: 'Practical engineering tutorials on testing, packaging, and APIs.' }
    ],
    projects: ['Modular library management backend with MySQL/SQLAlchemy.', 'Automated QR code and CSV processing CLI utility.']
  }
};

function getSkillCurriculum(skillName, category) {
  return SKILL_ROADMAP_DATABASE[skillName] || {
    roadmap: [
      { step: '01', title: 'Core Fundamentals', desc: `Understand core abstractions, primitives, and mental models behind ${skillName}.` },
      { step: '02', title: 'Environment & Tooling', desc: `Configure standard local tooling, debugging setup, and reference docs.` },
      { step: '03', title: 'Applied Implementation', desc: `Write small focused modules applying ${skillName} cleanly without bloat.` },
      { step: '04', title: 'Edge Cases & Verification', desc: `Validate boundary inputs, failure recovery, and runtime performance.` },
      { step: '05', title: 'Production Integration', desc: `Combine ${skillName} with clean Git version control and reproducible docs.` }
    ],
    resources: [
      { name: `${skillName} Reference Search`, url: `https://google.com/search?q=${encodeURIComponent(skillName + ' official documentation')}`, desc: 'Primary specification and official docs.' },
      { name: 'MDN / FreeCodeCamp', url: 'https://www.freecodecamp.org/', desc: 'Interactive guided modules and exercises.' }
    ],
    projects: [`Small end-to-end utility built with ${skillName}.`, `Automated test suite and documented repository for ${skillName}.`]
  };
}

function renderSkills() {
  const tabsEl = document.getElementById('skillCategoryTabs');
  const listEl = document.getElementById('skillSelectorList');
  const wsEl = document.getElementById('skillLiveWorkspace');
  if (!tabsEl || !listEl || !wsEl) return;

  const categories = [
    {
      title: 'AI & Machine Learning',
      icon: SVG_ICONS.brain,
      skills: ['Machine Learning', 'Neural Networks', 'TensorFlow', 'Large Language Models', 'Computer Vision (OpenCV)']
    },
    {
      title: 'Programming',
      icon: SVG_ICONS.code,
      skills: ['Python', 'Java', 'C++', 'JavaScript']
    },
    {
      title: 'Data & Analytics',
      icon: SVG_ICONS.chart,
      skills: ['Pandas', 'NumPy', 'Scikit-Learn', 'Data Cleaning & EDA']
    },
    {
      title: 'Web & APIs',
      icon: SVG_ICONS.globe,
      skills: ['React.js', 'HTML', 'CSS', 'RESTful APIs']
    },
    {
      title: 'Databases & Systems',
      icon: SVG_ICONS.database,
      skills: ['MySQL', 'Linux', 'Git & GitHub']
    },
    {
      title: 'Engineering Mindset',
      icon: SVG_ICONS.users,
      skills: ['Analytical Thinking', 'Problem Solving', 'Communication', 'Pressure Handling', 'Adaptive Nature', 'Collaboration']
    }
  ];

  let activeCatIdx = 0;
  let activeSkillName = categories[0].skills[0];
  const PROGRESS_KEY = 'harshit_skill_progress_v2';

  // Drop legacy auto-saved v1 ticks so refresh cleanly resets unsaved progress
  try { localStorage.removeItem('harshit_skill_progress_v1'); } catch (e) { }

  function loadSavedProgress() {
    try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}'); } catch (e) { return {}; }
  }
  function persistSavedProgress(map) {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(map)); } catch (e) { }
  }
  function cloneProgress(map) {
    const out = {};
    Object.keys(map || {}).forEach(k => {
      out[k] = Array.isArray(map[k]) ? [...map[k]].sort() : [];
    });
    return out;
  }
  function sameSteps(a, b) {
    const sa = Array.isArray(a) ? [...a].sort() : [];
    const sb = Array.isArray(b) ? [...b].sort() : [];
    return sa.length === sb.length && sa.every((v, i) => v === sb[i]);
  }

  let savedProgress = loadSavedProgress();
  let workingProgress = cloneProgress(savedProgress);

  function moveGlider(wrapEl, gliderEl, itemEl, padOffset) {
    if (!wrapEl || !gliderEl || !itemEl) return;
    const wRect = wrapEl.getBoundingClientRect();
    const tRect = itemEl.getBoundingClientRect();
    if (!wRect.width || !tRect.width) return;
    const pad = typeof padOffset === 'number' ? padOffset : 0;
    gliderEl.style.width = `${tRect.width}px`;
    gliderEl.style.height = `${tRect.height}px`;
    gliderEl.style.transform = `translate3d(${tRect.left - wRect.left - pad}px, ${tRect.top - wRect.top - pad}px, 0)`;
    gliderEl.style.opacity = '1';
  }

  function moveSkillGlider(tabEl) {
    moveGlider(document.getElementById('skillCatTabsWrap'), document.getElementById('skillTabGlider'), tabEl, 5);
  }

  function moveSkillItemGlider(btnEl) {
    const glider = document.getElementById('skillItemGlider');
    if (!listEl || !glider || !btnEl) return;
    const lRect = listEl.getBoundingClientRect();
    const bRect = btnEl.getBoundingClientRect();
    if (!lRect.width || !bRect.width) return;
    glider.style.width = `${bRect.width}px`;
    glider.style.height = `${bRect.height}px`;
    glider.style.transform = `translate3d(${bRect.left - lRect.left}px, ${bRect.top - lRect.top + listEl.scrollTop}px, 0)`;
    glider.style.opacity = '1';
  }

  function moveModeGlider(tabEl) {
    const modeWrap = wsEl.querySelector('.skill-ws-mode-tabs');
    const modeGlider = wsEl.querySelector('.skill-mode-glider');
    moveGlider(modeWrap, modeGlider, tabEl, 4);
  }

  function getYouTubeTracks(skillName) {
    const q = encodeURIComponent(`${skillName} full course roadmap tutorial`);
    const p = encodeURIComponent(`${skillName} projects step by step`);
    const map = {
      'Python': [
        { title: 'Corey Schafer — Python Tutorials', desc: 'Clean fundamentals, OOP, generators, and real engineering practices.', url: 'https://www.youtube.com/c/Coreyms' },
        { title: 'freeCodeCamp — Python Full Course', desc: 'Beginner to intermediate hands-on playlist with exercises.', url: 'https://www.youtube.com/results?search_query=freecodecamp+python+full+course' }
      ],
      'Machine Learning': [
        { title: 'StatQuest with Josh Starmer', desc: 'Crystal-clear visual intuition behind regression, trees, XGBoost, and metrics.', url: 'https://www.youtube.com/@statquest' },
        { title: 'Krish Naik — ML Roadmap & End-to-End', desc: 'Practical Hindi/English ML pipelines, EDA, and deployment.', url: 'https://www.youtube.com/@krishnaik06' }
      ],
      'Neural Networks': [
        { title: '3Blue1Brown — Neural Networks Series', desc: 'Visual math intuition for weights, backpropagation, and gradients.', url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi' },
        { title: 'Andrej Karpathy — Zero to Hero', desc: 'Build neural nets and transformers completely from scratch.', url: 'https://www.youtube.com/@AndrejKarpathy' }
      ],
      'JavaScript': [
        { title: 'Traversy Media — Modern JavaScript', desc: 'DOM, async/await, fetch APIs, and production frontend workflows.', url: 'https://www.youtube.com/@TraversyMedia' },
        { title: 'Chai aur Code — JavaScript (Hindi)', desc: 'Deep conceptual JS series from basics to async internals.', url: 'https://www.youtube.com/@chaiaurcode' }
      ]
    };
    return map[skillName] || [
      { title: `${skillName} — Full Course Search`, desc: 'Curated long-form tutorials & crash courses on YouTube.', url: `https://www.youtube.com/results?search_query=${q}` },
      { title: `${skillName} — Project Walkthroughs`, desc: 'Step-by-step portfolio projects & real-world implementations.', url: `https://www.youtube.com/results?search_query=${p}` }
    ];
  }

  let activeSkillTab = 'roadmap';
  let mountedSkillKey = '';

  function syncSaveBar(skillName, totalSteps) {
    const fill = document.getElementById('skillProgressFill');
    const lbl = document.getElementById('skillProgressLabel');
    const statusEl = document.getElementById('skillSaveStatus');
    const saveBtn = document.getElementById('skillSaveBtn');
    const resetBtn = document.getElementById('skillResetBtn');

    const curSteps = workingProgress[skillName] || [];
    const savedSteps = savedProgress[skillName] || [];
    const isDirty = !sameSteps(curSteps, savedSteps);
    const hasAny = curSteps.length > 0 || savedSteps.length > 0;
    const pct = Math.round((curSteps.length / totalSteps) * 100);

    if (fill) fill.style.width = `${pct}%`;
    if (lbl) lbl.textContent = `${curSteps.length}/${totalSteps} steps`;

    if (statusEl) {
      statusEl.classList.remove('is-dirty', 'is-saved');
      if (isDirty) {
        statusEl.textContent = 'Unsaved — click Save to keep';
        statusEl.classList.add('is-dirty');
      } else if (savedSteps.length > 0) {
        statusEl.textContent = 'Saved locally';
        statusEl.classList.add('is-saved');
      } else {
        statusEl.textContent = 'Resets on refresh unless saved';
      }
    }
    if (saveBtn) {
      saveBtn.classList.toggle('has-unsaved', isDirty);
      saveBtn.disabled = !isDirty;
    }
    if (resetBtn) {
      resetBtn.disabled = !hasAny;
    }
  }

  function buildWorkspacePanelHtml(skillName, catTitle, data, ytTracks) {
    const doneSet = new Set(workingProgress[skillName] || []);
    const doneCount = doneSet.size;
    const pct = Math.round((doneCount / data.roadmap.length) * 100);

    if (activeSkillTab === 'youtube') {
      return `
        <div class="skill-yt-grid skill-panel-swap">
          ${ytTracks.map((yt, i) => `
            <a href="${yt.url}" target="_blank" rel="noopener noreferrer" class="skill-yt-card" style="animation-delay:${i * 55}ms">
              <span class="skill-yt-badge" aria-hidden="true">&#9654; YouTube</span>
              <div class="skill-yt-title">${yt.title}</div>
              <p class="skill-yt-desc">${yt.desc}</p>
              <span class="skill-yt-cta">Open Playlist &#8599;</span>
            </a>
          `).join('')}
        </div>`;
    }

    if (activeSkillTab === 'docs') {
      return `
        <div class="skill-panel-swap">
          <div class="skill-ws-links">
            ${data.resources.map((r, i) => `
              <a href="${r.url}" target="_blank" rel="noopener noreferrer" class="skill-ws-doc-link" style="animation-delay:${i * 42}ms">
                <span>${r.name}</span>
                <span aria-hidden="true">&#8599;</span>
              </a>
            `).join('')}
          </div>
          <div class="skill-practice-box">
            <h4>Practice Builds</h4>
            <ul>${data.projects.map(p => `<li>${p}</li>`).join('')}</ul>
          </div>
        </div>`;
    }

    return `
      <div class="skill-panel-swap">
        <div class="skill-progress-wrap">
          <div class="skill-progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
            <div class="skill-progress-fill" id="skillProgressFill" style="width:${pct}%"></div>
          </div>
          <span class="skill-progress-label tabular-nums" id="skillProgressLabel">${doneCount}/${data.roadmap.length} steps</span>
        </div>
        <div class="skill-progress-actions">
          <span class="skill-save-status" id="skillSaveStatus">Resets on refresh unless saved</span>
          <div class="skill-save-btn-group">
            <button type="button" class="btn-skill-save" id="skillSaveBtn" disabled>Save</button>
            <button type="button" class="btn-skill-reset" id="skillResetBtn" disabled>Reset</button>
          </div>
        </div>
        <div class="skill-ws-steps">
          ${data.roadmap.map((step, i) => {
        const checked = doneSet.has(step.step);
        return `
            <div class="skill-ws-step ${checked ? 'is-done' : ''}" style="animation-delay:${i * 42}ms">
              <label class="skill-ws-step-check">
                <input type="checkbox" data-step="${step.step}" ${checked ? 'checked' : ''} aria-label="Mark step ${step.step} complete" />
                <span class="skill-ws-num tabular-nums">${step.step}</span>
                <div>
                  <div class="skill-ws-step-title">${step.title}</div>
                  <p class="skill-ws-step-desc">${step.desc}</p>
                </div>
              </label>
            </div>`;
      }).join('')}
        </div>
      </div>`;
  }

  function bindPanelEvents(skillName, data) {
    wsEl.querySelectorAll('input[type="checkbox"][data-step]').forEach(cb => {
      cb.addEventListener('change', () => {
        const set = new Set(workingProgress[skillName] || []);
        const sid = cb.getAttribute('data-step');
        if (cb.checked) set.add(sid);
        else set.delete(sid);
        workingProgress[skillName] = Array.from(set).sort();

        const row = cb.closest('.skill-ws-step');
        if (row) {
          row.classList.toggle('is-done', cb.checked);
          if (cb.checked) {
            row.classList.remove('just-checked');
            void row.offsetWidth;
            row.classList.add('just-checked');
          }
        }
        syncSaveBar(skillName, data.roadmap.length);
      });
    });

    const saveBtn = document.getElementById('skillSaveBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const cur = workingProgress[skillName] || [];
        if (cur.length > 0) savedProgress[skillName] = [...cur].sort();
        else delete savedProgress[skillName];
        persistSavedProgress(savedProgress);
        saveBtn.classList.remove('just-saved');
        void saveBtn.offsetWidth;
        saveBtn.classList.add('just-saved');
        syncSaveBar(skillName, data.roadmap.length);
      });
    }

    const resetBtn = document.getElementById('skillResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        delete workingProgress[skillName];
        delete savedProgress[skillName];
        persistSavedProgress(savedProgress);
        wsEl.querySelectorAll('input[type="checkbox"][data-step]').forEach(cb => {
          cb.checked = false;
          const row = cb.closest('.skill-ws-step');
          if (row) row.classList.remove('is-done', 'just-checked');
        });
        syncSaveBar(skillName, data.roadmap.length);
      });
    }

    syncSaveBar(skillName, data.roadmap.length);
  }

  function renderWorkspace(skillName, catTitle, onlyTabSwap) {
    const data = getSkillCurriculum(skillName, catTitle);
    const ytTracks = getYouTubeTracks(skillName);
    const nextKey = `${catTitle}::${skillName}`;

    // Keep header & sliding mode glider mounted when switching tabs for silky 60fps morphing!
    if (onlyTabSwap && mountedSkillKey === nextKey && wsEl.querySelector('.skill-ws-panel')) {
      wsEl.querySelectorAll('[data-ws-tab]').forEach(tb => {
        const on = tb.getAttribute('data-ws-tab') === activeSkillTab;
        tb.classList.toggle('active', on);
        tb.setAttribute('aria-selected', String(on));
        if (on) moveModeGlider(tb);
      });
      const panelEl = wsEl.querySelector('.skill-ws-panel');
      panelEl.innerHTML = buildWorkspacePanelHtml(skillName, catTitle, data, ytTracks);
      bindPanelEvents(skillName, data);
      return;
    }

    mountedSkillKey = nextKey;
    wsEl.classList.remove('ws-swap-in');
    void wsEl.offsetWidth;
    wsEl.classList.add('ws-swap-in');

    wsEl.innerHTML = `
      <div class="skill-ws-top">
        <div>
          <span class="skill-ws-kicker">${catTitle}</span>
          <h3 class="skill-ws-name">${skillName}</h3>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="expandSkillModalBtn">Full View</button>
      </div>
      <div class="skill-ws-mode-tabs" role="tablist" aria-label="Skill learning view">
        <div class="skill-mode-glider" aria-hidden="true"></div>
        <button type="button" role="tab" aria-selected="${activeSkillTab === 'roadmap'}" class="skill-mode-tab ${activeSkillTab === 'roadmap' ? 'active' : ''}" data-ws-tab="roadmap">Roadmap</button>
        <button type="button" role="tab" aria-selected="${activeSkillTab === 'youtube'}" class="skill-mode-tab ${activeSkillTab === 'youtube' ? 'active' : ''}" data-ws-tab="youtube">YouTube</button>
        <button type="button" role="tab" aria-selected="${activeSkillTab === 'docs'}" class="skill-mode-tab ${activeSkillTab === 'docs' ? 'active' : ''}" data-ws-tab="docs">Docs &amp; Practice</button>
      </div>
      <div class="skill-ws-panel">
        ${buildWorkspacePanelHtml(skillName, catTitle, data, ytTracks)}
      </div>
    `;

    requestAnimationFrame(() => moveModeGlider(wsEl.querySelector('[data-ws-tab].active')));

    wsEl.querySelectorAll('[data-ws-tab]').forEach(tb => {
      tb.addEventListener('click', () => {
        const nextTab = tb.getAttribute('data-ws-tab') || 'roadmap';
        if (nextTab === activeSkillTab) return;
        activeSkillTab = nextTab;
        renderWorkspace(skillName, catTitle, true);
      });
    });

    bindPanelEvents(skillName, data);

    const expandBtn = document.getElementById('expandSkillModalBtn');
    if (expandBtn) {
      expandBtn.addEventListener('click', () => openSkillModal(skillName, catTitle));
    }
  }

  function renderTabsAndList() {
    tabsEl.innerHTML = categories.map((cat, idx) => `
      <button type="button" role="tab" aria-selected="${idx === activeCatIdx}" class="skill-cat-tab ${idx === activeCatIdx ? 'active' : ''}" data-cat-idx="${idx}">
        <span aria-hidden="true">${cat.icon}</span>
        <span>${cat.title}</span>
      </button>
    `).join('');

    requestAnimationFrame(() => moveSkillGlider(tabsEl.querySelector('.skill-cat-tab.active')));

    const curCat = categories[activeCatIdx];
    if (!curCat.skills.includes(activeSkillName)) {
      activeSkillName = curCat.skills[0];
    }

    listEl.innerHTML = `
      <div class="skill-list-header">
        <span class="skill-list-title">${curCat.title}</span>
        <span class="skill-list-count tabular-nums">${curCat.skills.length} skills</span>
      </div>
      <div class="skill-item-glider" id="skillItemGlider" aria-hidden="true"></div>
      ${curCat.skills.map((skill, i) => `
        <button type="button" class="skill-item-btn skill-item-enter ${skill === activeSkillName ? 'selected' : ''}" style="animation-delay:${i * 28}ms" data-skill="${skill}">
          <span>${skill}</span>
          <span class="skill-item-arrow" aria-hidden="true">&#8594;</span>
        </button>
      `).join('')}
    `;

    requestAnimationFrame(() => moveSkillItemGlider(listEl.querySelector('.skill-item-btn.selected')));

    tabsEl.querySelectorAll('.skill-cat-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const nextIdx = parseInt(tab.getAttribute('data-cat-idx'), 10);
        if (nextIdx === activeCatIdx) return;
        activeCatIdx = nextIdx;
        activeSkillName = categories[activeCatIdx].skills[0];
        renderTabsAndList();
      });
    });

    listEl.querySelectorAll('.skill-item-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextSkill = btn.getAttribute('data-skill');
        if (nextSkill === activeSkillName) return;
        activeSkillName = nextSkill;
        listEl.querySelectorAll('.skill-item-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        moveSkillItemGlider(btn);
        renderWorkspace(activeSkillName, curCat.title, false);
      });
    });

    renderWorkspace(activeSkillName, curCat.title, false);
  }

  window.addEventListener('resize', () => {
    moveSkillGlider(tabsEl.querySelector('.skill-cat-tab.active'));
    moveSkillItemGlider(listEl.querySelector('.skill-item-btn.selected'));
    moveModeGlider(wsEl.querySelector('[data-ws-tab].active'));
  });

  renderTabsAndList();
}

function openSkillModal(skillName, category) {
  const overlay = document.getElementById('skillModalOverlay');
  const iconEl = document.getElementById('modalSkillIcon');
  const titleEl = document.getElementById('modalSkillTitle');
  const catEl = document.getElementById('modalSkillCategory');
  const timelineEl = document.getElementById('modalRoadmapTimeline');
  const resourcesEl = document.getElementById('modalResourcesGrid');
  const projectsEl = document.getElementById('modalProjectsList');
  const closeBtn = document.getElementById('skillModalClose');
  if (!overlay || !timelineEl || !resourcesEl || !projectsEl) return;

  const data = getSkillCurriculum(skillName, category);

  if (iconEl) iconEl.innerHTML = SVG_ICONS.code;
  if (titleEl) titleEl.textContent = skillName;
  if (catEl) catEl.textContent = category || 'Technical Skill';

  timelineEl.innerHTML = data.roadmap.map(step => `
    <div class="roadmap-step-item">
      <div class="step-num-badge tabular-nums">${step.step}</div>
      <div>
        <div class="step-title">${step.title}</div>
        <p class="step-desc">${step.desc}</p>
      </div>
    </div>
  `).join('');

  resourcesEl.innerHTML = data.resources.map(res => `
    <a href="${res.url}" target="_blank" rel="noopener noreferrer" class="resource-card-link">
      <div class="resource-card-title-row">
        <span>${res.name}</span>
        <span aria-hidden="true">&#8599;</span>
      </div>
      <p class="resource-card-desc">${res.desc}</p>
    </a>
  `).join('');

  projectsEl.innerHTML = data.projects.map(p => `<li><span>${p}</span></li>`).join('');

  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
  if (closeBtn) closeBtn.focus();
}

function initSkillModal() {
  const overlay = document.getElementById('skillModalOverlay');
  const closeBtn = document.getElementById('skillModalClose');
  const footerBtn = document.getElementById('skillModalCloseFooter');
  if (!overlay) return;

  const close = () => {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (footerBtn) footerBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) close();
  });
}

/* ----------------------------------------------------------------
   10. VERIFIED PROJECTS (Portfolio #1 with Real Live Vercel URL Only; NIVA/n8n in AI Hub)
   ---------------------------------------------------------------- */
function renderProjects() {
  const filtersEl = document.getElementById('projectFilters');
  const gridEl = document.getElementById('projectsGrid');
  if (!gridEl) return;

  const projects = [
    {
      name: 'Personal Portfolio Website',
      description: 'Upgraded Obsidian & Light 3D portfolio featuring calibrated PBR metallic ID card, portrait dot-sculpture dissolve, verified ML benchmarks, and live n8n pipelines.',
      category: 'Web & 3D',
      tags: ['HTML', 'CSS', 'JavaScript', 'Three.js', 'Vercel'],
      repoUrl: 'https://github.com/har-001/Personal-Portfolio-Website',
      liveUrl: PORTFOLIO_URLS.liveSite,
      featured: true,
      icon: SVG_ICONS.globe
    },
    {
      name: 'Diabetes Prediction System',
      description: 'Clinical risk classifier evaluating diagnostic inputs across 6 ML models (XGBoost 75.32%, Random Forest 74.03%, MLP, SVM, KNN, Logistic Regression) with Flask serving.',
      category: 'AI & ML',
      tags: ['Python', 'XGBoost', 'Scikit-Learn', 'Flask'],
      repoUrl: 'https://github.com/harshit-001-it/Diabetes-Prediction',
      liveUrl: null,
      icon: SVG_ICONS.chart
    },
    {
      name: 'Human Emotion Recognition System',
      description: 'Real-time and image facial expression recognizer powered by a fine-tuned MobileNetV2 CNN, FastAPI WebSocket streaming, JWT auth, and a React + Vite client.',
      category: 'AI & ML',
      tags: ['Python', 'MobileNetV2', 'FastAPI', 'React'],
      repoUrl: 'https://github.com/harshit-001-it/Human-Emotion-Recognition-System',
      liveUrl: null,
      icon: SVG_ICONS.brain
    },
    {
      name: 'Rock & Stone Prediction with Sonar',
      description: 'Binary acoustic classifier analyzing sonar signal return bands to separate underwater rock formations from metal mines, with Matplotlib model comparisons.',
      category: 'AI & ML',
      tags: ['Python', 'Scikit-Learn', 'NumPy', 'Matplotlib'],
      repoUrl: 'https://github.com/harshit-001-it/Rock-and-Stone-Prediction-With-Sonar',
      liveUrl: null,
      icon: SVG_ICONS.chart
    },
    {
      name: 'Fake News Prediction',
      description: 'NLP classification tool applying TF-IDF vectorization alongside Logistic Regression, MultinomialNB, SGD, Decision Tree, and Random Forest classifiers with Streamlit UI.',
      category: 'AI & ML',
      tags: ['Python', 'NLP', 'TF-IDF', 'Streamlit'],
      repoUrl: 'https://github.com/harshit-001-it/Fake-News-Prediction',
      liveUrl: null,
      icon: SVG_ICONS.brain
    },
    {
      name: 'Heart Disease Prediction',
      description: 'Supervised classification modeling workflow evaluating cardiovascular indicators to estimate heart disease vulnerability.',
      category: 'AI & ML',
      tags: ['Python', 'Machine Learning', 'Classification'],
      repoUrl: 'https://github.com/harshit-001-it/Heart-Disease-Prediction',
      liveUrl: null,
      icon: SVG_ICONS.chart
    },
    {
      name: 'VedoraAI Market Intelligence Platform',
      description: 'Next.js and FastAPI market intelligence platform combining Yahoo Finance Indian index quotes (NIFTY, SENSEX) with XGBoost market prediction modules.',
      category: 'Web & 3D',
      tags: ['Next.js', 'FastAPI', 'XGBoost', 'Analytics'],
      repoUrl: 'https://github.com/har-001/VedoraAI',
      liveUrl: null,
      icon: SVG_ICONS.chart
    },
    {
      name: 'VedoraAI Trading Bot',
      description: 'Companion predictive market script designed to analyze chart inputs for trend estimation.',
      category: 'AI & ML',
      tags: ['Python', 'Market Data', 'Modeling'],
      repoUrl: 'https://github.com/har-001/VedoraAI-Bot',
      liveUrl: null,
      icon: SVG_ICONS.code
    },
    {
      name: 'AI-Powered Library Management System',
      description: 'Production-structured library system with FastAPI, SQLAlchemy/PostgreSQL, RBAC, semantic search using FAISS & Sentence-Transformers, and a Three.js React UI.',
      category: 'Systems & DB',
      tags: ['FastAPI', 'PostgreSQL', 'FAISS', 'React'],
      repoUrl: 'https://github.com/harshit-001-it/Library-Management-System',
      liveUrl: null,
      icon: SVG_ICONS.database
    },
    {
      name: 'NextGen AI Solutions',
      description: 'React, Tailwind CSS v4, and Motion web build with dual theme persistence and clean interactive layout components.',
      category: 'Web & 3D',
      tags: ['React', 'Tailwind CSS', 'Vite', 'Motion'],
      repoUrl: 'https://github.com/har-001/NextGen-AI-Solutions',
      liveUrl: null,
      icon: SVG_ICONS.globe
    },
    {
      name: 'QR Code Generator Automation',
      description: 'Python script and web frontend for automated high-density QR generation for links and documents.',
      category: 'Systems & DB',
      tags: ['Python', 'Automation', 'HTML/JS'],
      repoUrl: 'https://github.com/har-001/Qr-Generator',
      liveUrl: null,
      icon: SVG_ICONS.code
    }
  ];

  const categories = ['All', 'AI & ML', 'Web & 3D', 'Systems & DB'];
  const filtersWrap = document.getElementById('projectFiltersWrap');
  const filterGlider = document.getElementById('projectFilterGlider');
  let activeProjCat = 'All';
  let projSwapTimer = null;

  function moveProjectGlider(btnEl) {
    if (!filtersWrap || !filterGlider || !btnEl) return;
    const wRect = filtersWrap.getBoundingClientRect();
    const bRect = btnEl.getBoundingClientRect();
    if (!wRect.width || !bRect.width) return;
    filterGlider.style.width = `${bRect.width}px`;
    filterGlider.style.height = `${bRect.height}px`;
    filterGlider.style.transform = `translate3d(${bRect.left - wRect.left}px, ${bRect.top - wRect.top}px, 0)`;
    filterGlider.style.opacity = '1';
  }

  function bindCardSpotlight() {
    gridEl.querySelectorAll('.project-card').forEach(card => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(1)}px`);
        card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(1)}px`);
      }, { passive: true });
    });
  }

  if (filtersEl) {
    filtersEl.innerHTML = categories.map((cat, idx) => {
      const cnt = cat === 'All' ? projects.length : projects.filter(p => p.category === cat).length;
      return `
        <button type="button" class="filter-btn ${idx === 0 ? 'active' : ''}" data-cat="${cat}">
          <span>${cat}</span>
          <span class="filter-count tabular-nums">${cnt}</span>
        </button>`;
    }).join('');

    requestAnimationFrame(() => moveProjectGlider(filtersEl.querySelector('.filter-btn.active')));
    window.addEventListener('resize', () => moveProjectGlider(filtersEl.querySelector('.filter-btn.active')));

    filtersEl.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextCat = btn.getAttribute('data-cat');
        if (nextCat === activeProjCat) return;
        activeProjCat = nextCat;
        filtersEl.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        moveProjectGlider(btn);
        drawProjects(nextCat, true);
      });
    });
  }

  function paintProjects(cat) {
    const list = cat === 'All' ? projects : projects.filter(p => p.category === cat);
    gridEl.innerHTML = list.map((p, idx) => `
      <article class="project-card studio-card proj-card-enter ${p.featured ? 'featured-project' : ''}" style="animation-delay:${idx * 52}ms">
        <div>
          ${p.featured ? '<div class="project-featured-badge"><span class="live-pulse-dot" aria-hidden="true"></span><span>Featured &bull; Live Deployment</span></div>' : ''}
          <div class="project-card-header">
            <div class="project-icon-box" aria-hidden="true">${p.icon}</div>
            <div class="project-links-row">
              ${p.liveUrl ? `
                <a href="${p.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn-live-preview">
                  <span>Live Site</span>
                  <span aria-hidden="true">&#8599;</span>
                </a>
              ` : ''}
              <a href="${p.repoUrl}" target="_blank" rel="noopener noreferrer" class="icon-link" title="Inspect Source on GitHub" aria-label="View ${p.name} source code on GitHub">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
              </a>
            </div>
          </div>
          <h3 class="project-title">${p.name}</h3>
          <p class="project-desc">${p.description}</p>
        </div>
        <div class="project-tags">
          ${(p.featured ? p.tags : p.tags.slice(0, 3)).map(t => `<span class="tech-tag">${t}</span>`).join('')}
        </div>
      </article>
    `).join('');
    bindCardSpotlight();
  }

  function drawProjects(cat, animateSwap) {
    if (projSwapTimer) { clearTimeout(projSwapTimer); projSwapTimer = null; }
    if (animateSwap && !isReducedMotionPreferred()) {
      gridEl.classList.add('is-swapping');
      projSwapTimer = setTimeout(() => {
        paintProjects(cat);
        gridEl.classList.remove('is-swapping');
      }, 145);
    } else {
      paintProjects(cat);
    }
  }

  drawProjects('All', false);
}

/* ----------------------------------------------------------------
   11. EVIDENCE-BASED CASE STUDIES (Real Source Evidence & Verified Results)
   ---------------------------------------------------------------- */
const CASE_STUDIES_DATA = [
  {
    id: 'diabetes-ml',
    kicker: 'Healthcare Classification • Evaluated',
    title: 'Diabetes Risk Prediction Pipeline',
    metricBadge: 'XGBoost: 75.32% Acc',
    repoUrl: 'https://github.com/harshit-001-it/Diabetes-Prediction',
    summary: 'Multi-model tabular classification benchmark trained on diabetes.csv with StandardScaler preprocessing and Flask API inference.',
    bars: [
      { label: 'XGBoost', val: 75.32, top: true },
      { label: 'Random Forest', val: 74.03 },
      { label: 'MLP Classifier', val: 74.03 },
      { label: 'SVM (RBF)', val: 74.03 },
      { label: 'KNN', val: 72.73 },
      { label: 'Logistic Reg.', val: 70.78 }
    ],
    objective: 'Predict binary diabetes risk from clinical indicators using repeatable preprocessing and model comparison.',
    dataset: 'diabetes.csv committed inside @harshit-001-it/Diabetes-Prediction.',
    preparation: 'Feature scaling via serialized StandardScaler (scaler.pkl) prior to estimator evaluation.',
    methods: 'Trained and compared 6 distinct supervised classifiers recorded inside model_results.json.',
    evaluationTable: [
      { model: 'XGBoost', acc: '75.32%', prec: '74.97%', rec: '75.32%' },
      { model: 'Random Forest', acc: '74.03%', prec: '73.37%', rec: '74.03%' },
      { model: 'MLP Classifier', acc: '74.03%', prec: '73.64%', rec: '74.03%' },
      { model: 'SVM (RBF)', acc: '74.03%', prec: '73.37%', rec: '74.03%' },
      { model: 'K-Nearest Neighbors', acc: '72.73%', prec: '72.15%', rec: '72.73%' },
      { model: 'Logistic Regression', acc: '70.78%', prec: '69.89%', rec: '70.78%' }
    ],
    limitations: 'Trained on a compact clinical tabular cohort; requires clinical calibration and external validation before medical usage.',
    runSteps: 'git clone https://github.com/harshit-001-it/Diabetes-Prediction\npip install -r requirements.txt\npython app.py'
  },
  {
    id: 'emotion-cnn',
    kicker: 'Computer Vision • Deep Learning',
    title: 'Human Emotion Recognition System',
    metricBadge: 'MobileNetV2 + WS',
    repoUrl: 'https://github.com/harshit-001-it/Human-Emotion-Recognition-System',
    summary: 'Real-time webcam and static image emotion classification using fine-tuned MobileNetV2, FastAPI WebSockets, JWT auth, and a Vite/React dashboard.',
    bars: null,
    objective: 'Serve low-latency facial expression classification from both uploaded photographs and live camera streams.',
    dataset: 'Repository data/ pipeline feeding fine-tuned MobileNetV2 weights; exact offline test accuracy metric not stored as JSON in repo (kept unfabricated).',
    preparation: 'Face detection cropping followed by image tensor resizing for MobileNetV2 input layers.',
    methods: 'FastAPI WebSocket server streaming frame predictions to React/Vite client with JWT token validation and rate limiting.',
    evaluationTable: null,
    limitations: 'Live classification confidence depends on ambient lighting, camera angle, and occlusion; offline test score omitted because no benchmark JSON is committed.',
    runSteps: 'git clone https://github.com/harshit-001-it/Human-Emotion-Recognition-System\ndocker-compose up --build'
  },
  {
    id: 'sonar-ml',
    kicker: 'Acoustic Signal Modeling',
    title: 'Rock & Stone Prediction with Sonar',
    metricBadge: 'Scikit-Learn Pipeline',
    repoUrl: 'https://github.com/harshit-001-it/Rock-and-Stone-Prediction-With-Sonar',
    summary: '60-band sonar energy reflection classifier differentiating seabed rocks from metal cylinders, shipped with Flask serving and model_comparison.png.',
    bars: null,
    objective: 'Automate binary classification of underwater sonar bounces cleanly into Rock vs Mine categories.',
    dataset: 'Sonar return numeric bands processed in Sonar_main.py; visual comparison exported in repo as model_comparison.png.',
    preparation: 'Feature standardization via scaler.pkl prior to estimator fit & persistence to best_model.pkl.',
    methods: 'Scikit-Learn model benchmarking and Matplotlib metric visualization wired into app.py HTML form UI.',
    evaluationTable: null,
    limitations: 'Narrow domain 60-band numeric input format requires exact feature ordering; generalization outside benchmark sonar frequencies is unverified.',
    runSteps: 'git clone https://github.com/harshit-001-it/Rock-and-Stone-Prediction-With-Sonar\npip install -r requirements.txt\npython app.py'
  },
  {
    id: 'fake-news-nlp',
    kicker: 'NLP Text Classification',
    title: 'Fake News Classifier & Multi-Model Eval',
    metricBadge: 'TF-IDF + 5 Models',
    repoUrl: 'https://github.com/harshit-001-it/Fake-News-Prediction',
    summary: 'Text preprocessing and TF-IDF vectorization pipeline comparing Logistic Regression, SGD, MultinomialNB, Decision Tree, and Random Forest in Streamlit.',
    bars: null,
    objective: 'Flag potentially fabricated news text using interpretable statistical NLP features alongside multiple classifier families.',
    dataset: 'Labelled article text stored under data/ in @harshit-001-it/Fake-News-Prediction.',
    preparation: 'Regex punctuation stripping and lowercasing prior to TF-IDF vector extraction in fake_news_main.py.',
    methods: 'Parallel training of 5 scikit-learn classifiers scored by accuracy_score and f1_score metrics.',
    evaluationTable: null,
    limitations: 'Static TF-IDF vocabulary suffers from temporal topic drift without periodic retraining; cannot verify breaking world events without external fact sources.',
    runSteps: 'git clone https://github.com/harshit-001-it/Fake-News-Prediction\npython fake_news_main.py'
  }
];

function renderCaseStudies() {
  const grid = document.getElementById('caseStudiesGrid');
  if (!grid) return;

  grid.innerHTML = CASE_STUDIES_DATA.map(cs => `
    <article class="case-card studio-card">
      <div class="case-card-top">
        <div>
          <span class="case-kicker">${cs.kicker}</span>
          <h3 class="case-title">${cs.title}</h3>
        </div>
        <span class="case-metric-highlight tabular-nums">${cs.metricBadge}</span>
      </div>
      <p class="case-summary">${cs.summary}</p>
      ${cs.bars ? `
        <div class="case-chart-preview" role="img" aria-label="Verified model accuracy chart from model_results.json">
          ${cs.bars.map(b => `
            <div class="case-bar-row ${b.top ? 'top-model' : ''}">
              <span class="case-bar-label">${b.label}</span>
              <div class="case-bar-track"><div class="case-bar-fill" style="width:${b.val}%;"></div></div>
              <span class="case-bar-val tabular-nums">${b.val.toFixed(2)}%</span>
            </div>
          `).join('')}
        </div>
      ` : ''}
      <div class="case-inline-details">
        <div class="case-inline-block">
          <h4>Objective &amp; Dataset</h4>
          <p>${cs.objective} <strong>Evidence:</strong> ${cs.dataset}</p>
        </div>
        <div class="case-inline-block">
          <h4>Workflow &amp; Methodology</h4>
          <p>${cs.preparation} ${cs.methods}</p>
        </div>
        ${cs.evaluationTable ? `
          <div class="case-inline-block">
            <h4>Recorded Results (model_results.json)</h4>
            <table class="case-inline-table tabular-nums">
              <thead><tr><th>Model</th><th>Acc</th><th>Prec</th><th>Rec</th></tr></thead>
              <tbody>
                ${cs.evaluationTable.map(r => `<tr><td>${r.model}</td><td>${r.acc}</td><td>${r.prec}</td><td>${r.rec}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}
        <div class="case-inline-block">
          <h4>Scope &amp; Takeaways</h4>
          <p>${cs.limitations}</p>
        </div>
      </div>
      <div class="case-card-footer">
        <button type="button" class="case-report-btn" data-case-id="${cs.id}">Open Full Report View</button>
        <a href="${cs.repoUrl}" target="_blank" rel="noopener noreferrer" class="case-repo-link">GitHub Source &#8599;</a>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.case-report-btn').forEach(btn => {
    btn.addEventListener('click', () => openCaseStudyModal(btn.getAttribute('data-case-id')));
  });
}

function openCaseStudyModal(id) {
  const cs = CASE_STUDIES_DATA.find(x => x.id === id);
  const overlay = document.getElementById('caseStudyModalOverlay');
  const titleEl = document.getElementById('caseModalTitle');
  const kickerEl = document.getElementById('caseModalKicker');
  const subEl = document.getElementById('caseModalSubtitle');
  const bodyEl = document.getElementById('caseModalBody');
  const repoEl = document.getElementById('caseModalRepoLink');
  const closeBtn = document.getElementById('caseModalClose');
  if (!cs || !overlay || !bodyEl) return;

  if (kickerEl) kickerEl.textContent = cs.kicker;
  if (titleEl) titleEl.textContent = cs.title;
  if (subEl) subEl.textContent = cs.summary;
  if (repoEl) repoEl.href = cs.repoUrl;

  bodyEl.innerHTML = `
    <div class="case-report-block"><h4>01 Objective</h4><p>${cs.objective}</p></div>
    <div class="case-report-block"><h4>02 Dataset &amp; Source Evidence</h4><p>${cs.dataset}</p></div>
    <div class="case-report-block"><h4>03 Data Preparation &amp; Methods</h4><p>${cs.preparation} ${cs.methods}</p></div>
    ${cs.evaluationTable ? `
      <div class="case-report-block">
        <h4>04 Recorded Evaluation Metrics (model_results.json)</h4>
        <table class="case-metrics-table tabular-nums">
          <thead><tr><th>Model</th><th>Accuracy</th><th>Precision</th><th>Recall</th></tr></thead>
          <tbody>
            ${cs.evaluationTable.map(r => `<tr><td>${r.model}</td><td>${r.acc}</td><td>${r.prec}</td><td>${r.rec}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    ` : ''}
    <div class="case-report-block"><h4>05 Limitations &amp; Scope</h4><p>${cs.limitations}</p></div>
    <div class="case-report-block"><h4>06 Local Setup Instructions</h4><pre class="case-code-block">${cs.runSteps}</pre></div>
  `;

  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
  if (closeBtn) closeBtn.focus();
}

function initCaseStudyModal() {
  const overlay = document.getElementById('caseStudyModalOverlay');
  const closeBtn = document.getElementById('caseModalClose');
  const footerBtn = document.getElementById('caseModalCloseFooter');
  if (!overlay) return;

  const close = () => {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (footerBtn) footerBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) close();
  });
}

/* ----------------------------------------------------------------
   12. VERIFIED CERTIFICATES & DOCUMENTS
   ---------------------------------------------------------------- */
const certificateData = [
  {
    id: 1,
    title: 'AI Web Development Internship Letter 1',
    issuer: 'Inamigos Foundation',
    date: 'Jul 2026',
    desc: 'Completion letter acknowledging AI Web Development internship contribution to the NGO donation platform.',
    skills: ['AI Web Development', 'Frontend Structure', 'NGO Platform'],
    file: 'Certificates/Inamigos Completion letter 1.pdf'
  },
  {
    id: 2,
    title: 'AI Web Development Internship Letter 2',
    issuer: 'Inamigos Foundation',
    date: 'Aug 2026',
    desc: 'Completion letter documenting subsequent full-stack module replication and delivery.',
    skills: ['Full-Stack Modules', 'Responsive Layout', 'Code Standards'],
    file: 'Certificates/Inamigos Completion letter 2.pdf'
  },
  {
    id: 3,
    title: 'Python Programming Internship Certificate',
    issuer: 'InternPe',
    date: 'Jun 2025',
    desc: 'Certificate awarded for completing the one-month Python programming internship.',
    skills: ['Python', 'Data Structures', 'Modular Programs'],
    file: 'Certificates/InternPe Completion Letter.png'
  },
  {
    id: 4,
    title: 'Advance Internet of Things (IoT) Training',
    issuer: 'Technoledge Eduresearch & IIMT',
    date: 'Academic Program',
    desc: 'Certificate of completion for the IoT engineering workshop and practical requirements.',
    skills: ['IoT Systems', 'Sensor Interfacing', 'Embedded Basics'],
    file: 'Certificates/PrintMerge1 373.pdf'
  },
  {
    id: 5,
    title: 'Technical Training Completion Record',
    issuer: 'Technoledge Eduresearch / IIMT',
    date: 'May Batch',
    desc: 'Technical completion document issued during IIMT College training coursework.',
    skills: ['Applied Engineering', 'Systems Integration'],
    file: 'Certificates/IIMT May batch 99.pdf'
  },
  {
    id: 6,
    title: 'Technical Certification Archive Record',
    issuer: 'AKTU / IIMT Verification',
    date: 'May 2025',
    desc: 'Archived technical workshop completion PDF preserved in repository.',
    skills: ['Python', 'Applied IT Concepts'],
    file: 'Certificates/1746987610367.pdf'
  },
  {
    id: 7,
    title: 'Workshop & Practical Training Credential',
    issuer: 'Softpro India / Technical Program',
    date: 'Workshop',
    desc: 'Practical engineering training credential stored in repository image archive.',
    skills: ['Software Tooling', 'Applied Programming'],
    file: 'Certificates/1746506117256.jpeg'
  }
];

function renderCertificates() {
  const container = document.getElementById('certificatesGrid');
  const stageEl = document.getElementById('certLiveStage');
  const filtersEl = document.getElementById('certFilters');
  if (!container) return;

  const enriched = certificateData.map(c => ({
    ...c,
    kind: /internship/i.test(c.title) ? 'Internships' : 'Training'
  }));

  let activeFilter = 'All';
  let activeCertId = enriched[0].id;
  let stageRenderToken = 0;
  let hoverPreviewTimer = null;

  function renderStage(cert) {
    if (!stageEl || !cert) return;
    const myToken = ++stageRenderToken;
    const encodedPath = encodeURI(cert.file);
    const isImg = /\.(png|jpe?g|webp)$/i.test(cert.file);
    const mediaHtml = isImg
      ? `<img src="${encodedPath}" alt="${cert.title}" class="cert-stage-asset" />`
      : `<iframe src="${encodedPath}#view=FitH" title="${cert.title} Inline Preview" class="cert-stage-asset"></iframe>`;

    stageEl.innerHTML = `
      <div class="cert-stage-media is-cert-loading">
        <div class="cert-skeleton-overlay" aria-hidden="true">
          <div class="cert-skel-head"></div>
          <div class="cert-skel-line w-85"></div>
          <div class="cert-skel-line w-65"></div>
          <div class="cert-skel-seal"></div>
          <div class="cert-skel-status">Loading credential...</div>
        </div>
        ${mediaHtml}
      </div>
      <div class="cert-stage-meta">
        <div>
          <span class="cert-stage-issuer">${cert.issuer} &bull; ${cert.date}</span>
          <h3 class="cert-stage-title">${cert.title}</h3>
          <p class="cert-stage-desc">${cert.desc}</p>
        </div>
        <div class="cert-stage-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="certExpandModalBtn">Fullscreen View</button>
          <a href="${cert.file}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Open File &#8599;</a>
        </div>
      </div>
    `;

    const mediaBox = stageEl.querySelector('.cert-stage-media');
    const assetEl = stageEl.querySelector('.cert-stage-asset');
    const t0 = performance.now();
    const minSkelMs = isImg ? 280 : 380;
    let done = false;

    const finishLoad = () => {
      if (done || myToken !== stageRenderToken) return;
      done = true;
      const wait = Math.max(0, minSkelMs - (performance.now() - t0));
      setTimeout(() => {
        if (myToken !== stageRenderToken) return;
        if (assetEl) assetEl.classList.add('is-ready');
        if (mediaBox) mediaBox.classList.remove('is-cert-loading');
      }, wait);
    };

    if (assetEl) {
      assetEl.addEventListener('load', finishLoad, { once: true });
      assetEl.addEventListener('error', finishLoad, { once: true });
      if (isImg && assetEl.complete && assetEl.naturalWidth > 0) finishLoad();
      if (!isImg) setTimeout(finishLoad, 2200);
    }

    const expandBtn = document.getElementById('certExpandModalBtn');
    if (expandBtn) expandBtn.addEventListener('click', () => openCertModal(cert.id));
  }

  function renderLedger() {
    const list = activeFilter === 'All' ? enriched : enriched.filter(c => c.kind === activeFilter);
    if (!list.find(c => c.id === activeCertId) && list.length) {
      activeCertId = list[0].id;
    }

    container.innerHTML = list.map((cert, idx) => {
      const isImg = /\.(png|jpe?g|webp)$/i.test(cert.file);
      const thumb = isImg
        ? `<img src="${encodeURI(cert.file)}" alt="" class="cert-row-thumb" />`
        : `<span class="cert-row-badge">PDF</span>`;
      const selected = cert.id === activeCertId;
      return `
        <button type="button" role="option" aria-selected="${selected}" class="cert-ledger-row ${selected ? 'active' : ''}" data-cert-id="${cert.id}">
          <span class="cert-row-index tabular-nums">${String(idx + 1).padStart(2, '0')}</span>
          <span class="cert-row-media">${thumb}</span>
          <span class="cert-row-body">
            <span class="cert-row-title">${cert.title}</span>
            <span class="cert-row-sub">${cert.issuer} &bull; ${cert.date}</span>
          </span>
          <span class="cert-row-arrow" aria-hidden="true">&#8594;</span>
        </button>
      `;
    }).join('');

    const cur = list.find(c => c.id === activeCertId) || list[0];
    renderStage(cur);

    container.querySelectorAll('.cert-ledger-row').forEach(row => {
      const id = parseInt(row.getAttribute('data-cert-id'), 10);
      const select = (force) => {
        if (!force && id === activeCertId) return;
        activeCertId = id;
        container.querySelectorAll('.cert-ledger-row').forEach(r => {
          const on = parseInt(r.getAttribute('data-cert-id'), 10) === id;
          r.classList.toggle('active', on);
          r.setAttribute('aria-selected', String(on));
        });
        renderStage(enriched.find(c => c.id === id));
      };
      row.addEventListener('mouseenter', () => {
        if (hoverPreviewTimer) clearTimeout(hoverPreviewTimer);
        hoverPreviewTimer = setTimeout(() => select(false), 85);
      });
      row.addEventListener('mouseleave', () => {
        if (hoverPreviewTimer) { clearTimeout(hoverPreviewTimer); hoverPreviewTimer = null; }
      });
      row.addEventListener('focus', () => select(false));
      row.addEventListener('click', () => {
        if (hoverPreviewTimer) { clearTimeout(hoverPreviewTimer); hoverPreviewTimer = null; }
        select(false);
        if (window.innerWidth <= 960) openCertModal(id);
      });
    });
  }

  if (filtersEl) {
    const cats = ['All', 'Internships', 'Training'];
    filtersEl.innerHTML = cats.map((cat, idx) => `
      <button type="button" class="filter-btn ${idx === 0 ? 'active' : ''}" data-cert-cat="${cat}">
        <span>${cat}</span>
        <span class="filter-count tabular-nums">${cat === 'All' ? enriched.length : enriched.filter(c => c.kind === cat).length}</span>
      </button>
    `).join('');

    filtersEl.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        filtersEl.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.getAttribute('data-cert-cat') || 'All';
        renderLedger();
      });
    });
  }

  renderLedger();
}

function openCertModal(certId) {
  const cert = certificateData.find(c => c.id === certId);
  const overlay = document.getElementById('certModalOverlay');
  const titleEl = document.getElementById('certModalTitle');
  const issuerEl = document.getElementById('certModalIssuer');
  const previewEl = document.getElementById('certModalPreview');
  const descEl = document.getElementById('certModalDesc');
  const skillsEl = document.getElementById('certModalSkills');
  const verifyEl = document.getElementById('certModalVerifyLink');
  const closeBtn = document.getElementById('certModalClose');
  if (!cert || !overlay) return;

  if (titleEl) titleEl.textContent = cert.title;
  if (issuerEl) issuerEl.textContent = `${cert.issuer} • ${cert.date}`;
  if (previewEl) {
    const encodedPath = encodeURI(cert.file);
    if (/\.(png|jpe?g|webp)$/i.test(cert.file)) {
      previewEl.innerHTML = `<img src="${encodedPath}" alt="${cert.title}" />`;
    } else {
      previewEl.innerHTML = `<iframe src="${encodedPath}#view=FitH" title="${cert.title} Preview" loading="lazy"></iframe>`;
    }
  }
  if (descEl) descEl.textContent = cert.desc;
  if (skillsEl) skillsEl.innerHTML = cert.skills.map(s => `<li><span>${s}</span></li>`).join('');
  if (verifyEl) verifyEl.href = cert.file;

  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
  if (closeBtn) closeBtn.focus();
}

function initCertificateModal() {
  const overlay = document.getElementById('certModalOverlay');
  const closeBtn = document.getElementById('certModalClose');
  const dismissBtn = document.getElementById('certModalDismissBtn');
  if (!overlay) return;

  const close = () => {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (dismissBtn) dismissBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) close();
  });
}

/* ----------------------------------------------------------------
   13. VALIDATED CONTACT FORM (Honest Server Status + Mailto Fallback)
   ---------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const statusEl = document.getElementById('formStatus');
  const submitBtn = document.getElementById('contactSubmitBtn');
  if (!form || !statusEl) return;

  function setStatus(cls, html) {
    statusEl.className = `form-status ${cls}`;
    statusEl.innerHTML = html;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = (document.getElementById('contactName').value || '').trim();
    const email = (document.getElementById('contactEmail').value || '').trim();
    const subject = (document.getElementById('contactSubject').value || '').trim();
    const message = (document.getElementById('contactMessage').value || '').trim();
    const website = (document.getElementById('contactWebsite').value || '').trim();

    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || subject.length < 3 || message.length < 10) {
      setStatus('is-err', 'Please complete all fields with a valid email and at least 10 characters in your message.');
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    setStatus('is-info', 'Submitting inquiry to server relay...');

    const mailtoFallback = `mailto:${PORTFOLIO_URLS.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    try {
      const resp = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ name, email, subject, message, website })
      });
      clearTimeout(timer);

      let payload = {};
      try { payload = await resp.json(); } catch (err) { }

      if (resp.ok && payload.ok) {
        setStatus('is-ok', 'Inquiry delivered cleanly via server mail relay.');
        form.reset();
      } else if (resp.status === 503 || payload.status === 'unconfigured') {
        setStatus(
          'is-err',
          `Automated contact relay is not configured on this server yet. <a href="${mailtoFallback}" style="text-decoration:underline;">Click here to email ${PORTFOLIO_URLS.email} directly</a>.`
        );
      } else {
        setStatus(
          'is-err',
          `${payload.error || 'Could not confirm delivery from server.'} <a href="${mailtoFallback}" style="text-decoration:underline;">Use direct email fallback</a>.`
        );
      }
    } catch (err) {
      clearTimeout(timer);
      setStatus(
        'is-err',
        `Server contact endpoint unreachable in this environment. <a href="${mailtoFallback}" style="text-decoration:underline;">Open mail client to send to ${PORTFOLIO_URLS.email}</a>.`
      );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

/* ----------------------------------------------------------------
   13. SPATIAL 3D BENTO CARD PERSPECTIVE TILT (Fine Pointer Desktop)
   ---------------------------------------------------------------- */
function initInteractive3DCardTilt() {
  if (isReducedMotionPreferred()) return;
  if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  let activeCard = null;

  document.addEventListener('pointermove', (e) => {
    const card = e.target && e.target.closest ? e.target.closest('.studio-card') : null;
    if (activeCard && activeCard !== card) {
      activeCard.style.setProperty('--rx', '0deg');
      activeCard.style.setProperty('--ry', '0deg');
      activeCard = null;
    }
    if (!card) return;
    activeCard = card;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const nx = px / rect.width;
    const ny = py / rect.height;
    const rx = (0.5 - ny) * 5;
    const ry = (nx - 0.5) * 5;
    card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    card.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
    card.style.setProperty('--mx-px', `${px.toFixed(1)}px`);
    card.style.setProperty('--my-px', `${py.toFixed(1)}px`);
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    if (activeCard) {
      activeCard.style.setProperty('--rx', '0deg');
      activeCard.style.setProperty('--ry', '0deg');
      activeCard = null;
    }
  });
}

/* ----------------------------------------------------------------
   14. INLINE RESUME PREVIEW MODAL (Updated Harshit_Mishra_Resume New.pdf)
   ---------------------------------------------------------------- */
function initResumeModal() {
  const overlay = document.getElementById('resumeModalOverlay');
  const closeBtn = document.getElementById('resumeModalClose');
  const frame = document.getElementById('resumePdfFrame');
  const triggers = document.querySelectorAll('[data-open-resume="true"]');
  if (!overlay || !triggers.length) return;

  const RESUME_SRC = 'Harshit_Mishra_Resume%20New.pdf#view=FitH';
  let loaded = false;

  function openResume(e) {
    if (e) e.preventDefault();
    if (frame && !loaded) {
      frame.src = RESUME_SRC;
      loaded = true;
    }
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  }

  function closeResume() {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  triggers.forEach((el) => el.addEventListener('click', openResume));
  if (closeBtn) closeBtn.addEventListener('click', closeResume);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeResume();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) {
      closeResume();
    }
  });
}
