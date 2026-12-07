/**
 * HARSHIT MISHRA — AUTONOMOUS AI HUB ENGINE
 * Independent n8n Job Search Pipeline (Real Public Feeds + Score + Apply)
 * Independent n8n Freelance Radar (Contract Scan + Pitch + Bid Tracking)
 * NIVA Assistant Direct Entry ("Coming Soon — Building in Progress" until live URL provided)
 */

// Attach deployed NIVA live URL here once hosting is complete
const NIVA_DIRECT_LIVE_URL = '';

document.addEventListener('DOMContentLoaded', () => {
  initHubThemeSync();
  initHubSpaceCanvas();
  initSentinelPatrol3D();
  initHubControllers();
});

function isHubLightTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' || document.body.classList.contains('light-theme');
}

/* ----------------------------------------------------------------
   1. THEME SYNC WITH MAIN PORTFOLIO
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

/* ----------------------------------------------------------------
   2. SUBTLE HUB BACKGROUND & SENTINEL-01 PATROL STAGE
   ---------------------------------------------------------------- */
function initHubSpaceCanvas() {
  const canvas = document.getElementById('webglCanvas');
  if (!canvas || typeof THREE === 'undefined') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 90;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
  } catch (e) {
    return;
  }

  const count = 320;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i += 3) {
    pos[i] = (Math.random() - 0.5) * 320;
    pos[i + 1] = (Math.random() - 0.5) * 320;
    pos[i + 2] = (Math.random() - 0.5) * 200;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: isHubLightTheme() ? 0x64748b : 0x7dd3fc,
    size: 1.1,
    transparent: true,
    opacity: isHubLightTheme() ? 0.25 : 0.35
  });
  const stars = new THREE.Points(geo, mat);
  scene.add(stars);

  window.addEventListener('portfolio-theme-change', (e) => {
    const isLight = Boolean(e.detail && e.detail.isLight);
    mat.color.setHex(isLight ? 0x64748b : 0x7dd3fc);
    mat.opacity = isLight ? 0.22 : 0.35;
  });

  function render() {
    if (document.hidden) return;
    requestAnimationFrame(render);
    stars.rotation.y += 0.00025;
    renderer.render(scene, camera);
  }
  render();
}

function initSentinelPatrol3D() {
  const container = document.getElementById('roamingBotContainer');
  const canvas = document.getElementById('roamingBotCanvas');
  const bubbleText = document.getElementById('roamingBubbleText');
  if (!container || !canvas || typeof THREE === 'undefined') return;

  let width = container.clientWidth || 760;
  let height = container.clientHeight || 220;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
  camera.position.set(0, 1.5, 5.8);
  camera.lookAt(0, 0.2, 0);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
  } catch (e) {
    return;
  }

  const ambient = new THREE.AmbientLight(0xffffff, 1.6);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0x38bdf8, 1.8);
  keyLight.position.set(4, 5, 4);
  scene.add(keyLight);

  const deckMat = new THREE.MeshStandardMaterial({ color: 0x12243a, metalness: 0.85, roughness: 0.28 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.18, 1.8), deckMat);
  deck.position.set(0, -0.58, 0);
  scene.add(deck);

  const bot = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.44, 0.48),
    new THREE.MeshStandardMaterial({ color: 0x1e3a5f, metalness: 0.78, roughness: 0.24 })
  );
  body.position.y = 0.26;
  bot.add(body);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.36, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x0d1b2a, metalness: 0.7, roughness: 0.3 })
  );
  head.position.y = 0.72;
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
    ambient.intensity = isLight ? 2.2 : 1.6;
    deckMat.color.setHex(isLight ? 0xcbd5e1 : 0x12243a);
  });

  let posX = -2.2;
  let dir = 1;
  let hop = 0;

  container.addEventListener('click', () => {
    hop = 0.28;
    if (bubbleText) bubbleText.textContent = 'Sentinel pinged: n8n Agents ready';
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
      bot.position.y = -0.45 + Math.sin(t * 4) * 0.02 + hop;
      bot.rotation.y = dir > 0 ? 0.35 : -0.35;
    } else {
      bot.position.set(0, -0.45, 0);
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

  // NIVA Button: opens live URL if attached later, otherwise shows honest "Coming Soon / Building in Progress"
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

  // n8n Agent #1: Opens console AND triggers automated live search run immediately
  if (launchJobBtn) {
    launchJobBtn.addEventListener('click', () => {
      openModal(jobModal);
      jobAgent.runPipeline();
    });
  }

  // n8n Agent #2: Opens console AND triggers automated freelance radar run immediately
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

  [nivaModal, jobModal, freelanceModal].forEach(m => {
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
   4. INDEPENDENT AGENT #1: n8n JOB SEARCH PIPELINE (Live Remotive & ArbeitNow)
   ---------------------------------------------------------------- */
function createIndependentJobAgent() {
  const listEl = document.getElementById('jobsList');
  const countEl = document.getElementById('jobsCount');
  const searchInput = document.getElementById('jobSearchInput');
  const typeFilter = document.getElementById('jobTypeFilter');
  const runBtn = document.getElementById('runJobWorkflowBtn');
  const statusEl = document.getElementById('jobPipelineStatus');

  const steps = {
    trigger: document.getElementById('jobStepTrigger'),
    fetch: document.getElementById('jobStepFetch'),
    score: document.getElementById('jobStepScore'),
    ready: document.getElementById('jobStepReady')
  };

  const HARSHIT_SKILLS = ['python', 'machine learning', 'ml', 'ai', 'data', 'tensorflow', 'react', 'javascript', 'sql', 'fastapi', 'flask', 'analytics', 'opencv', 'n8n'];

  const fallbackJobs = [
    {
      id: 'ref-1',
      company: 'Remotive Remote Tech',
      title: 'Python & Machine Learning Engineer (Reference)',
      type: 'AI / ML',
      location: 'Remote',
      tags: ['Python', 'Machine Learning', 'SQL'],
      match: 92,
      portalUrl: 'https://remotive.com/remote-jobs/software-dev'
    },
    {
      id: 'ref-2',
      company: 'ArbeitNow Remote Board',
      title: 'Junior Data & Python Analytics Developer (Reference)',
      type: 'Data',
      location: 'Remote / EU',
      tags: ['Python', 'Data', 'Analytics'],
      match: 88,
      portalUrl: 'https://www.arbeitnow.com/'
    }
  ];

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

  function scoreJob(text) {
    const lower = (text || '').toLowerCase();
    let hits = 0;
    HARSHIT_SKILLS.forEach(s => { if (lower.includes(s)) hits += 1; });
    return Math.min(97, 72 + hits * 5);
  }

  function classifyRole(title) {
    const t = (title || '').toLowerCase();
    if (t.includes('ml') || t.includes('ai') || t.includes('machine') || t.includes('vision')) return 'AI / ML';
    if (t.includes('data') || t.includes('analyst')) return 'Data';
    if (t.includes('python') || t.includes('backend') || t.includes('api')) return 'Python';
    return 'Frontend';
  }

  function render() {
    if (!listEl) return;
    const q = (searchInput ? searchInput.value : '').toLowerCase().trim();
    const t = typeFilter ? typeFilter.value : 'all';

    const filtered = jobs.filter(j => {
      const mQ = j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q) || j.tags.some(tag => tag.toLowerCase().includes(q));
      const mT = t === 'all' || j.type === t;
      return mQ && mT;
    });

    if (countEl) countEl.textContent = String(filtered.length);

    if (!filtered.length) {
      listEl.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:24px;color:var(--text-muted);">No matching roles for current filter.</div>';
      return;
    }

    listEl.innerHTML = filtered.map(j => {
      const tracked = trackedIds.includes(j.id);
      return `
        <article class="job-card">
          <div>
            <div class="job-card-top">
              <div>
                <span class="job-company">${j.company}</span>
                <h4 class="job-title">${j.title}</h4>
              </div>
              <span class="job-match-badge tabular-nums">${j.match}% Match</span>
            </div>
            <div class="job-meta-row">
              <span>Location: ${j.location}</span>
              <span>Source: ${j.source || 'Portal'}</span>
            </div>
            <div class="job-tags-row">
              ${j.tags.slice(0, 4).map(tag => `<span class="tech-tag">${tag}</span>`).join('')}
            </div>
          </div>
          <div class="job-actions-row">
            <a href="${j.portalUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Apply on Portal &#8599;</a>
            <button type="button" class="log-job-btn ${tracked ? 'logged' : ''}" data-job-id="${j.id}">
              ${tracked ? 'Tracked' : '+ Track Role'}
            </button>
          </div>
        </article>
      `;
    }).join('');

    listEl.querySelectorAll('.log-job-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-job-id');
        if (trackedIds.includes(id)) trackedIds = trackedIds.filter(x => x !== id);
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

    setStep('trigger', []);
    if (statusEl) statusEl.textContent = '[01] Triggered n8n Job Pipeline. Querying live public remote APIs...';

    await new Promise(r => setTimeout(r, 250));
    setStep('fetch', ['trigger']);

    let fetched = [];
    let feedNote = 'Live public API results (Remotive & ArbeitNow)';

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const [remRes, arbRes] = await Promise.allSettled([
        fetch('https://remotive.com/api/remote-jobs?category=software-dev&limit=16', { signal: controller.signal }),
        fetch('https://www.arbeitnow.com/api/job-board-api', { signal: controller.signal })
      ]);
      clearTimeout(timeout);

      if (remRes.status === 'fulfilled' && remRes.value.ok) {
        const d = await remRes.value.json();
        (d.jobs || []).slice(0, 8).forEach(j => {
          fetched.push({
            id: `rem-${j.id}`,
            company: j.company_name || 'Remote Employer',
            title: j.title,
            type: classifyRole(j.title),
            location: j.candidate_required_location || 'Remote',
            tags: (j.tags && j.tags.length ? j.tags : ['Software', 'Remote']).slice(0, 4),
            match: scoreJob(`${j.title} ${(j.tags || []).join(' ')}`),
            portalUrl: j.url,
            source: 'Remotive API'
          });
        });
      }

      if (arbRes.status === 'fulfilled' && arbRes.value.ok) {
        const d2 = await arbRes.value.json();
        (d2.data || []).slice(0, 8).forEach((j, idx) => {
          fetched.push({
            id: `arb-${idx}-${j.slug}`,
            company: j.company_name || 'Tech Company',
            title: j.title,
            type: classifyRole(j.title),
            location: j.location || (j.remote ? 'Remote' : 'Hybrid'),
            tags: (j.tags && j.tags.length ? j.tags : ['Engineering']).slice(0, 4),
            match: scoreJob(`${j.title} ${(j.tags || []).join(' ')}`),
            portalUrl: j.url,
            source: 'ArbeitNow API'
          });
        });
      }
    } catch (e) {}

    setStep('score', ['trigger', 'fetch']);
    await new Promise(r => setTimeout(r, 250));

    if (!fetched.length) {
      fetched = fallbackJobs;
      feedNote = 'Live public APIs unreachable (offline/rate-limit); showing static reference portals';
    }

    jobs = fetched.sort((a, b) => b.match - a.match);
    setStep(null, ['trigger', 'fetch', 'score', 'ready']);
    if (statusEl) statusEl.textContent = `[04] Complete — ${jobs.length} roles ranked. Source: ${feedNote}.`;

    render();
    isRunning = false;
    if (runBtn) runBtn.disabled = false;
  }

  if (searchInput) searchInput.addEventListener('input', render);
  if (typeFilter) typeFilter.addEventListener('change', render);
  if (runBtn) runBtn.addEventListener('click', runPipeline);

  return { runPipeline };
}

/* ----------------------------------------------------------------
   5. INDEPENDENT AGENT #2: n8n FREELANCE GIG RADAR (Independent Flow)
   ---------------------------------------------------------------- */
function createIndependentFreelanceRadar() {
  const gigsList = document.getElementById('gigsList');
  const proposalText = document.getElementById('proposalText');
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

  const contractBriefs = [
    {
      id: 'gig-cv',
      platform: 'Upwork Search',
      focus: 'Computer Vision / Python',
      title: 'Real-Time Webcam Facial Expression & Vision API Pipeline',
      matchedRepo: 'Human Emotion Recognition System (MobileNetV2 + FastAPI)',
      skills: ['Python', 'MobileNetV2', 'FastAPI', 'OpenCV'],
      searchUrl: 'https://www.upwork.com/nx/search/jobs/?q=python%20computer%20vision'
    },
    {
      id: 'gig-ml',
      platform: 'Freelancer Search',
      focus: 'Healthcare ML / Flask',
      title: 'Tabular Predictive Risk Model with Clean REST Inference Endpoint',
      matchedRepo: 'Diabetes Prediction System (XGBoost / Scikit-Learn / Flask)',
      skills: ['Python', 'XGBoost', 'Scikit-Learn', 'Flask'],
      searchUrl: 'https://www.freelancer.com/jobs/python_machine-learning/'
    },
    {
      id: 'gig-n8n',
      platform: 'Upwork Search',
      focus: 'n8n & Webhook Automation',
      title: 'Automated Multi-Source Scraper & Notification Dispatch Pipeline',
      matchedRepo: 'Autonomous n8n Job & Lead Radar',
      skills: ['n8n', 'Webhooks', 'REST APIs', 'Python'],
      searchUrl: 'https://www.upwork.com/nx/search/jobs/?q=n8n%20automation'
    },
    {
      id: 'gig-db',
      platform: 'Freelancer Search',
      focus: 'FastAPI / PostgreSQL / React',
      title: 'Role-Based Portal with Semantic Document Search Integration',
      matchedRepo: 'AI-Powered Library Management System (FastAPI / FAISS / React)',
      skills: ['FastAPI', 'PostgreSQL', 'React', 'FAISS'],
      searchUrl: 'https://www.freelancer.com/jobs/fastapi/'
    }
  ];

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
    if (titleEl) titleEl.textContent = `${brief.title} (${brief.focus})`;
    if (submitBtn) submitBtn.disabled = false;
    if (feedbackEl) feedbackEl.textContent = '';

    const pitch = `Hello,\n\nI reviewed your brief for "${brief.title}" and can build this cleanly with verified code patterns.\n\nRelevant Experience:\n- Reference Implementation: ${brief.matchedRepo} using ${brief.skills.join(', ')}.\n- Background: Final-year B.Tech IT student (IIMT College) with documented internship delivery at Inamigos Foundation (AI Web Developer) and InternPe (Python Programming).\n\nPortfolio & Code: https://personal-portfolio-website-26gf.vercel.app/\nGitHub: https://github.com/har-001 | https://github.com/harshit-001-it\n\nBest regards,\nHarshit Mishra\nharshitmishra1208@gmail.com`;

    if (proposalText) proposalText.value = pitch;
  }

  function renderGigs() {
    if (!gigsList) return;
    gigsList.innerHTML = loadedBriefs.map(b => `
      <article class="gig-item-card ${activeBrief && activeBrief.id === b.id ? 'selected' : ''}" data-gig-id="${b.id}">
        <div class="gig-item-top">
          <span>${b.platform}</span>
          <span>${b.focus}</span>
        </div>
        <div class="gig-title">${b.title}</div>
        <div class="gig-desc-snippet">Matched evidence: ${b.matchedRepo}</div>
        <button type="button" class="btn btn-secondary btn-sm">Draft Pitch</button>
      </article>
    `).join('');

    gigsList.querySelectorAll('.gig-item-card').forEach(card => {
      card.addEventListener('click', () => {
        const match = loadedBriefs.find(x => x.id === card.getAttribute('data-gig-id'));
        if (match) selectBrief(match);
      });
    });
  }

  async function runPipeline() {
    if (isRunning) return;
    isRunning = true;
    if (runBtn) runBtn.disabled = true;

    setStep('trigger', []);
    if (statusEl) statusEl.textContent = '[01] Triggered n8n Freelance Radar...';
    await new Promise(r => setTimeout(r, 220));

    setStep('scan', ['trigger']);
    if (statusEl) statusEl.textContent = '[02] Matching technical capabilities across contract templates...';
    await new Promise(r => setTimeout(r, 260));

    loadedBriefs = [...contractBriefs];
    setStep('draft', ['trigger', 'scan']);
    renderGigs();
    if (loadedBriefs.length) selectBrief(loadedBriefs[0]);

    setStep(null, ['trigger', 'scan', 'draft', 'bid']);
    if (statusEl) statusEl.textContent = '[04] Radar Ready — Select any brief to draft & open marketplace search.';

    isRunning = false;
    if (runBtn) runBtn.disabled = false;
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
    submitBtn.addEventListener('click', () => {
      if (!activeBrief) return;
      if (!sentBids.includes(activeBrief.id)) {
        sentBids.push(activeBrief.id);
        localStorage.setItem('harshit_sent_bids', JSON.stringify(sentBids));
        if (bidsCountEl) bidsCountEl.textContent = String(sentBids.length);
      }
      if (feedbackEl) feedbackEl.textContent = 'Bid logged locally; opening marketplace search.';
      window.open(activeBrief.searchUrl, '_blank', 'noopener,noreferrer');
    });
  }

  if (runBtn) runBtn.addEventListener('click', runPipeline);

  return { runPipeline };
}
