/**
 * HARSHIT MISHRA — AUTONOMOUS AI HUB ENGINE
 * Real Live Search Pipelines (Remotive, ArbeitNow, Freelancer Active Projects API)
 * Grounded 1-Click Auto-Fill Kit + Optional Live n8n Webhook Dispatch
 * Sentinel-01 Upgraded to Full PBR Studio Pipeline (HDRI, Soft Shadows, Planar Mirror, Volumetric Fog & Particles)
 */

// Attach deployed NIVA live URL here once hosting is complete
const NIVA_DIRECT_LIVE_URL = '';

const CANDIDATE_DOSSIER = {
  name: 'Harshit Mishra',
  email: 'harshitmishra1208@gmail.com',
  phone: '+91 8299608457',
  portfolioUrl: 'https://personal-portfolio-website-26gf.vercel.app/',
  resumeUrl: 'https://personal-portfolio-website-26gf.vercel.app/Harshit_Mishra_Resume%20New.pdf',
  githubPrimary: 'https://github.com/har-001',
  githubSecondary: 'https://github.com/harshit-001-it',
  linkedin: 'https://linkedin.com/in/harshit-mishra-51275b219',
  skills: [
    'python', 'java', 'c++', 'javascript', 'machine learning', 'ml', 'ai',
    'tensorflow', 'keras', 'scikit-learn', 'xgboost', 'opencv', 'nlp', 'llm',
    'pandas', 'numpy', 'matplotlib', 'react', 'next.js', 'flask', 'fastapi',
    'streamlit', 'mysql', 'git', 'linux', 'data', 'analytics', 'n8n'
  ]
};

document.addEventListener('DOMContentLoaded', () => {
  initHubThemeSync();
  initWebhookSettings();
  initHubControllers();
  // Defer heavy WebGL stages until browser is idle so AI Hub paints instantaneously!
  const startStages = () => {
    initHubSpaceCanvas();
    initSentinelPatrol3D();
  };
  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(startStages, { timeout: 600 });
  } else {
    setTimeout(startStages, 160);
  }
});

function readSessionCache(key, ttlMs = 300000) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    if (!obj || Date.now() - obj.ts > ttlMs) return null;
    return obj.data;
  } catch (e) { return null; }
}

function writeSessionCache(key, data) {
  try { sessionStorage.setItem(key, JSON.stringify({ ts: Date.now(), data })); } catch (e) {}
}

function isHubLightTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' || document.body.classList.contains('light-theme');
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function scoreSkillOverlap(text) {
  const lower = (text || '').toLowerCase();
  let hits = 0;
  CANDIDATE_DOSSIER.skills.forEach((s) => { if (lower.includes(s)) hits += 1; });
  return Math.min(98, 68 + hits * 5);
}

function readLocalWebhooks() {
  try {
    return JSON.parse(localStorage.getItem('harshit_n8n_webhooks') || '{}');
  } catch (e) {
    return {};
  }
}

/* ----------------------------------------------------------------
   1. THEME SYNC & LOCAL N8N WEBHOOK SETTINGS
   ---------------------------------------------------------------- */
function initHubThemeSync() {
  const btn = document.getElementById('hubThemeToggle');
  const sun = document.getElementById('hubIconSun');
  const moon = document.getElementById('hubIconMoon');

  function apply(theme, persist = false) {
    const isLight = theme === 'light';
    document.documentElement.setAttribute('data-theme', theme);
    document.body.classList.toggle('light-theme', isLight);
    if (sun && moon) {
      sun.style.display = isLight ? 'none' : 'block';
      moon.style.display = isLight ? 'block' : 'none';
    }
    if (persist) {
      try { localStorage.setItem('harshit_portfolio_theme', theme); } catch (e) {}
    }
    window.dispatchEvent(new CustomEvent('portfolio-theme-change', { detail: { theme, isLight } }));
  }

  apply(document.documentElement.getAttribute('data-theme') || 'dark', false);
  if (btn) {
    btn.addEventListener('click', () => apply(isHubLightTheme() ? 'dark' : 'light', true));
  }
}

function initWebhookSettings() {
  const toggleBtn = document.getElementById('toggleWebhookConfigBtn');
  const drawer = document.getElementById('webhookConfigDrawer');
  const jobInput = document.getElementById('n8nJobWebhookInput');
  const flInput = document.getElementById('n8nFreelanceWebhookInput');
  const saveBtn = document.getElementById('saveWebhookConfigBtn');
  const testJobBtn = document.getElementById('testJobWebhookBtn');
  const testFlBtn = document.getElementById('testFreelanceWebhookBtn');
  const statusEl = document.getElementById('webhookSaveStatus');

  const stored = readLocalWebhooks();
  if (jobInput && stored.jobWebhookUrl) jobInput.value = stored.jobWebhookUrl;
  if (flInput && stored.freelanceWebhookUrl) flInput.value = stored.freelanceWebhookUrl;

  if (toggleBtn && drawer) {
    toggleBtn.addEventListener('click', () => {
      const hidden = drawer.style.display === 'none';
      drawer.style.display = hidden ? 'block' : 'none';
    });
  }

  async function pingWebhook(kind, urlVal) {
    if (statusEl) statusEl.textContent = `Testing ${kind} webhook...`;
    try {
      const resp = await fetch('/api/n8n-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'test-webhook', kind, webhookUrlOverride: (urlVal || '').trim() || undefined })
      });
      const data = await resp.json();
      if (statusEl) {
        statusEl.textContent = resp.ok && data.ok
          ? `${kind} webhook connected (HTTP ${data.status || 200}).`
          : `${kind} test failed: ${data.error || ('HTTP ' + (data.status || resp.status))}`;
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = `Could not reach /api/n8n-agent (check server deployment).`;
    }
  }

  if (testJobBtn) testJobBtn.addEventListener('click', () => pingWebhook('job', jobInput ? jobInput.value : ''));
  if (testFlBtn) testFlBtn.addEventListener('click', () => pingWebhook('freelance', flInput ? flInput.value : ''));

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      const next = {
        jobWebhookUrl: (jobInput ? jobInput.value : '').trim(),
        freelanceWebhookUrl: (flInput ? flInput.value : '').trim()
      };
      try { localStorage.setItem('harshit_n8n_webhooks', JSON.stringify(next)); } catch (e) {}
      if (statusEl) {
        statusEl.textContent = 'Webhook settings saved locally in browser storage.';
      }
    });
  }
}

/* ----------------------------------------------------------------
   2. PBR BACKGROUND SPACE & SENTINEL-01 MIRROR PATROL STAGE
   ---------------------------------------------------------------- */
function initHubSpaceCanvas() {
  const canvas = document.getElementById('webglCanvas');
  if (!canvas || typeof THREE === 'undefined') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const fx = window.PortfolioStudioFX;
  const isLightInit = isHubLightTheme();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 90;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (fx) fx.applyColorGrading(renderer, isLightInit);
  } catch (e) {
    return;
  }

  scene.fog = new THREE.FogExp2(isLightInit ? 0xf8fafc : 0x05080f, 0.0045);

  const count = 340;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i += 3) {
    pos[i] = (Math.random() - 0.5) * 340;
    pos[i + 1] = (Math.random() - 0.5) * 260;
    pos[i + 2] = (Math.random() - 0.5) * 180;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

  const mat = new THREE.PointsMaterial({
    color: isLightInit ? 0x64748b : 0x7dd3fc,
    map: fx ? fx.createSoftSpriteTexture() : null,
    size: 2.6,
    transparent: true,
    depthWrite: false,
    opacity: 0.34
  });
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);

  window.addEventListener('portfolio-theme-change', (e) => {
    const isLight = Boolean(e.detail && e.detail.isLight);
    if (fx) fx.applyColorGrading(renderer, isLight);
    if (scene.fog) scene.fog.color.setHex(isLight ? 0xf8fafc : 0x05080f);
    mat.color.setHex(isLight ? 0x64748b : 0x7dd3fc);
  });

  function render() {
    if (document.hidden) return;
    requestAnimationFrame(render);
    pts.rotation.y += 0.0005;
    renderer.render(scene, camera);
  }
  render();
}

function initSentinelPatrol3D() {
  const container = document.getElementById('roamingBotContainer');
  const canvas = document.getElementById('roamingBotCanvas');
  const bubbleText = document.getElementById('roamingBubbleText');
  if (!container || !canvas || typeof THREE === 'undefined') return;

  const fx = window.PortfolioStudioFX;
  const isLightInit = isHubLightTheme();

  let width = container.clientWidth || 760;
  let height = container.clientHeight || 220;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
  camera.position.set(0, 1.5, 5.8);
  camera.lookAt(0, 0.1, 0);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    if (fx) fx.applyColorGrading(renderer, isLightInit);
  } catch (e) {
    return;
  }

  let envTex = fx ? fx.createStudioEnvironment(renderer, isLightInit) : null;
  if (envTex) scene.environment = envTex;
  scene.fog = new THREE.FogExp2(isLightInit ? 0xf8fafc : 0x05080f, 0.042);

  const ambient = new THREE.AmbientLight(0xffffff, isLightInit ? 0.52 : 0.44);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xfffaf0, isLightInit ? 0.78 : 1.08);
  keyLight.position.set(3.6, 5.2, 4.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 512;
  keyLight.shadow.mapSize.height = 512;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -4.2;
  keyLight.shadow.camera.right = 4.2;
  keyLight.shadow.camera.top = 2.4;
  keyLight.shadow.camera.bottom = -2.4;
  keyLight.shadow.radius = 4.2;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.15);
  rimLight.position.set(-4, 2.5, -3);
  scene.add(rimLight);

  const deckMat = new THREE.MeshPhysicalMaterial({
    color: isLightInit ? 0xcbd5e1 : 0x12243a,
    metalness: 0.86,
    roughness: 0.24,
    clearcoat: 0.8,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.3
  });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.18, 1.9), deckMat);
  deck.position.set(0, -0.68, 0);
  deck.receiveShadow = true;
  scene.add(deck);

  const DECK_SURFACE_Y = -0.575;
  const mirrorDeck = fx
    ? fx.createPlanarMirrorFloor(renderer, camera, {
        floorY: DECK_SURFACE_Y,
        radius: 3.4,
        resolution: 256,
        isLight: isLightInit,
        lookTarget: new THREE.Vector3(0, 0.15, 0)
      })
    : null;
  if (mirrorDeck) {
    scene.add(mirrorDeck.floorMesh);
    scene.add(mirrorDeck.shadowMesh);
  }

  const volBeam = fx
    ? fx.createVolumetricCone({ radiusTop: 0.25, radiusBot: 1.45, height: 2.8, color: 0x38bdf8, opacity: 0.14 })
    : null;
  if (volBeam) {
    volBeam.mesh.position.set(0, 0.65, 0);
    scene.add(volBeam.mesh);
  }

  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(28 * 3);
  for (let i = 0; i < 28; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 6.5;
    pPos[i * 3 + 1] = -0.4 + Math.random() * 1.4;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x7dd3fc,
    map: fx ? fx.createSoftSpriteTexture() : null,
    size: 0.12,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.72
  });
  const stageParticles = new THREE.Points(pGeo, pMat);
  scene.add(stageParticles);

  const bot = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.44, 0.48),
    new THREE.MeshPhysicalMaterial({
      color: 0x1e3a5f,
      metalness: 0.88,
      roughness: 0.2,
      clearcoat: 0.85,
      envMapIntensity: 1.35
    })
  );
  body.position.y = 0.26;
  body.castShadow = true;
  bot.add(body);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.36, 0.42),
    new THREE.MeshPhysicalMaterial({
      color: 0x0d1b2a,
      metalness: 0.86,
      roughness: 0.22,
      clearcoat: 0.9,
      envMapIntensity: 1.4
    })
  );
  head.position.y = 0.72;
  head.castShadow = true;
  bot.add(head);

  const visor = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.12),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  visor.position.set(0, 0.72, 0.22);
  bot.add(visor);
  scene.add(bot);

  window.addEventListener('portfolio-theme-change', (e) => {
    const isLight = Boolean(e.detail && e.detail.isLight);
    if (fx) {
      fx.applyColorGrading(renderer, isLight);
      const nextEnv = fx.createStudioEnvironment(renderer, isLight);
      if (nextEnv) {
        if (envTex && envTex.dispose) envTex.dispose();
        envTex = nextEnv;
        scene.environment = envTex;
      }
    }
    if (scene.fog) scene.fog.color.setHex(isLight ? 0xf8fafc : 0x05080f);
    ambient.intensity = isLight ? 0.52 : 0.44;
    keyLight.intensity = isLight ? 0.78 : 1.08;
    deckMat.color.setHex(isLight ? 0xdbe4ef : 0x0f172a);
    if (mirrorDeck) mirrorDeck.syncTheme(isLight);
    if (volBeam) {
      volBeam.material.uniforms.uColor.value.setHex(isLight ? 0x0284c7 : 0x38bdf8);
      volBeam.material.uniforms.uOpacity.value = isLight ? 0.05 : 0.09;
    }
  });

  let posX = -2.2;
  let dir = 1;
  let hop = 0;

  container.addEventListener('click', () => {
    hop = 0.28;
    if (bubbleText) bubbleText.textContent = 'Sentinel telemetry synced — n8n search & webhooks ready';
  });

  const clock = new THREE.Clock();
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animate() {
    if (document.hidden) return;
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    if (!reduced) {
      posX += 0.016 * dir;
      if (posX > 2.4 || posX < -2.4) dir *= -1;
      hop *= 0.9;
      bot.position.x = posX;
      bot.position.y = -0.54 + Math.sin(t * 4) * 0.02 + hop;
      bot.rotation.y = dir > 0 ? 0.35 : -0.35;
      if (volBeam) volBeam.mesh.position.x = posX;
      stageParticles.rotation.y = t * 0.08;
    } else {
      bot.position.set(0, -0.54, 0);
    }
    if (mirrorDeck) {
      mirrorDeck.updateReflection(scene, camera, [volBeam ? volBeam.mesh : null, stageParticles, deck]);
    }
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    width = container.clientWidth || 760;
    height = container.clientHeight || 220;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
}

/* ----------------------------------------------------------------
   3. WORKSTATION CONTROLLERS (Independent n8n Runners & NIVA Coming Soon)
   ---------------------------------------------------------------- */
function initHubControllers() {
  const launchNivaBtn = document.getElementById('launchNivaBtn');
  const launchJobBtn = document.getElementById('launchJobAgentBtn');
  const launchFreelanceBtn = document.getElementById('launchFreelanceBtn');

  const nivaModal = document.getElementById('nivaStatusModal');
  const jobModal = document.getElementById('jobAgentModal');
  const freelanceModal = document.getElementById('freelanceModal');

  const closeNivaBtn = document.getElementById('closeNivaModalBtn');
  const dismissNivaBtn = document.getElementById('dismissNivaBtn');
  const closeJobBtn = document.getElementById('closeJobAgentBtn');
  const closeFreelanceBtn = document.getElementById('closeFreelanceBtn');

  const jobAgent = createIndependentJobAgent();
  const freelanceRadar = createIndependentFreelanceRadar();

  function openModal(m) {
    if (!m) return;
    m.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(m) {
    if (!m) return;
    m.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (launchNivaBtn) {
    launchNivaBtn.addEventListener('click', () => {
      const liveUrl = (NIVA_DIRECT_LIVE_URL || '').trim();
      if (liveUrl && /^https?:\/\//i.test(liveUrl)) {
        window.open(liveUrl, '_blank', 'noopener,noreferrer');
      } else {
        openModal(nivaModal);
      }
    });
  }

  if (launchJobBtn) {
    launchJobBtn.addEventListener('click', () => {
      openModal(jobModal);
      jobAgent.runPipeline();
    });
  }

  if (launchFreelanceBtn) {
    launchFreelanceBtn.addEventListener('click', () => {
      openModal(freelanceModal);
      freelanceRadar.runPipeline();
    });
  }

  if (closeNivaBtn) closeNivaBtn.addEventListener('click', () => closeModal(nivaModal));
  if (dismissNivaBtn) dismissNivaBtn.addEventListener('click', () => closeModal(nivaModal));
  if (closeJobBtn) closeJobBtn.addEventListener('click', () => closeModal(jobModal));
  if (closeFreelanceBtn) closeFreelanceBtn.addEventListener('click', () => closeModal(freelanceModal));

  [nivaModal, jobModal, freelanceModal].forEach((m) => {
    if (m) m.addEventListener('click', (e) => { if (e.target === m) closeModal(m); });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(nivaModal);
      closeModal(jobModal);
      closeModal(freelanceModal);
    }
  });
}

/* ----------------------------------------------------------------
   Shared Real n8n Webhook / Backend Dispatch Helper
   ---------------------------------------------------------------- */
async function dispatchWorkflowAction(action, targetData, messageText) {
  const localHooks = readLocalWebhooks();
  const directWebhook = action === 'dispatch-apply'
    ? (localHooks.jobWebhookUrl || '').trim()
    : (localHooks.freelanceWebhookUrl || '').trim();

  const packet = {
    action,
    dispatchedAt: new Date().toISOString(),
    candidate: {
      name: CANDIDATE_DOSSIER.name,
      email: CANDIDATE_DOSSIER.email,
      phone: CANDIDATE_DOSSIER.phone,
      portfolioUrl: CANDIDATE_DOSSIER.portfolioUrl,
      resumeUrl: CANDIDATE_DOSSIER.resumeUrl
    },
    target: targetData,
    generatedMessage: messageText
  };

  // Always relay webhook calls server-side via /api/n8n-agent to prevent CORS failures on user n8n instances
  try {
    const srv = await fetch('/api/n8n-agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action,
        webhookUrlOverride: directWebhook || undefined,
        id: targetData.id,
        title: targetData.title,
        companyOrPlatform: targetData.companyOrPlatform,
        portalUrl: targetData.portalUrl,
        bidAmount: targetData.bidAmount || null,
        message: messageText
      })
    });
    let json = {};
    try { json = await srv.json(); } catch (err) {}
    if (srv.ok && json.ok) {
      return { mode: directWebhook ? 'relayed_local_webhook' : 'server_webhook', ok: true, status: json.webhookStatus, packet };
    }
    return { mode: json.status || 'kit_only', ok: false, reason: json.error || 'No server webhook connected', packet };
  } catch (e) {
    return { mode: 'kit_only', ok: false, reason: 'Running static environment without server webhook', packet };
  }
}

/* ----------------------------------------------------------------
   4. AGENT #1: n8n REAL LIVE JOB SEARCH & 1-CLICK APPLY DISPATCH
   ---------------------------------------------------------------- */
function createIndependentJobAgent() {
  const listEl = document.getElementById('jobsList');
  const countEl = document.getElementById('jobsCount');
  const apiQueryForm = document.getElementById('jobApiQueryForm');
  const apiQueryInput = document.getElementById('jobApiQueryInput');
  const searchInput = document.getElementById('jobSearchInput');
  const typeFilter = document.getElementById('jobTypeFilter');
  const runBtn = document.getElementById('runJobWorkflowBtn');
  const statusEl = document.getElementById('jobPipelineStatus');
  const packetBanner = document.getElementById('jobDispatchPacket');

  const steps = {
    trigger: document.getElementById('jobStepTrigger'),
    fetch: document.getElementById('jobStepFetch'),
    score: document.getElementById('jobStepScore'),
    ready: document.getElementById('jobStepReady')
  };

  let jobs = [];
  let trackedIds = JSON.parse(localStorage.getItem('harshit_logged_jobs') || '[]');
  let isRunning = false;

  function setStep(activeKey, completeKeys = []) {
    Object.entries(steps).forEach(([k, el]) => {
      if (!el) return;
      el.classList.remove('active', 'complete');
      if (completeKeys.includes(k)) el.classList.add('complete');
      else if (k === activeKey) el.classList.add('active');
    });
  }

  function classifyRole(title) {
    const t = (title || '').toLowerCase();
    if (t.includes('ml') || t.includes('ai') || t.includes('machine') || t.includes('vision')) return 'AI / ML';
    if (t.includes('data') || t.includes('analyst')) return 'Data';
    if (t.includes('python') || t.includes('backend') || t.includes('api')) return 'Python';
    return 'Frontend';
  }

  function buildCoverNote(job) {
    return `Hello ${job.company} Hiring Team,\n\nI am Harshit Mishra, a final-year B.Tech (IT) student experienced in Python, Machine Learning (XGBoost, TensorFlow/Keras, OpenCV, NLP), FastAPI/Flask, and React/Next.js.\n\nPortfolio: ${CANDIDATE_DOSSIER.portfolioUrl}\nUpdated Resume: ${CANDIDATE_DOSSIER.resumeUrl}\nGitHub: ${CANDIDATE_DOSSIER.githubPrimary} | ${CANDIDATE_DOSSIER.githubSecondary}\nContact: ${CANDIDATE_DOSSIER.email} | ${CANDIDATE_DOSSIER.phone}\n\nLooking forward to contributing to the ${job.title} role.\n\nBest regards,\nHarshit Mishra`;
  }

  async function handleOneClickApply(job) {
    const note = buildCoverNote(job);
    try { await navigator.clipboard.writeText(note); } catch (e) {}

    if (packetBanner) {
      packetBanner.style.display = 'flex';
      packetBanner.innerHTML = '<div>Executing 1-Click n8n dispatch &amp; preparing Auto-Fill Application Kit...</div>';
    }

    const res = await dispatchWorkflowAction('dispatch-apply', {
      id: job.id,
      title: job.title,
      companyOrPlatform: job.company,
      portalUrl: job.portalUrl
    }, note);

    if (!trackedIds.includes(job.id)) {
      trackedIds.push(job.id);
      localStorage.setItem('harshit_logged_jobs', JSON.stringify(trackedIds));
      render();
    }

    const statusLine = res.ok
      ? `Webhook triggered cleanly (HTTP ${res.status || 200}) for "${escapeHtml(job.title)}"`
      : `n8n webhook not connected (${escapeHtml(res.reason || res.error || 'unconfigured')}) — Auto-Fill Application Packet prepared & cover note copied to clipboard`;

    if (packetBanner) {
      packetBanner.innerHTML = `
        <strong>1-Click Dispatch Telemetry: ${escapeHtml(job.title)} @ ${escapeHtml(job.company)}</strong>
        <div>${statusLine}.</div>
        <div class="dispatch-packet-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="copyFullApplyPacketBtn">Copy Full Form JSON &amp; Cover Note</button>
          <a href="${escapeHtml(job.portalUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Open Official Apply Page &#8599;</a>
        </div>
      `;
      const copyBtn = document.getElementById('copyFullApplyPacketBtn');
      if (copyBtn) {
        copyBtn.addEventListener('click', () => {
          navigator.clipboard.writeText(JSON.stringify(res.packet, null, 2)).then(() => {
            copyBtn.textContent = 'Packet Copied';
          });
        });
      }
    }
    window.open(job.portalUrl, '_blank', 'noopener,noreferrer');
  }

  function render() {
    if (!listEl) return;
    const q = (searchInput ? searchInput.value : '').toLowerCase().trim();
    const t = typeFilter ? typeFilter.value : 'all';

    const filtered = jobs.filter((j) => {
      const mQ = j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q) || j.tags.some((tag) => tag.toLowerCase().includes(q));
      const mT = t === 'all' || j.type === t;
      return mQ && mT;
    });

    if (countEl) countEl.textContent = String(filtered.length);

    if (!filtered.length) {
      listEl.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:24px;color:var(--text-muted);">No matching roles found. Try another keyword in the Live Search bar above.</div>';
      return;
    }

    listEl.innerHTML = filtered.map((j) => {
      const tracked = trackedIds.includes(j.id);
      return `
        <article class="job-card">
          <div>
            <div class="job-card-top">
              <div>
                <span class="job-company">${escapeHtml(j.company)}</span>
                <h4 class="job-title">${escapeHtml(j.title)}</h4>
              </div>
              <span class="job-match-badge tabular-nums">${j.match}% Match</span>
            </div>
            <div class="job-meta-row">
              <span>Location: ${escapeHtml(j.location)}</span>
              <span>Source: ${escapeHtml(j.source || 'Live API')}</span>
            </div>
            <div class="job-tags-row">
              ${j.tags.slice(0, 4).map((tag) => `<span class="tech-tag">${escapeHtml(tag)}</span>`).join('')}
            </div>
          </div>
          <div class="job-actions-row">
            <button type="button" class="btn btn-primary btn-sm apply-dispatch-btn" data-job-id="${escapeHtml(j.id)}">1-Click Auto-Apply &#8599;</button>
            <button type="button" class="log-job-btn ${tracked ? 'logged' : ''}" data-job-id="${escapeHtml(j.id)}">
              ${tracked ? 'Tracked' : '+ Track Role'}
            </button>
          </div>
        </article>
      `;
    }).join('');

    listEl.querySelectorAll('.apply-dispatch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const job = jobs.find((x) => x.id === btn.getAttribute('data-job-id'));
        if (job) handleOneClickApply(job);
      });
    });

    listEl.querySelectorAll('.log-job-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-job-id');
        if (trackedIds.includes(id)) trackedIds = trackedIds.filter((x) => x !== id);
        else trackedIds.push(id);
        localStorage.setItem('harshit_logged_jobs', JSON.stringify(trackedIds));
        render();
      });
    });
  }

  async function runPipeline() {
    if (isRunning) return;
    isRunning = true;
    if (runBtn) runBtn.disabled = true;

    const queryTerm = (apiQueryInput ? apiQueryInput.value : 'python').trim() || 'python';
    const cacheKey = `hub_jobs_${queryTerm.toLowerCase()}`;
    const cachedJobs = readSessionCache(cacheKey);
    if (cachedJobs && cachedJobs.length) {
      jobs = cachedJobs;
      setStep(null, ['trigger', 'fetch', 'score', 'ready']);
      if (statusEl) statusEl.textContent = `[04] Loaded ${jobs.length} cached live roles for "${queryTerm}".`;
      render();
      isRunning = false;
      if (runBtn) runBtn.disabled = false;
      return;
    }

    setStep('trigger', []);
    if (statusEl) statusEl.textContent = `[01] Searching live job APIs for "${queryTerm}"...`;

    setStep('fetch', ['trigger']);
    let fetched = [];
    let feedNote = '';

    // Attempt serverless /api/n8n-agent search first; fallback to direct CORS feeds when running locally on static python server
    try {
      const srv = await fetch('/api/n8n-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'search-jobs', query: queryTerm })
      });
      if (srv.ok) {
        const data = await srv.json();
        if (Array.isArray(data.jobs) && data.jobs.length) {
          fetched = data.jobs;
          feedNote = `Server API Search (${data.sources.join(' + ')})`;
        }
      }
    } catch (e) {}

    if (!fetched.length) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8500);
        const remUrl = `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(queryTerm)}&limit=14`;
        const [remRes, arbRes] = await Promise.allSettled([
          fetch(remUrl, { signal: controller.signal }),
          fetch('https://www.arbeitnow.com/api/job-board-api', { signal: controller.signal })
        ]);
        clearTimeout(timeout);

        if (remRes.status === 'fulfilled' && remRes.value.ok) {
          const d = await remRes.value.json();
          (d.jobs || []).slice(0, 10).forEach((j) => {
            fetched.push({
              id: `rem-${j.id}`,
              company: j.company_name || 'Remote Employer',
              title: j.title,
              type: classifyRole(j.title),
              location: j.candidate_required_location || 'Remote',
              tags: (j.tags && j.tags.length ? j.tags : ['Remote']).slice(0, 4),
              match: scoreSkillOverlap(`${j.title} ${(j.tags || []).join(' ')}`),
              portalUrl: j.url,
              source: 'Remotive Live API'
            });
          });
        }

        if (arbRes.status === 'fulfilled' && arbRes.value.ok) {
          const d2 = await arbRes.value.json();
          const terms = queryTerm.toLowerCase().split(/\s+/).filter(Boolean);
          const matchingArb = (d2.data || []).filter((j) => {
            const hay = `${j.title || ''} ${j.company_name || ''} ${(j.tags || []).join(' ')}`.toLowerCase();
            return terms.some((t) => hay.includes(t));
          });
          matchingArb.slice(0, 8).forEach((j, idx) => {
            fetched.push({
              id: `arb-${idx}-${j.slug}`,
              company: j.company_name || 'Tech Company',
              title: j.title,
              type: classifyRole(j.title),
              location: j.location || (j.remote ? 'Remote' : 'Hybrid'),
              tags: (j.tags && j.tags.length ? j.tags : ['Engineering']).slice(0, 4),
              match: scoreSkillOverlap(`${j.title} ${(j.tags || []).join(' ')}`),
              portalUrl: j.url,
              source: 'ArbeitNow Live API'
            });
          });
        }
        feedNote = fetched.length ? 'Live Browser API Query (Remotive & ArbeitNow)' : 'Live API returned 0 matches for keyword';
      } catch (e) {
        feedNote = 'Network error querying public job APIs';
      }
    }

    setStep('score', ['trigger', 'fetch']);
    jobs = fetched.sort((a, b) => b.match - a.match);
    if (jobs.length) writeSessionCache(cacheKey, jobs);

    setStep(null, ['trigger', 'fetch', 'score', 'ready']);
    if (statusEl) statusEl.textContent = `[04] Live Search Complete — ${jobs.length} roles found for "${queryTerm}" (${feedNote}).`;

    render();
    isRunning = false;
    if (runBtn) runBtn.disabled = false;
  }

  if (apiQueryForm) {
    apiQueryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      runPipeline();
    });
  }
  if (searchInput) searchInput.addEventListener('input', render);
  if (typeFilter) typeFilter.addEventListener('change', render);
  if (runBtn) runBtn.addEventListener('click', runPipeline);

  return { runPipeline };
}

/* ----------------------------------------------------------------
   5. AGENT #2: n8n REAL LIVE FREELANCE GIG RADAR & 1-CLICK BID DISPATCH
   ---------------------------------------------------------------- */
function createIndependentFreelanceRadar() {
  const gigsList = document.getElementById('gigsList');
  const gigsCountEl = document.getElementById('gigsCount');
  const queryForm = document.getElementById('freelanceQueryForm');
  const queryInput = document.getElementById('freelanceQueryInput');
  const proposalText = document.getElementById('proposalText');
  const bidAmountInput = document.getElementById('bidAmountInput');
  const bidCurrencyEl = document.getElementById('bidCurrencyCode');
  const titleEl = document.getElementById('selectedGigTitle');
  const submitBtn = document.getElementById('submitBidBtn');
  const copyBtn = document.getElementById('copyProposalBtn');
  const bidsCountEl = document.getElementById('activeBidsCount');
  const feedbackEl = document.getElementById('bidStatusFeedback');
  const runBtn = document.getElementById('runFreelanceWorkflowBtn');
  const statusEl = document.getElementById('freelancePipelineStatus');

  const steps = {
    trigger: document.getElementById('gigStepTrigger'),
    scan: document.getElementById('gigStepScan'),
    draft: document.getElementById('gigStepDraft'),
    bid: document.getElementById('gigStepBid')
  };

  let activeBrief = null;
  let loadedBriefs = [];
  let sentBids = JSON.parse(localStorage.getItem('harshit_sent_bids') || '[]');
  let isRunning = false;

  if (bidsCountEl) bidsCountEl.textContent = String(sentBids.length);

  function setStep(activeKey, completeKeys = []) {
    Object.entries(steps).forEach(([k, el]) => {
      if (!el) return;
      el.classList.remove('active', 'complete');
      if (completeKeys.includes(k)) el.classList.add('complete');
      else if (k === activeKey) el.classList.add('active');
    });
  }

  function selectBrief(brief) {
    activeBrief = brief;
    renderGigs();
    if (titleEl) titleEl.textContent = `${brief.title} (${brief.budgetLabel})`;
    if (bidAmountInput) bidAmountInput.value = String(brief.recommendedBid || 150);
    if (bidCurrencyEl) bidCurrencyEl.textContent = brief.currencyCode || 'USD';
    if (submitBtn) submitBtn.disabled = false;
    if (feedbackEl) feedbackEl.textContent = '';

    const pitch = `Hello,\n\nI read your project brief "${brief.title}" and can build this cleanly with reliable production code.\n\nRelevant Engineering Experience:\n- Background: Final-year B.Tech IT student (IIMT College) with documented internships at Inamigos Foundation (AI Web Developer) and InternPe (Python Programming).\n- Core Stack: Python, FastAPI/Flask, Machine Learning (XGBoost, TensorFlow, OpenCV, NLP), React/Next.js & PostgreSQL/MySQL.\n- Verified Live Portfolio: ${CANDIDATE_DOSSIER.portfolioUrl}\n- Updated Resume: ${CANDIDATE_DOSSIER.resumeUrl}\n- GitHub: ${CANDIDATE_DOSSIER.githubPrimary} | ${CANDIDATE_DOSSIER.githubSecondary}\n\nEstimated Bid: ${brief.recommendedBid} ${brief.currencyCode}\n\nBest regards,\nHarshit Mishra\n${CANDIDATE_DOSSIER.email} | ${CANDIDATE_DOSSIER.phone}`;

    if (proposalText) proposalText.value = pitch;
  }

  function renderGigs() {
    if (!gigsList) return;
    if (gigsCountEl) gigsCountEl.textContent = String(loadedBriefs.length);

    if (!loadedBriefs.length) {
      gigsList.innerHTML = '<div style="text-align:center;padding:24px;color:var(--text-muted);">No active projects returned for that query. Try another skill like python, react, or ml.</div>';
      return;
    }

    gigsList.innerHTML = loadedBriefs.map((b) => `
      <article class="gig-item-card ${activeBrief && activeBrief.id === b.id ? 'selected' : ''}" data-gig-id="${escapeHtml(b.id)}">
        <div class="gig-item-top">
          <span>${escapeHtml(b.platform)} &bull; ${b.bidCount} bids</span>
          <span>${escapeHtml(b.budgetLabel)}</span>
        </div>
        <div class="gig-title">${escapeHtml(b.title)}</div>
        <div class="gig-desc-snippet">${escapeHtml((b.description || '').slice(0, 120))}...</div>
        <button type="button" class="btn btn-secondary btn-sm">Draft 1-Click Proposal (${b.match}% Match)</button>
      </article>
    `).join('');

    gigsList.querySelectorAll('.gig-item-card').forEach((card) => {
      card.addEventListener('click', () => {
        const match = loadedBriefs.find((x) => x.id === card.getAttribute('data-gig-id'));
        if (match) selectBrief(match);
      });
    });
  }

  async function runPipeline() {
    if (isRunning) return;
    isRunning = true;
    if (runBtn) runBtn.disabled = true;

    const queryTerm = (queryInput ? queryInput.value : 'python').trim() || 'python';
    const cacheKey = `hub_fl_${queryTerm.toLowerCase()}`;
    const cachedGigs = readSessionCache(cacheKey);
    if (cachedGigs && cachedGigs.length) {
      loadedBriefs = cachedGigs;
      setStep(null, ['trigger', 'scan', 'draft', 'bid']);
      renderGigs();
      selectBrief(loadedBriefs[0]);
      if (statusEl) statusEl.textContent = `[04] Loaded ${loadedBriefs.length} cached live gigs for "${queryTerm}".`;
      isRunning = false;
      if (runBtn) runBtn.disabled = false;
      return;
    }

    setStep('trigger', []);
    if (statusEl) statusEl.textContent = `[01] Searching live Freelancer active projects for "${queryTerm}"...`;

    setStep('scan', ['trigger']);
    let gigs = [];
    let sourceLabel = '';

    try {
      const srv = await fetch('/api/n8n-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'search-freelance', query: queryTerm })
      });
      if (srv.ok) {
        const d = await srv.json();
        if (Array.isArray(d.gigs) && d.gigs.length) {
          gigs = d.gigs;
          sourceLabel = 'Server Freelancer Active Projects API';
        }
      }
    } catch (e) {}

    if (!gigs.length) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8500);
        const resp = await fetch(
          `https://www.freelancer.com/api/projects/0.1/projects/active/?query=${encodeURIComponent(queryTerm)}&limit=12&compact=true`,
          { signal: controller.signal }
        );
        clearTimeout(timeout);
        if (resp.ok) {
          const json = await resp.json();
          const projects = (json && json.result && json.result.projects) || [];
          gigs = projects.map((p) => {
            const cur = p.currency || { code: 'USD', sign: '$' };
            const minB = p.budget && p.budget.minimum ? p.budget.minimum : 0;
            const maxB = p.budget && p.budget.maximum ? p.budget.maximum : minB;
            const recBid = minB && maxB ? Math.round((minB + maxB) / 2) : (maxB || 150);
            return {
              id: `fl-${p.id}`,
              projectId: p.id,
              platform: 'Freelancer Live API',
              title: p.title,
              description: p.preview_description || 'Active Freelancer brief.',
              budgetLabel: minB ? `${cur.sign}${minB}-${cur.sign}${maxB} ${cur.code}` : `${cur.code} Open`,
              currencyCode: cur.code,
              recommendedBid: recBid,
              bidCount: p.bid_stats ? p.bid_stats.bid_count : 0,
              match: scoreSkillOverlap(`${p.title} ${p.preview_description || ''}`),
              portalUrl: p.seo_url ? `https://www.freelancer.com/projects/${p.seo_url}` : `https://www.freelancer.com/projects/${p.id}`
            };
          }).sort((a, b) => b.match - a.match);
          sourceLabel = 'Direct Freelancer Active Projects API';
        }
      } catch (e) {
        sourceLabel = 'Freelancer API temporarily unavailable';
      }
    }

    loadedBriefs = gigs;
    if (loadedBriefs.length) writeSessionCache(cacheKey, loadedBriefs);
    setStep('draft', ['trigger', 'scan']);
    renderGigs();
    if (loadedBriefs.length) {
      selectBrief(loadedBriefs[0]);
    } else {
      if (titleEl) titleEl.textContent = 'No live gigs loaded';
      if (submitBtn) submitBtn.disabled = true;
    }

    setStep(null, ['trigger', 'scan', 'draft', 'bid']);
    if (statusEl) {
      statusEl.textContent = `[04] Live Scan Complete — ${loadedBriefs.length} active Freelancer projects fetched for "${queryTerm}" (${sourceLabel}).`;
    }

    isRunning = false;
    if (runBtn) runBtn.disabled = false;
  }

  if (queryForm) {
    queryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      runPipeline();
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      if (proposalText && proposalText.value) {
        navigator.clipboard.writeText(proposalText.value).then(() => {
          copyBtn.textContent = 'Copied';
          setTimeout(() => { copyBtn.textContent = 'Copy Text'; }, 1800);
        });
      }
    });
  }

  if (submitBtn) {
    submitBtn.addEventListener('click', async () => {
      if (!activeBrief) return;
      const msg = (proposalText ? proposalText.value : '').trim();
      const bidAmt = bidAmountInput ? Number(bidAmountInput.value) || activeBrief.recommendedBid : activeBrief.recommendedBid;
      try { await navigator.clipboard.writeText(msg); } catch (e) {}

      if (feedbackEl) feedbackEl.textContent = 'Executing 1-Click bid dispatch & copying proposal...';

      const res = await dispatchWorkflowAction('dispatch-bid', {
        id: activeBrief.id,
        title: activeBrief.title,
        companyOrPlatform: activeBrief.platform,
        portalUrl: activeBrief.portalUrl,
        bidAmount: `${bidAmt} ${activeBrief.currencyCode}`
      }, msg);

      if (!sentBids.includes(activeBrief.id)) {
        sentBids.push(activeBrief.id);
        localStorage.setItem('harshit_sent_bids', JSON.stringify(sentBids));
        if (bidsCountEl) bidsCountEl.textContent = String(sentBids.length);
      }

      if (feedbackEl) {
        feedbackEl.textContent = res.ok
          ? `Dispatched to n8n webhook (HTTP ${res.status || 200}); proposal copied & portal opening.`
          : 'n8n webhook not configured — tailored proposal copied to clipboard; opening Freelancer project page.';
      }
      window.open(activeBrief.portalUrl, '_blank', 'noopener,noreferrer');
    });
  }

  if (runBtn) runBtn.addEventListener('click', runPipeline);

  return { runPipeline };
}
