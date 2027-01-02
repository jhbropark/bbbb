import { createHash } from 'node:crypto';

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

function safeId(value, prefix) {
  const result = text(value, 120);
  return result && /^[a-zA-Z0-9_-]{8,120}$/.test(result) ? result : prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function safePath(value) {
  try { return new URL(String(value || ''), 'https://bbbb.beauty').pathname || '/'; } catch { return '/'; }
}

function safeOrigin(value) {
  try { return new URL(String(value || '')).origin; } catch { return ''; }
}

function email(value) {
  const result = text(value, 254).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result) ? result : '';
}

// inbound_leads persists utm_campaign, not utm_content. This marker is
// only a candidate for ledger reconciliation, never a confirmed conversion.
function crmCampaign(data, now, crmUrl, qa) {
  const campaign = text(data.utm_campaign, 160).replace(/(?:^|\|)kit:.*$/, '');
  if (qa || crmUrl !== 'https://crm.bbbb.beauty' || campaign.length > 123) return campaign;
  const { kit_ref: ref, kit_ref_at: at } = data;
  if (typeof ref !== 'string' || !/^[0-9a-f]{32}$/.test(ref) ||
      typeof at !== 'string' || !/^\d{13}$/.test(at)) return campaign;
  const age = now - Number(at);
  if (age < 0 || age >= 30 * 60_000) return campaign;
  const id = createHash('sha256').update(ref).digest('hex').slice(0, 32);
  return (campaign ? campaign + '|' : '') + 'kit:' + id;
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

  const leadId = safeId(data.lead_id, 'bbbb_lead_');
  const eventId = safeId(data.event_id, 'bbbb_evt_');
  const flowId = safeId(data.flow_id, 'bbbb_flow_');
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
    return send(res, 400, { ok: false, error: 'required_fields' });
  }
  if (!(await verifyTurnstile(text(data.turnstile_token, 4096), ip))) {
    return send(res, 403, { ok: false, error: 'turnstile_failed' });
  }

  const crmUrl = String(process.env.BBBB_CRM_URL || '').replace(/\/$/, '');
  const ingestToken = String(process.env.BBBB_CRM_INGEST_TOKEN || '');
  if (!crmUrl || !ingestToken) return send(res, 503, { ok: false, error: 'crm_not_configured' });

  const campaign = crmCampaign(data, now, crmUrl, qaDryRun);
  const crmResponse = await fetch(crmUrl + '/api/public/leads', {
    method: 'POST',
    ...(campaign.includes('kit:') && { redirect: 'error' }),
    headers: { 'content-type': 'application/json', 'x-bbbb-ingest-token': ingestToken },
    body: JSON.stringify({
      lead_id: leadId, event_id: eventId, flow_id: flowId, source_site: 'bbbb.beauty', language, organization,
      contact_name: contactName, email: replyEmail, product, deliverable,
      channel, timeline, budget, review, message,
      landing_page: safePath(data.landing_page), referrer: safeOrigin(data.referrer),
      utm_source: text(data.utm_source, 120), utm_medium: text(data.utm_medium, 120),
      utm_campaign: campaign, utm_content: text(data.utm_content, 160),
      source: qaDryRun ? 'aside-qa' : 'bbbb.beauty', is_qa: qaDryRun, dry_run: dryRun,
    }),
  });
  if (!crmResponse.ok) return send(res, 502, { ok: false, error: 'crm_relay_failed' });
  return send(res, dryRun ? 200 : 201, { ok: true, lead_id: leadId, event_id: eventId, flow_id: flowId, status: dryRun ? 'dry_run' : 'stored', crm_lead_accepted: !dryRun, dry_run: dryRun });
};
