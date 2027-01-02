import { Link } from 'react-router-dom';
import { services, serviceProblemPaths } from '../data/services';
import { useLang } from '../i18n/lang';
import '../styles/commerce-pages.css';

/** Home-page entry: six customer problems, linked to five service routes. */
export function ServiceEntry() {
  const { lang, t } = useLang();
  const ko = lang === 'ko';
  return (
    <section className="service-entry" id="services" aria-labelledby="service-entry-title">
      <div className="shell service-entry-inner">
        <div className="service-entry-intro">
          <p className="commerce-kicker">{ko ? '어떤 설명이 필요한가요?' : 'What needs explaining?'}</p>
          <h2 id="service-entry-title">{ko ? '필요한 장면을\n함께 정합니다.' : 'Define the scene\nyou need.'}</h2>
          <p>{ko ? '질환, 치료, 연구, 제품. 누구에게 무엇을 전달할지에 따라 제작 방식이 달라집니다.' : 'Disease, therapy, research, or a product. The audience and the message determine how we make it visible.'}</p>
          <Link className="commerce-text-link" to={`/${lang}/services/`}>{ko ? '전체 서비스 보기' : 'Explore all services'}</Link>
          {!ko && <div><a className="commerce-text-link" href="#moa-storyboard">Preview a 3-scene MoA storyboard</a></div>}
        </div>
        <ul className="service-entry-paths">
          {serviceProblemPaths.map((path) => {
            const service = services.find((item) => item.id === path.serviceId)!;
            return (
              <li key={path.id}>
                <Link to={`/${lang}/services/${service.id}/`}>
                  <span className="service-entry-problem">{t(path.problem)}</span>
                  <span className="service-entry-destination">{t(service.title)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default ServiceEntry;
