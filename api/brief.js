const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT = 5;
const MAX_BODY_BYTES = 24 * 1024;
const buckets = globalThis.__bbbbLeadBuckets || new Map();
globalThis.__bbbbLeadBuckets = buckets;

function send(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function text(value, max = 500) {
  return String(value || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}

function email(value) {
  const result = text(value, 254).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result) ? result : '';
}

function clientIp(req) {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
}

async function verifyTurnstile(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  const result = await response.json();
  return result.success === true;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'method_not_allowed' });
  const origin = String(req.headers.origin || '');
  if (origin && origin !== 'https://bbbb.beauty') return send(res, 403, { ok: false, error: 'origin_not_allowed' });
  const rawLength = Number(req.headers['content-length'] || 0);
  if (rawLength > MAX_BODY_BYTES) return send(res, 413, { ok: false, error: 'payload_too_large' });

  const ip = clientIp(req);
  const now = Date.now();
  const bucket = buckets.get(ip) || { started: now, count: 0 };
  if (now - bucket.started > RATE_WINDOW_MS) { bucket.started = now; bucket.count = 0; }
  bucket.count += 1;
  buckets.set(ip, bucket);
  if (bucket.count > RATE_LIMIT) return send(res, 429, { ok: false, error: 'rate_limited' });

  const data = typeof req.body === 'object' && req.body ? req.body : (() => { try { return JSON.parse(req.body || '{}'); } catch { return {}; } })();
  if (text(data.website, 80)) return send(res, 400, { ok: false, error: 'honeypot' });
  const started = Number(data.form_started_at || 0);
  if (!started || now - started < 2500) return send(res, 400, { ok: false, error: 'too_fast' });

  const leadId = text(data.lead_id, 80);
  const organization = text(data.organization, 160);
  const contactName = text(data.name, 120);
  const replyEmail = email(data.email);
  const product = text(data.product, 240);
  const deliverable = text(data.deliverable, 160);
  const channel = text(data.channel, 160);
  const timeline = text(data.timeline, 160);
  const budget = text(data.budget, 120);
  const review = text(data.review, 160);
  const message = text(data.message, 4000);
  const language = data.language === 'en' ? 'en' : 'ko';
  const qaDryRun = data.qa === true || data.qa === 'true';
  const dryRun = qaDryRun && (data.dry_run === true || data.dry_run === 'true');
  if (!leadId || !organization || !contactName || !replyEmail || !product || !deliverable || !message) {
    if (qaDryRun) return send(res, 400, { ok: false, error: 'required_fields', checks: { lead_id: Boolean(leadId), organization: Boolean(organization), contact_name: Boolean(contactName), email: Boolean(replyEmail), product: Boolean(product), deliverable: Boolean(deliverable), message: Boolean(message) } });
    return send(res, 400, { ok: false, error: 'required_fields' });
  }
  if (!(await verifyTurnstile(text(data.turnstile_token, 4096), ip))) {
    return send(res, 403, { ok: false, error: 'turnstile_failed' });
  }

  const crmUrl = String(process.env.BBBB_CRM_URL || '').replace(/\/$/, '');
  const ingestToken = String(process.env.BBBB_CRM_INGEST_TOKEN || '');
  if (!crmUrl || !ingestToken) return send(res, 503, { ok: false, error: 'crm_not_configured' });

  const crmResponse = await fetch(crmUrl + '/api/public/leads', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-bbbb-ingest-token': ingestToken },
    body: JSON.stringify({
      lead_id: leadId, source_site: 'bbbb.beauty', language, organization,
      contact_name: contactName, email: replyEmail, product, deliverable,
      channel, timeline, budget, review, message,
      landing_page: text(data.landing_page, 500), referrer: text(data.referrer, 500),
      utm_source: text(data.utm_source, 120), utm_medium: text(data.utm_medium, 120),
      utm_campaign: text(data.utm_campaign, 160), dry_run: dryRun,
    }),
  });
  if (!crmResponse.ok) return send(res, 502, { ok: false, error: 'crm_relay_failed' });
  return send(res, dryRun ? 200 : 201, { ok: true, lead_id: leadId, status: dryRun ? 'dry_run' : 'stored', dry_run: dryRun });
};
