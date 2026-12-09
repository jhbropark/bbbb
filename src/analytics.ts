export const GA_MEASUREMENT_ID = 'G-NG0NE51F3T';
export const ANALYTICS_CONSENT_KEY = 'bbbb_privacy_consent_v1';

type ConsentState = 'granted' | 'denied' | 'unset';

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const aiReferrers: Record<string, string> = {
  'chatgpt.com': 'chatgpt',
  'chat.openai.com': 'chatgpt',
  'perplexity.ai': 'perplexity',
  'claude.ai': 'claude',
  'gemini.google.com': 'gemini',
  'copilot.microsoft.com': 'copilot',
  'you.com': 'you',
};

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
  const compact = value.replace(/[\\r\\n]+/g, ' ').trim();
  return compact.length > 160 ? compact.slice(0, 160) : compact;
}

function sanitizeParams(params: Record<string, string | number | boolean>) {
  const result: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (/email|name|phone|message|details|subject|body/i.test(key)) continue;
    if (/url|location/i.test(key) && typeof value === 'string') {
      try {
        const url = new URL(value, window.location.origin);
        result[key] = url.origin + url.pathname;
        continue;
      } catch {
        continue;
      }
    }
    result[key] = sanitizeValue(value);
  }
  return result;
}

export function initAnalytics() {
  if (
    typeof window === 'undefined' ||
    import.meta.env.DEV ||
    getAnalyticsConsent() !== 'granted' ||
    document.querySelector('script[data-ga4="' + GA_MEASUREMENT_ID + '"]')
  ) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function (...args: unknown[]) {
    window.dataLayer.push(args);
  };

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_MEASUREMENT_ID;
  script.dataset.ga4 = GA_MEASUREMENT_ID;
  document.head.appendChild(script);

  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false,
    anonymize_ip: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  try {
    const referrer = document.referrer ? new URL(document.referrer).hostname.replace(/^www\\./, '') : '';
    const source = aiReferrers[referrer];
    if (source && sessionStorage.getItem('bbbb-ai-referral') !== source) {
      sessionStorage.setItem('bbbb-ai-referral', source);
      trackEvent('ai_referral', { ai_source: source, referrer_domain: referrer });
    }
  } catch {
    // Measurement must never block rendering.
  }
}

export function createLeadId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return 'bbbb-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

export function trackPageView(path: string, title: string) {
  if (getAnalyticsConsent() !== 'granted' || !window.gtag) return;
  const cleanPath = path.split('?')[0];
  window.gtag('event', 'page_view', {
    page_path: cleanPath,
    page_location: location.origin + cleanPath,
    site: 'bbbb.beauty',
    tracking_domain: location.hostname,
    page_title: title.slice(0, 160),
  });
}

export function trackEvent(name: string, params: Record<string, string | number | boolean> = {}) {
  if (getAnalyticsConsent() !== 'granted') return;
  window.gtag?.('event', name, sanitizeParams({ ...params, site: 'bbbb.beauty', tracking_domain: location.hostname }));
}

// Consent-gated measurement health signal. No PII or full query string.
function emitTrackingHealthPing() {
  if (getAnalyticsConsent() !== 'granted' || !window.gtag) return;
  try {
    const key = 'bbbb-tracking-health-ping-v1';
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, '1');
    trackEvent('tracking_health_ping', {
      tracking_ready: 'ga4_loaded',
      consent_state: 'granted',
      page_path: location.pathname,
    });
  } catch {
    // Measurement must never block rendering.
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('bbbb-analytics-consent', (event) => {
    if ((event as CustomEvent).detail === 'granted') setTimeout(emitTrackingHealthPing, 0);
  });
  setTimeout(emitTrackingHealthPing, 1000);
}
