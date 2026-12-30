const configuredMeasurementId = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();
export const GA_MEASUREMENT_ID = configuredMeasurementId || 'G-NG0NE51F3T';
export const ANALYTICS_CONFIG_SOURCE = configuredMeasurementId ? 'env' : 'fallback';
export const ANALYTICS_CONSENT_KEY = 'bbbb_privacy_consent_v1';

type ConsentState = 'granted' | 'denied' | 'unset';

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const CAMPAIGN_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'] as const;
let analyticsReady = false;
let analyticsScriptLoaded = false;

function uuid(prefix: string) {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return prefix + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

export function getCampaignParams(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const result: Record<string, string> = {};
  const params = new URL(window.location.href).searchParams;
  for (const key of CAMPAIGN_KEYS) {
    const value = params.get(key)?.trim() || '';
    if (value && /^[a-zA-Z0-9_.-]{1,80}$/.test(value)) result[key] = value;
  }
  return result;
}

function cleanPath(value: string) {
  try {
    const url = new URL(value, window.location.origin);
    return url.pathname || '/';
  } catch {
    return window.location.pathname || '/';
  }
}

function cleanOrigin(value: string) {
  try { return new URL(value).origin; } catch { return ''; }
}

export function getFlowId() {
  if (typeof window === 'undefined') return '';
  try {
    const key = 'bbbb-flow-id-v1';
    const existing = window.sessionStorage.getItem(key);
    if (existing) return existing;
    const value = uuid('bbbb_flow_');
    window.sessionStorage.setItem(key, value);
    return value;
  } catch {
    return '';
  }
}

export function getAnalyticsConsent(): ConsentState {
  if (typeof window === 'undefined') return 'unset';
  const value = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
  return value === 'granted' || value === 'denied' ? value : 'unset';
}

export function setAnalyticsConsent(value: Exclude<ConsentState, 'unset'>) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(ANALYTICS_CONSENT_KEY, value);
  window.dispatchEvent(new CustomEvent('bbbb-analytics-consent', { detail: value }));
}

function sanitizeValue(value: string | number | boolean): string | number | boolean {
  if (typeof value !== 'string') return value;
  const compact = value.replace(/[\r\n]+/g, ' ').trim();
  return compact.length > 160 ? compact.slice(0, 160) : compact;
}

function sanitizeParams(params: Record<string, string | number | boolean>) {
  const result: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (/email|name|phone|message|details|subject|body|organization/i.test(key)) continue;
    if (/url|location|referrer/i.test(key) && typeof value === 'string') {
      const clean = key === 'referrer' ? cleanOrigin(value) : cleanPath(value);
      if (clean) result[key] = clean;
      continue;
    }
    result[key] = sanitizeValue(value);
  }
  return result;
}

export function createLeadId() { return uuid('bbbb_lead_'); }
export function createEventId() { return uuid('bbbb_evt_'); }

function emitTrackingHealthPing() {
  if (!analyticsScriptLoaded || getAnalyticsConsent() !== 'granted' || !window.gtag) return;
  try {
    const key = 'bbbb-tracking-health-ping-v2';
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, '1');
    trackEvent('tracking_health_ping', { tracking_status: 'ready', tracker_version: 'bbbb-tracker-v2' });
  } catch {
    // Measurement must never block rendering.
  }
}

function trackCampaignLanding() {
  if (getAnalyticsConsent() !== 'granted' || !window.gtag) return;
  const campaign = getCampaignParams();
  if (!Object.keys(campaign).length) return;
  trackEvent('campaign_landing', { ...campaign, landing_path: window.location.pathname });
}

export function initAnalytics() {
  if (typeof window === 'undefined' || import.meta.env.DEV || getAnalyticsConsent() !== 'granted' || analyticsReady) return;
  analyticsReady = true;
  window.dataLayer = window.dataLayer || [];
  // gtag.js only processes Arguments objects; plain arrays in dataLayer are ignored.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  const existingScript = document.querySelector<HTMLScriptElement>(
    'script[data-ga4="' + GA_MEASUREMENT_ID + '"]',
  );
  const ready = () => {
    analyticsScriptLoaded = true;
    emitTrackingHealthPing();
    trackCampaignLanding();
  };
  if (existingScript) { ready(); return; }
  const script = document.createElement('script');
  script.async = true;
  script.dataset.ga4 = GA_MEASUREMENT_ID;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_MEASUREMENT_ID;
  script.addEventListener('load', ready, { once: true });
  document.head.appendChild(script);
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false,
    anonymize_ip: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
}

export function trackPageView(path: string, title: string) {
  trackEvent('page_view', { page_path: cleanPath(path), page_title: title.slice(0, 160) });
}

export function trackEvent(name: string, params: Record<string, string | number | boolean> = {}) {
  if (getAnalyticsConsent() !== 'granted' || !window.gtag) return;
  const campaign = getCampaignParams();
  const common = {
    site: 'bbbb.beauty',
    tracking_domain: window.location.hostname,
    route: window.location.pathname,
    flow_id: getFlowId(),
    event_id: createEventId(),
    consent_analytics: 'granted',
    tracker_version: 'bbbb-tracker-v2',
    ...campaign,
  };
  window.gtag('event', name, sanitizeParams({ ...common, ...params }));
}
