/**
 * Vercel Serverless Function: Fast Live n8n Job & Freelance Agent API (/api/n8n-agent)
 * - Zero-key live job feeds: Remotive + ArbeitNow + Jobicy (plus optional Adzuna API via ADZUNA_APP_ID/KEY).
 * - Zero-key live freelance feed: Freelancer Active Projects API.
 * - 3-minute in-memory response cache & crisp 5.5s timeouts for fast loads.
 * - Optional Gemini AI tailored pitch generator (GEMINI_API_KEY) with honest template fallback.
 * - Safe HTTPS webhook relay + 1-click webhook ping test (test-webhook).
 */

const HARSHIT_PROFILE = {
  name: 'Harshit Mishra',
  email: 'harshitmishra1208@gmail.com',
  phone: '+91 8299608457',
  location: 'Lucknow / Greater Noida, UP, India',
  portfolioUrl: 'https://personal-portfolio-website-26gf.vercel.app/',
  resumeUrl: 'https://personal-portfolio-website-26gf.vercel.app/Harshit_Mishra_Resume%20New.pdf',
  githubPrimary: 'https://github.com/har-001',
  githubSecondary: 'https://github.com/harshit-001-it',
  linkedin: 'https://linkedin.com/in/harshit-mishra-51275b219',
  skills: [
    'python', 'java', 'c++', 'javascript', 'machine learning', 'ml', 'ai',
    'tensorflow', 'keras', 'scikit-learn', 'xgboost', 'opencv', 'nlp', 'llm',
    'pandas', 'numpy', 'matplotlib', 'react', 'next.js', 'flask', 'fastapi',
    'streamlit', 'mysql', 'git', 'linux', 'data analytics', 'power bi', 'sql'
  ]
};

const apiCache = new Map();
const CACHE_TTL_MS = 180000;
function getCached(key) {
  const hit = apiCache.get(key);
  if (!hit || Date.now() - hit.ts > CACHE_TTL_MS) return null;
  return hit.data;
}
function setCached(key, data) {
  if (apiCache.size > 40) apiCache.clear();
  apiCache.set(key, { ts: Date.now(), data });
}

const n8nRateBuckets = new Map();
function isRateLimited(ip) {
  const now = Date.now();
  const entry = n8nRateBuckets.get(ip) || { count: 0, start: now };
  if (now - entry.start > 60000) {
    n8nRateBuckets.set(ip, { count: 1, start: now });
    return false;
  }
  entry.count += 1;
  n8nRateBuckets.set(ip, entry);
  return entry.count > 30;
}

function scoreMatch(text) {
  const lower = (text || '').toLowerCase();
  let hits = 0;
  for (const s of HARSHIT_PROFILE.skills) {
    if (lower.includes(s)) hits += 1;
  }
  return Math.min(98, 68 + hits * 5);
}

function classifyRole(title) {
  const t = (title || '').toLowerCase();
  if (t.includes('ml') || t.includes('ai') || t.includes('machine') || t.includes('vision') || t.includes('llm')) return 'AI / ML';
  if (t.includes('data') || t.includes('analyst')) return 'Data';
  if (t.includes('python') || t.includes('backend') || t.includes('api') || t.includes('fastapi')) return 'Python';
  return 'Frontend';
}

async function searchLiveJobs(query) {
  const cleanQ = (query || '').trim().slice(0, 80);
  const cacheKey = `jobs:${cleanQ.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached) return { ...cached, cached: true };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);

  const remUrl = cleanQ
    ? `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(cleanQ)}&limit=14`
    : 'https://remotive.com/api/remote-jobs?category=software-dev&limit=14';
  const arbUrl = 'https://www.arbeitnow.com/api/job-board-api';
  const jobicyUrl = cleanQ
    ? `https://jobicy.com/api/v2/remote-jobs?count=12&tag=${encodeURIComponent(cleanQ.split(/\s+/)[0])}`
    : 'https://jobicy.com/api/v2/remote-jobs?count=12';

  const jobs = [];
  const errors = [];
  const activeSources = ['Remotive', 'ArbeitNow', 'Jobicy'];

  const tasks = [
    fetch(remUrl, { signal: controller.signal }),
    fetch(arbUrl, { signal: controller.signal }),
    fetch(jobicyUrl, { signal: controller.signal })
  ];

  // Optional Adzuna API (India/Global) when ADZUNA_APP_ID & ADZUNA_APP_KEY are configured in env
  const hasAdzuna = Boolean(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY);
  if (hasAdzuna) {
    activeSources.push('Adzuna IN');
    const adzUrl = `https://api.adzuna.com/v1/api/jobs/in/search/1?app_id=${encodeURIComponent(process.env.ADZUNA_APP_ID)}&app_key=${encodeURIComponent(process.env.ADZUNA_APP_KEY)}&results_per_page=10&what=${encodeURIComponent(cleanQ || 'python developer')}`;
    tasks.push(fetch(adzUrl, { signal: controller.signal }));
  }

  try {
    const results = await Promise.allSettled(tasks);
    clearTimeout(timeout);

    const [remRes, arbRes, jcRes, adzRes] = results;

    if (remRes.status === 'fulfilled' && remRes.value.ok) {
      const remJson = await remRes.value.json();
      for (const j of (remJson.jobs || []).slice(0, 12)) {
        jobs.push({
          id: `rem-${j.id}`,
          company: j.company_name || 'Remote Employer',
          title: j.title,
          type: classifyRole(j.title),
          location: j.candidate_required_location || 'Remote',
          tags: (j.tags && j.tags.length ? j.tags : ['Remote']).slice(0, 4),
          match: scoreMatch(`${j.title} ${(j.tags || []).join(' ')}`),
          portalUrl: j.url,
          source: 'Remotive'
        });
      }
    } else errors.push('remotive_unavailable');

    if (arbRes.status === 'fulfilled' && arbRes.value.ok) {
      const arbJson = await arbRes.value.json();
      const terms = cleanQ ? cleanQ.toLowerCase().split(/\s+/).filter(Boolean) : [];
      const rawArb = (arbJson.data || []).filter((j) => {
        if (!terms.length) return true;
        const hay = `${j.title || ''} ${j.company_name || ''} ${(j.tags || []).join(' ')}`.toLowerCase();
        return terms.some((term) => hay.includes(term));
      });
      for (const [idx, j] of rawArb.slice(0, 10).entries()) {
        jobs.push({
          id: `arb-${idx}-${j.slug}`,
          company: j.company_name || 'Tech Company',
          title: j.title,
          type: classifyRole(j.title),
          location: j.location || (j.remote ? 'Remote' : 'Hybrid'),
          tags: (j.tags && j.tags.length ? j.tags : ['Engineering']).slice(0, 4),
          match: scoreMatch(`${j.title} ${(j.tags || []).join(' ')}`),
          portalUrl: j.url,
          source: 'ArbeitNow'
        });
      }
    } else errors.push('arbeitnow_unavailable');

    if (jcRes.status === 'fulfilled' && jcRes.value.ok) {
      const jcJson = await jcRes.value.json();
      for (const j of (jcJson.jobs || []).slice(0, 10)) {
        jobs.push({
          id: `jc-${j.id}`,
          company: j.companyName || 'Remote Team',
          title: j.jobTitle,
          type: classifyRole(j.jobTitle),
          location: j.jobGeo || 'Worldwide Remote',
          tags: [j.jobType, ...(Array.isArray(j.jobIndustry) ? j.jobIndustry : [])].filter(Boolean).slice(0, 4),
          match: scoreMatch(`${j.jobTitle} ${j.jobExcerpt || ''}`),
          portalUrl: j.url,
          source: 'Jobicy'
        });
      }
    } else errors.push('jobicy_unavailable');

    if (hasAdzuna && adzRes && adzRes.status === 'fulfilled' && adzRes.value.ok) {
      const adzJson = await adzRes.value.json();
      for (const j of (adzJson.results || []).slice(0, 10)) {
        jobs.push({
          id: `adz-${j.id}`,
          company: (j.company && j.company.display_name) || 'Employer',
          title: j.title,
          type: classifyRole(j.title),
          location: (j.location && j.location.display_name) || 'India',
          tags: [j.category && j.category.label ? j.category.label : 'Tech'].slice(0, 3),
          match: scoreMatch(`${j.title} ${j.description || ''}`),
          portalUrl: j.redirect_url,
          source: 'Adzuna IN'
        });
      }
    }
  } catch (err) {
    clearTimeout(timeout);
    errors.push('upstream_timeout');
  }

  jobs.sort((a, b) => b.match - a.match);
  const out = { jobs, query: cleanQ, errors, sources: activeSources };
  if (jobs.length) setCached(cacheKey, out);
  return out;
}

async function searchLiveFreelance(query) {
  const cleanQ = (query || 'python').trim().slice(0, 80);
  const cacheKey = `fl:${cleanQ.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached) return { ...cached, cached: true };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);
  const url = `https://www.freelancer.com/api/projects/0.1/projects/active/?query=${encodeURIComponent(cleanQ)}&limit=12&compact=true`;

  const gigs = [];
  const errors = [];

  try {
    const resp = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!resp.ok) {
      errors.push(`freelancer_http_${resp.status}`);
    } else {
      const json = await resp.json();
      const projects = (json && json.result && json.result.projects) || [];
      for (const p of projects) {
        const cur = p.currency || { code: 'USD', sign: '$' };
        const minB = p.budget && p.budget.minimum ? p.budget.minimum : 0;
        const maxB = p.budget && p.budget.maximum ? p.budget.maximum : minB;
        const recBid = minB && maxB ? Math.round((minB + maxB) / 2) : (maxB || 150);
        gigs.push({
          id: `fl-${p.id}`,
          projectId: p.id,
          platform: 'Freelancer',
          title: p.title,
          description: p.preview_description || 'Active project brief on Freelancer.',
          budgetLabel: minB ? `${cur.sign}${minB} - ${cur.sign}${maxB} ${cur.code}` : `${cur.code} Open`,
          currencyCode: cur.code,
          recommendedBid: recBid,
          bidCount: p.bid_stats ? p.bid_stats.bid_count : 0,
          match: scoreMatch(`${p.title} ${p.preview_description || ''}`),
          portalUrl: p.seo_url ? `https://www.freelancer.com/projects/${p.seo_url}` : `https://www.freelancer.com/projects/${p.id}`
        });
      }
    }
  } catch (err) {
    clearTimeout(timeout);
    errors.push('freelancer_timeout');
  }

  gigs.sort((a, b) => b.match - a.match);
  const out = { gigs, query: cleanQ, errors, sources: ['Freelancer Active API'] };
  if (gigs.length) setCached(cacheKey, out);
  return out;
}

function isSafeHttpsWebhook(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== 'https:') return null;
    const h = u.hostname.toLowerCase();
    if (
      h === 'localhost' ||
      h === '::1' ||
      h.endsWith('.local') ||
      /^127\./.test(h) ||
      /^10\./.test(h) ||
      /^192\.168\./.test(h) ||
      /^169\.254\./.test(h) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(h)
    ) {
      return null;
    }
    return u.toString();
  } catch (e) {
    return null;
  }
}

async function dispatchToN8n(webhookUrl, payload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (process.env.N8N_WEBHOOK_SECRET) {
      headers['X-N8N-Webhook-Secret'] = process.env.N8N_WEBHOOK_SECRET;
    }
    const resp = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify(payload)
    });
    clearTimeout(timeout);
    return { ok: resp.ok, status: resp.status };
  } catch (err) {
    clearTimeout(timeout);
    return { ok: false, status: 502, error: err && err.name === 'AbortError' ? 'Webhook timeout' : 'Webhook connection failed' };
  }
}

async function generatePitch(body) {
  const title = String(body?.title || '').trim().slice(0, 180);
  const details = String(body?.details || '').trim().slice(0, 1200);
  const kind = body?.kind === 'freelance' ? 'freelance' : 'job';
  const fallback = kind === 'freelance'
    ? `Hi,\n\nI can deliver "${title}" cleanly using Python, ML/data pipelines, or full-stack web tooling. Recent verified work: ${HARSHIT_PROFILE.portfolioUrl}\nResume: ${HARSHIT_PROFILE.resumeUrl}\nGitHub: ${HARSHIT_PROFILE.githubPrimary}\n\nHappy to share a clear milestone breakdown and start right away.\n\nBest,\nHarshit Mishra`
    : `Hello Hiring Team,\n\nI am Harshit Mishra, a final-year B.Tech IT student specializing in Python, Machine Learning, Data Analytics, FastAPI/Flask, and React.\n\nPortfolio: ${HARSHIT_PROFILE.portfolioUrl}\nResume: ${HARSHIT_PROFILE.resumeUrl}\nGitHub: ${HARSHIT_PROFILE.githubPrimary}\nContact: ${HARSHIT_PROFILE.email}\n\nLooking forward to contributing to "${title}".\n\nBest regards,\nHarshit Mishra`;

  if (!process.env.GEMINI_API_KEY) {
    return { ok: true, mode: 'template', text: fallback };
  }

  try {
    const prompt = `Write a concise, honest, zero-hype ${kind === 'freelance' ? 'freelance bid proposal' : 'job cover note'} (under 140 words) from Harshit Mishra (B.Tech IT, Python, ML, TensorFlow, Scikit-learn, XGBoost, OpenCV, NLP, SQL, Power BI, FastAPI, React, portfolio: ${HARSHIT_PROFILE.portfolioUrl}, resume: ${HARSHIT_PROFILE.resumeUrl}) for: "${title}". Brief: ${details}. Do not invent fake years of experience or fake metrics.`;
    const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    if (!resp.ok) return { ok: true, mode: 'template', text: fallback };
    const json = await resp.json();
    const out = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    return { ok: true, mode: out ? 'gemini' : 'template', text: out ? out.trim() : fallback };
  } catch (e) {
    return { ok: true, mode: 'template', text: fallback };
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const clientIp = (req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  if (isRateLimited(clientIp)) {
    return res.status(429).json({ error: 'Rate limit exceeded. Please wait briefly.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }

  const action = typeof body?.action === 'string' ? body.action.trim() : '';

  if (action === 'capabilities') {
    return res.status(200).json({
      sources: ['Remotive', 'ArbeitNow', 'Jobicy', 'Freelancer', ...(process.env.ADZUNA_APP_ID ? ['Adzuna IN'] : [])],
      hasServerJobWebhook: Boolean(process.env.N8N_JOB_WEBHOOK_URL),
      hasServerFreelanceWebhook: Boolean(process.env.N8N_FREELANCE_WEBHOOK_URL),
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
      hasAdzunaKey: Boolean(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY)
    });
  }

  if (action === 'search-jobs') {
    return res.status(200).json(await searchLiveJobs(body?.query || ''));
  }

  if (action === 'search-freelance') {
    return res.status(200).json(await searchLiveFreelance(body?.query || 'python'));
  }

  if (action === 'generate-pitch') {
    return res.status(200).json(await generatePitch(body));
  }

  if (action === 'test-webhook') {
    const targetUrl = isSafeHttpsWebhook(body?.webhookUrlOverride) ||
      (body?.kind === 'freelance' ? process.env.N8N_FREELANCE_WEBHOOK_URL : process.env.N8N_JOB_WEBHOOK_URL);
    if (!targetUrl) {
      return res.status(400).json({ ok: false, error: 'Provide a valid HTTPS n8n webhook URL first.' });
    }
    const ping = await dispatchToN8n(targetUrl, {
      action: 'ping',
      source: 'portfolio-ai-hub',
      timestamp: new Date().toISOString()
    });
    return res.status(ping.ok ? 200 : 502).json(ping);
  }

  if (action === 'dispatch-apply' || action === 'dispatch-bid') {
    const targetTitle = typeof body?.title === 'string' ? body.title.trim().slice(0, 200) : '';
    const portalUrl = typeof body?.portalUrl === 'string' ? body.portalUrl.trim().slice(0, 400) : '';
    const messageText = typeof body?.message === 'string' ? body.message.trim().slice(0, 3000) : '';

    if (!targetTitle || !portalUrl) {
      return res.status(400).json({ error: 'Missing required target title or portalUrl.' });
    }

    const packet = {
      action,
      dispatchedAt: new Date().toISOString(),
      candidate: HARSHIT_PROFILE,
      target: {
        id: body?.id || null,
        title: targetTitle,
        companyOrPlatform: body?.companyOrPlatform || '',
        portalUrl,
        bidAmount: body?.bidAmount || null
      },
      generatedMessage: messageText
    };

    const overrideUrl = isSafeHttpsWebhook(body?.webhookUrlOverride);
    const envUrl = action === 'dispatch-apply'
      ? (overrideUrl || process.env.N8N_JOB_WEBHOOK_URL)
      : (overrideUrl || process.env.N8N_FREELANCE_WEBHOOK_URL);

    if (!envUrl) {
      return res.status(503).json({
        status: 'unconfigured',
        error: 'No HTTPS n8n webhook URL connected.',
        autoFillPacket: packet
      });
    }

    const hookRes = await dispatchToN8n(envUrl, packet);
    if (!hookRes.ok) {
      return res.status(502).json({
        status: 'upstream_error',
        error: hookRes.error || `n8n webhook returned HTTP ${hookRes.status}.`,
        autoFillPacket: packet
      });
    }

    return res.status(200).json({ ok: true, webhookStatus: hookRes.status, autoFillPacket: packet });
  }

  return res.status(400).json({ error: 'Unsupported action.' });
};
