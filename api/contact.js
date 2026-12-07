/**
 * Vercel Serverless Function: Validated Portfolio Contact Relay (/api/contact)
 * Enforces input validation, honeypot spam trap, rate limits, and server-side Resend delivery.
 */

const contactRateBuckets = new Map();
const CONTACT_WINDOW_MS = 60 * 1000;
const MAX_CONTACT_REQ = 5;

function isRateLimited(ip) {
  const now = Date.now();
  const entry = contactRateBuckets.get(ip) || { count: 0, start: now };
  if (now - entry.start > CONTACT_WINDOW_MS) {
    contactRateBuckets.set(ip, { count: 1, start: now });
    return false;
  }
  entry.count += 1;
  contactRateBuckets.set(ip, entry);
  return entry.count > MAX_CONTACT_REQ;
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
    return res.status(429).json({ error: 'Too many submissions. Please wait a minute.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }

  const website = typeof body?.website === 'string' ? body.website.trim() : '';
  if (website.length > 0) {
    // Honeypot caught spam submission cleanly without relaying
    return res.status(400).json({ error: 'Validation rejected.' });
  }

  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const subject = typeof body?.subject === 'string' ? body.subject.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  if (
    name.length < 2 || name.length > 80 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120 ||
    subject.length < 3 || subject.length > 140 ||
    message.length < 10 || message.length > 2000
  ) {
    return res.status(400).json({ error: 'Invalid input lengths or email address.' });
  }

  const contactKey = process.env.CONTACT_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL || 'harshitmishra1208@gmail.com';
  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>';

  if (!contactKey) {
    return res.status(503).json({
      status: 'unconfigured',
      error: 'Automated contact API key is not configured on the server.'
    });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);

  try {
    const provider = (process.env.CONTACT_PROVIDER || 'resend').toLowerCase();

    if (provider === 'resend') {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${contactKey}`
        },
        signal: controller.signal,
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `[Portfolio Inquiry] ${subject}`,
          text: `Name: ${name}\nEmail: ${email}\n\n${message}`
        })
      });
      clearTimeout(timeout);
      if (!resp.ok) {
        return res.status(502).json({ error: 'Email provider failed to accept message.' });
      }
      return res.status(200).json({ ok: true });
    }

    clearTimeout(timeout);
    return res.status(503).json({
      status: 'unconfigured',
      error: 'Unsupported contact provider configured.'
    });
  } catch (err) {
    clearTimeout(timeout);
    return res.status(504).json({ error: 'Contact delivery request timed out.' });
  }
};
