/**
 * Vercel Serverless Function: Real Live n8n Job & Freelance Agent API (/api/n8n-agent)
 * - Performs real live searches against Remotive, ArbeitNow, and Freelancer Active Projects APIs.
 * - Matches results against Harshit Mishra's verified resume profile.
 * - Supports 1-click dispatch to server-configured n8n Webhook URLs (N8N_JOB_WEBHOOK_URL / N8N_FREELANCE_WEBHOOK_URL)
 *   without ever faking external portal submissions when unconfigured.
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
    'streamlit', 'mysql', 'git', 'linux', 'data analytics'
  ]
};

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
  return entry.count > 24;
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
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);

  const remUrl = cleanQ
    ? `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(cleanQ)}&limit=16`
    : 'https://remotive.com/api/remote-jobs?category=software-dev&limit=16';
  const arbUrl = 'https://www.arbeitnow.com/api/job-board-api';

  const jobs = [];
  const errors = [];

  try {
    const [remRes, arbRes] = await Promise.allSettled([
      fetch(remUrl, { signal: controller.signal }),
      fetch(arbUrl, { signal: controller.signal })
    ]);
    clearTimeout(timeout);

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
          source: 'Remotive API'
        });
      }
    } else {
      errors.push('remotive_unavailable');
    }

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
          source: 'ArbeitNow API'
        });
      }
    } else {
      errors.push('arbeitnow_unavailable');
    }
  } catch (err) {
    clearTimeout(timeout);
    errors.push('upstream_timeout');
  }

  jobs.sort((a, b) => b.match - a.match);
  return { jobs, query: cleanQ, errors, sources: ['Remotive Live API', 'ArbeitNow Live API'] };
}

async function searchLiveFreelance(query) {
  const cleanQ = (query || 'python').trim().slice(0, 80);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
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
          platform: 'Freelancer Live API',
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
  return { gigs, query: cleanQ, errors, sources: ['Freelancer Active Projects API'] };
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
  const timeout = setTimeout(() => controller.abort(), 9000);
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

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const clientIp = (req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  if (isRateLimited(clientIp)) {
    return res.status(429).json({ error: 'Rate limit exceeded. Please wait before running more workflow requests.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }

  const action = typeof body?.action === 'string' ? body.action.trim() : '';

  if (action === 'search-jobs') {
    const result = await searchLiveJobs(body?.query || '');
    return res.status(200).json(result);
  }

  if (action === 'search-freelance') {
    const result = await searchLiveFreelance(body?.query || 'python');
    return res.status(200).json(result);
  }

  if (action === 'dispatch-apply' || action === 'dispatch-bid') {
    const targetTitle = typeof body?.title === 'string' ? body.title.trim().slice(0, 200) : '';
    const portalUrl = typeof body?.portalUrl === 'string' ? body.portalUrl.trim().slice(0, 400) : '';
    const messageText = typeof body?.message === 'string' ? body.message.trim().slice(0, 3000) : '';

    if (!targetTitle || !portalUrl) {
      return res.status(400).json({ error: 'Missing required target title or portalUrl for workflow dispatch.' });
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
        error: 'No HTTPS n8n webhook URL connected yet. Open n8n Webhook Settings or import the downloadable workflow JSON.',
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

    return res.status(200).json({
      ok: true,
      webhookStatus: hookRes.status,
      autoFillPacket: packet
    });
  }

  return res.status(400).json({ error: 'Unsupported action. Use search-jobs, search-freelance, dispatch-apply, or dispatch-bid.' });
};
