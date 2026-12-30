import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import WorkDetail from './pages/WorkDetail';
import NotFound from './pages/NotFound';
import Faq from './pages/Faq';
import Services from './pages/Services';
import Sales from './pages/Sales';
import Brief from './pages/Brief';
import './styles/commerce-pages.css';
import './styles/commerce.css';
import { getAnalyticsConsent, initAnalytics, setAnalyticsConsent, trackEvent, trackPageView } from './analytics';

/** Reset scroll to top on every route change (detail pages start at the top). */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function LegacyWorkRedirect() {
  const { pathname } = useLocation();
  return <Navigate to={`/ko${pathname}/`} replace />;
}

function AnalyticsConsentBanner() {
  const readConsent = () => {
    try { return getAnalyticsConsent(); } catch { return 'denied' as const; }
  };
  const [consent, setConsent] = useState(readConsent);

  useEffect(() => {
    const onConsent = () => {
      try { setConsent(getAnalyticsConsent()); } catch { setConsent('denied'); }
    };
    window.addEventListener('bbbb-analytics-consent', onConsent);
    return () => window.removeEventListener('bbbb-analytics-consent', onConsent);
  }, []);

  if (consent !== 'unset') return null;

  const allow = () => {
    try {
      setAnalyticsConsent('granted');
      initAnalytics();
    } catch { setConsent('denied'); }
  };
  const deny = () => {
    try { setAnalyticsConsent('denied'); } catch { setConsent('denied'); }
  };

  return (
    <aside
      aria-label="Analytics consent"
      style={{
        position: 'fixed', bottom: 16, left: 16, right: 16, zIndex: 1000,
        display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 16px', background: '#101820', color: '#fff', borderRadius: 12,
        boxShadow: '0 8px 30px rgba(0,0,0,.18)', fontSize: 13,
      }}
    >
      <span>사이트 이용 통계를 위해 익명화된 방문·클릭 데이터를 사용합니다. 거부해도 사이트 이용에는 영향이 없습니다.</span>
      <span style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
        <button type="button" onClick={deny} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #8b98a4', background: 'transparent', color: '#fff' }}>거부</button>
        <button type="button" onClick={allow} style={{ padding: '8px 10px', borderRadius: 8, border: 0, background: '#fff', color: '#101820', fontWeight: 700 }}>허용</button>
      </span>
    </aside>
  );
}

function AnalyticsTracker() {
  const location = useLocation();

  useEffect(() => {
    const report = () => {
      try {
        initAnalytics();
        trackPageView(location.pathname, document.title);
      } catch { /* Unavailable storage must not interrupt rendering. */ }
    };
    const timer = window.setTimeout(report, 80);
    const onConsent = (event: Event) => {
      if ((event as CustomEvent<string>).detail === 'granted') report();
    };
    window.addEventListener('bbbb-analytics-consent', onConsent);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('bbbb-analytics-consent', onConsent);
    };
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a');
      if (!link) return;
      try {
      const href = link.href;
      if (href.startsWith('mailto:')) trackEvent('project_brief_open', { link_text: link.textContent?.trim() || 'email' });
      if (href.startsWith('https://sales.bbbb.beauty')) trackEvent('sales_resource_click', { link_url: href });
      if (/\/(ko|en)\/work\//.test(href)) trackEvent('project_link_click', { link_url: href });
      if (/\/(ko|en)\/faq\//.test(href)) trackEvent('faq_link_click', { link_url: href });
      if (/\/(ko|en)\/services\//.test(href)) trackEvent('service_link_click', { link_url: href });
      if (/\/(ko|en)\/sales\//.test(href)) trackEvent('sales_resource_click', { link_url: href });
      const inquiryService = new URL(href, window.location.origin).searchParams.get('service');
      if (inquiryService && link.hash === '#contact') trackEvent('service_inquiry_click', { service: inquiryService });
      } catch { /* Analytics must not block a link click. */ }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <AnalyticsTracker />
      <AnalyticsConsentBanner />
      <Routes>
        <Route path="/" element={<Navigate to={window.location.hostname === 'sales.bbbb.beauty' ? '/ko/sales/' : '/ko/'} replace />} />
        <Route path="/ko/brief" element={<Brief />} />
        <Route path="/en/brief" element={<Brief />} />
        <Route path="/ko/services" element={<Services />} />
        <Route path="/en/services" element={<Services />} />
        <Route path="/ko/services/:service" element={<Services />} />
        <Route path="/en/services/:service" element={<Services />} />
        <Route path="/ko/sales" element={<Sales />} />
        <Route path="/en/sales" element={<Sales />} />
        <Route path="/ko" element={window.location.hostname === 'sales.bbbb.beauty' ? <Sales /> : <Home />} />
        <Route path="/en" element={window.location.hostname === 'sales.bbbb.beauty' ? <Sales /> : <Home />} />
        <Route path="/ko/work/:slug" element={<WorkDetail />} />
        <Route path="/en/work/:slug" element={<WorkDetail />} />
        <Route path="/ko/faq" element={<Faq />} />
        <Route path="/en/faq" element={<Faq />} />
        <Route path="/faq" element={<Navigate to="/ko/faq/" replace />} />
        <Route path="/work/:slug" element={<LegacyWorkRedirect />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
