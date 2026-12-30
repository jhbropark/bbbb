import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { brand } from '../data/brand';
import { services, serviceInquiryPath, mainSitePath } from '../data/services';
import { Footer } from '../components/Footer';
import { LangToggle } from '../components/LangToggle';
import { useLang } from '../i18n/lang';
import { applySeo, SITE_URL } from '../seo';
import '../styles/commerce-pages.css';

/** Page navigation intentionally uses full localized routes, not home-only anchors. */
export function CommerceHeader({ active }: { active?: 'services' | 'sales' }) {
  const { lang } = useLang();
  const ko = lang === 'ko';
  return (
    <header className="commerce-header shell">
      <Link to={mainSitePath(lang)} className="hdr-brand" aria-label={`${brand.full} ${ko ? '홈' : 'home'}`}>
        <img className="hdr-logo" src="/assets/logo.png" alt={brand.name} />
        <span className="hdr-brand-sub">{brand.suffix}</span>
      </Link>
      <nav className="commerce-nav" aria-label={ko ? '주요 메뉴' : 'Main navigation'}>
        <Link to={mainSitePath(lang)}>{ko ? '홈' : 'Home'}</Link>
        <Link to={mainSitePath(lang, 'services/')} aria-current={active === 'services' ? 'page' : undefined}>{ko ? '서비스' : 'Services'}</Link>
        <Link to={`/${lang}/sales/`} aria-current={active === 'sales' ? 'page' : undefined}>{ko ? '제작 안내' : 'Project guide'}</Link>
        <Link to={mainSitePath(lang, 'faq/')}>FAQ</Link>
      </nav>
      <LangToggle />
    </header>
  );
}

export default function Services() {
  const { service: serviceId } = useParams<{ service: string }>();
  const { lang, t } = useLang();
  const ko = lang === 'ko';
  const selected = services.find((item) => item.id === serviceId);
  const missing = Boolean(serviceId && !selected);
  const visibleServices = selected ? [selected] : services;
  const title = `${missing ? (ko ? '서비스를 찾을 수 없습니다' : 'Service not found') : selected ? t(selected.title) : (ko ? '메디컬 비주얼 서비스' : 'Medical visual services')} | ${brand.full}`;
  const description = selected ? t(selected.problem) : ko
    ? '작용 기전 필름부터 환자·의료진 교육, R&D 시각화, 메디컬 뷰티, 전시 경험까지. 필요한 자료와 결과물, 검수 조건을 확인하세요.'
    : 'Explore MoA films, patient and HCP education, R&D visualization, medical beauty films, and exhibition experiences, with inputs, outputs, and review conditions.';

  useEffect(() => {
    const path = `/${lang}/services/${serviceId ? `${encodeURIComponent(serviceId)}/` : ''}`;
    applySeo({
      title, description, path, lang,
      jsonLd: missing ? undefined : {
        '@context': 'https://schema.org',
        '@type': selected ? 'Service' : 'CollectionPage',
        name: selected ? selected.title[lang] : title,
        description,
        url: `${SITE_URL}${path}`,
        ...(selected ? { provider: { '@type': 'Organization', name: brand.full, url: SITE_URL }, serviceType: selected.title[lang] } : {}),
      },
    });
    if (missing) document.querySelector('meta[name="robots"]')?.setAttribute('content', 'noindex,follow');
  }, [description, lang, missing, selected, serviceId, title]);

  return (
    <div className="commerce-page">
      <a className="skip-link" href="#main-content">{ko ? '본문으로 이동' : 'Skip to content'}</a>
      <CommerceHeader active="services" />
      <main id="main-content">
        <section className="shell commerce-hero">
          <div className="commerce-hero-copy">
            <p className="commerce-kicker">{ko ? '메디컬 비주얼 제작' : 'Medical visual production'}</p>
            <h1>{missing ? (ko ? '이 서비스는 찾을 수 없습니다.' : 'This service could not be found.') : selected ? t(selected.title) : (ko ? '설명해야 할 문제에서\n시작합니다.' : 'Start with what\nneeds explaining.')}</h1>
            <p className="commerce-lead">{missing ? (ko ? '아래 서비스 목록에서 필요한 제작 분야를 선택해주세요.' : 'Choose the production area you need from the services below.') : description}</p>
            <div className="commerce-actions">
              {selected ? <Link className="commerce-button" to={serviceInquiryPath(lang, selected.id)}>{ko ? '이 서비스로 문의하기' : 'Discuss this service'}</Link> : <a className="commerce-button" href="#service-directory">{ko ? '제작 범위 살펴보기' : 'Explore the scope'}</a>}
              <Link className="commerce-text-link" to={`/${lang}/sales/`}>{ko ? '협업 방식과 준비 사항' : 'How to work with us'}</Link>
            </div>
          </div>
          <aside className="commerce-hero-note">
            <span className="commerce-note-line" aria-hidden="true" />
            <p>{ko ? '과학적 근거에서\n이해할 수 있는 장면으로.' : 'From scientific evidence\nto an understandable scene.'}</p>
            <small>{ko ? '제작 범위와 검수 책임을 먼저 정하고, 그 안에서 시각 언어를 설계합니다.' : 'We define scope and review responsibilities before designing the visual language.'}</small>
          </aside>
        </section>

        <nav className="shell commerce-service-index" aria-label={ko ? '서비스 선택' : 'Choose a service'}>
          {selected && <Link to={`/${lang}/services/`}>{ko ? '전체 서비스' : 'All services'}</Link>}
          {services.map((item) => <Link key={item.id} to={`/${lang}/services/${item.id}/`} aria-current={item.id === serviceId ? 'page' : undefined}>{t(item.title)}</Link>)}
        </nav>

        <div className="shell commerce-directory" id="service-directory">
          {visibleServices.map((item) => (
            <article className="commerce-service" key={item.id} aria-labelledby={`title-${item.id}`}>
              <div className="commerce-service-intro">
                <p className="commerce-kicker">{t(item.audience)}</p>
                <h2 id={`title-${item.id}`}>{t(item.title)}</h2>
                <p>{t(item.problem)}</p>
                <div className="commerce-actions">
                  <Link className="commerce-button" to={serviceInquiryPath(lang, item.id)}>{ko ? '프로젝트 문의' : 'Start a project brief'}</Link>
                  {!selected && <Link className="commerce-text-link" to={`/${lang}/services/${item.id}/`}>{ko ? '서비스 상세' : 'Service details'}</Link>}
                </div>
              </div>
              <div className="commerce-specification">
                <section>
                  <h3>{ko ? '만드는 것' : 'What we make'}</h3>
                  <ul>{item.outputs.map((output) => <li key={output.en}>{t(output)}</li>)}</ul>
                </section>
                <section>
                  <h3>{ko ? '시작할 때 필요한 자료' : 'What we need to begin'}</h3>
                  <ul>{item.inputs.map((input) => <li key={input.en}>{t(input)}</li>)}</ul>
                </section>
                <section className="commerce-review">
                  <h3>{ko ? '검수와 공개 조건' : 'Review and release conditions'}</h3>
                  <p>{t(item.review)}</p>
                </section>
              </div>
            </article>
          ))}
        </div>
        <section className="commerce-closing">
          <div className="shell commerce-closing-inner">
            <h2>{ko ? '결과물보다 먼저,\n사용 목적을 알려주세요.' : 'Before the format,\ntell us the purpose.'}</h2>
            <div><p>{ko ? '최종 결과물·버전 수·일정·비용·수정 범위는 자료와 검수 조건을 확인한 뒤 제안합니다. 전문가 검수 포함 여부도 별도로 합의합니다.' : 'Deliverables, versions, schedule, cost, and revision scope are proposed after reviewing the source materials and approval requirements. Expert review is scoped separately.'}</p><Link className="commerce-text-link" to={`/${lang}/sales/`}>{ko ? '프로젝트 준비 안내 보기' : 'Read the project guide'}</Link></div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
