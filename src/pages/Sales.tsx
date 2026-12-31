import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { brand } from '../data/brand';
import { services, serviceInquiryPath, mainSitePath } from '../data/services';
import { Footer } from '../components/Footer';
import { useLang } from '../i18n/lang';
import { applySeo } from '../seo';
import { CommerceHeader } from './Services';
import '../styles/commerce-pages.css';

const process = [
  { title: { ko: '목적과 근거 정리', en: 'Define purpose and evidence' }, body: { ko: '대상, 사용 채널, 핵심 메시지, 출처와 공개 범위를 확인합니다. 준비되지 않은 자료와 판단이 필요한 부분도 구분합니다.', en: 'We establish audience, channels, key messages, sources, and disclosure limits, identifying missing materials and open decisions.' } },
  { title: { ko: '범위와 검수 합의', en: 'Agree scope and review' }, body: { ko: '결과물, 버전, 일정, 비용, 수정 범위와 권리 조건을 제안합니다. 고객 측 담당자와 전문가 검수 포함 여부를 정합니다.', en: 'We propose deliverables, versions, schedule, cost, revisions, and rights, and agree client responsibilities and whether expert review is included.' } },
  { title: { ko: '이야기와 장면 승인', en: 'Approve the story and visual direction' }, body: { ko: '시나리오·스토리보드·스타일프레임에서 과학적 표현과 시각 방향을 검토합니다. 해석과 단순화가 필요한 지점을 먼저 확인합니다.', en: 'Script, storyboard, and style frames establish scientific interpretation and visual direction, with simplifications reviewed before production.' } },
  { title: { ko: '제작·검수·전달', en: 'Produce, review, and deliver' }, body: { ko: '합의한 승인 단계에 맞춰 제작합니다. 최종 내용 승인과 채널별 기술 검수를 마친 뒤 약정한 형식으로 전달합니다.', en: 'Production follows agreed approval stages. Final content approval and channel-specific technical checks precede delivery in the agreed formats.' } },
];

export default function Sales() {
  const { lang, t } = useLang();
  const ko = lang === 'ko';
  const [serviceId, setServiceId] = useState(services[0].id);
  const title = `${ko ? '메디컬 비주얼 프로젝트 제작 안내' : 'Medical visual project guide'} | ${brand.full}`;
  const description = ko
    ? '제약·바이오·의료·메디컬 뷰티 팀을 위한 영상·시각화 제작 안내. 결과물, R&D 구분, 준비 자료와 검수 절차를 확인하세요.'
    : 'A production guide for pharma, biotech, healthcare, and medical beauty teams: deliverables, R&D boundaries, source materials, and review workflows.';
  useEffect(() => {
    applySeo({ title, description, path: `/${lang}/sales/`, lang });
  }, [description, lang, title]);

  return (
    <div className="commerce-page">
      <a className="skip-link" href="#main-content">{ko ? '본문으로 이동' : 'Skip to content'}</a>
      <CommerceHeader active="sales" />
      <main id="main-content">
        <section className="shell commerce-hero">
          <div className="commerce-hero-copy">
            <p className="commerce-kicker">{ko ? '프로젝트 제작 안내' : 'A guide to working together'}</p>
            <h1>{ko ? '복잡한 의학을,\n전달할 수 있는 장면으로.' : 'Complex medicine.\nA scene people can understand.'}</h1>
            <p className="commerce-lead">{ko ? '제약·바이오, 의료기관, 메디컬 뷰티 팀과 함께 의학·기술·제품의 설명을 설계합니다. 청중과 근거, 공개 조건에서 시작해 필요한 필름과 시각 자료를 정합니다.' : 'We work with pharma, biotech, healthcare, and medical beauty teams to explain medicine, technology, and products. Audience, evidence, and release conditions shape the films and visuals we propose.'}</p>
            <div className="commerce-actions">
              <a className="commerce-button" href="#sales-next">{ko ? '프로젝트 문의 준비' : 'Prepare a project inquiry'}</a>
              <Link className="commerce-text-link" to={mainSitePath(lang, 'services/')}>{ko ? '서비스별 제작 범위' : 'Explore service scopes'}</Link>
            </div>
          </div>
          <aside className="commerce-hero-note">
            <span className="commerce-note-line" aria-hidden="true" />
            <p>{ko ? '무엇을 보여줄지보다,\n무엇을 이해시킬지.' : 'Not just what to show.\nWhat people need to understand.'}</p>
            <small>{ko ? '의학적 의미와 시각적 해석의 경계를 정한 뒤 제작합니다.' : 'We clarify the boundary between medical meaning and visual interpretation before production.'}</small>
          </aside>
        </section>

        <section className="shell commerce-section" aria-labelledby="sales-fit-title">
          <div className="commerce-section-heading">
            <h2 id="sales-fit-title">{ko ? '이런 상황에서\n함께합니다.' : 'Where we can help.'}</h2>
            <p>{ko ? '대상마다 설명의 깊이가 다릅니다. 목적을 먼저 정하고, 필요한 결과물만 범위에 넣습니다.' : 'Different audiences need different levels of detail. We define the purpose first and scope only the deliverables it needs.'}</p>
          </div>
          <div className="commerce-sales-list">
            {services.map((service) => (
              <article key={service.id}>
                <h3><Link to={mainSitePath(lang, `services/${service.id}/`)}>{t(service.title)}</Link></h3>
                <div><p className="commerce-audience">{t(service.audience)}</p><p>{t(service.problem)}</p><p className="commerce-output-preview">{ko ? '결과물 예시: ' : 'Example output: '}{t(service.outputs[1])}</p></div>
              </article>
            ))}
          </div>
        </section>

        <section className="commerce-evidence-band" aria-labelledby="sales-evidence-title">
          <div className="shell commerce-evidence-inner">
            <h2 id="sales-evidence-title">{ko ? 'R&D와 고객 작업은\n구분해서 봅니다.' : 'R&D and client work\nare not the same evidence.'}</h2>
            <div>
              <p>{ko ? '사이트에 공개된 자체 R&D·콘셉트 스터디는 시각 언어와 제작 접근을 보여주는 연구입니다. 고객 의뢰, 임상 검증, 외부 의료 전문가 검수의 증거로 사용하지 않습니다.' : 'Self-initiated R&D and concept studies on this site demonstrate visual language and production approaches. They are not evidence of client commissions, clinical validation, or external medical review.'}</p>
              <p>{ko ? '고객 프로젝트에서는 승인된 근거·표현, 검수 담당자와 공개 권한을 새로 확인합니다. 기존 연구의 가정이나 검수 상태를 그대로 이어받지 않습니다.' : 'For a client project, approved evidence, claims, reviewers, and publication rights are established separately. Assumptions or review status from an existing study do not carry over.'}</p>
              <Link className="commerce-text-link" to={mainSitePath(lang, '#work')}>{ko ? '공개 작업과 연구 보기' : 'View public work and studies'}</Link>
            </div>
          </div>
        </section>

        <section className="shell commerce-section" aria-labelledby="sales-process-title">
          <div className="commerce-section-heading">
            <h2 id="sales-process-title">{ko ? '함께 결정하는 순서' : 'The decisions we make together'}</h2>
            <p>{ko ? '최종 렌더 전에 중요한 내용을 확인할 수 있도록, 내용과 시각 방향의 승인 단계를 나눕니다.' : 'Content and visual approvals are staged so key decisions happen before final rendering.'}</p>
          </div>
          <ol className="commerce-process">
            {process.map((step, index) => <li key={step.title.en}><span className="commerce-step-number" aria-hidden="true">{index + 1}</span><h3>{t(step.title)}</h3><p>{t(step.body)}</p></li>)}
          </ol>
        </section>

        <section className="shell commerce-section commerce-next" id="sales-next" aria-labelledby="sales-next-title">
          <div>
            <p className="commerce-kicker">{ko ? '문의 전 준비' : 'Before you inquire'}</p>
            <h2 id="sales-next-title">{ko ? '정해진 것과\n아직 모르는 것을 함께.' : 'Tell us what is decided.\nAnd what is still open.'}</h2>
            <p>{ko ? '완성된 브리프가 없어도 됩니다. 아래 내용을 아는 만큼 적어 주세요. 기밀·개인 의료 자료는 첫 문의에 첨부하지 말고 안전한 공유 방법을 먼저 협의해 주세요.' : 'A finished brief is not required. Share what you know below. Do not attach confidential or personal medical records to an initial inquiry; agree a secure sharing method first.'}</p>
          </div>
          <div className="commerce-next-form">
            <ul className="commerce-checklist">
              <li>{ko ? '대상과 목적: 누가, 무엇을 이해해야 하는지' : 'Audience and purpose: who needs to understand what'}</li>
              <li>{ko ? '결과물과 채널: 영상·발표·웹·전시 등' : 'Formats and channels: film, presentation, web, or exhibition'}</li>
              <li>{ko ? '자료와 검수: 근거 보유 여부와 담당자' : 'Sources and review: available evidence and responsible reviewers'}</li>
              <li>{ko ? '공개 시점·예산 범위·언어와 버전 수' : 'Release window, budget range, languages, and versions'}</li>
            </ul>
            <label htmlFor="sales-service">{ko ? '문의할 서비스' : 'Service to discuss'}</label>
            <select id="sales-service" value={serviceId} onChange={(event) => setServiceId(event.target.value)}>
              {services.map((service) => <option key={service.id} value={service.id}>{t(service.title)}</option>)}
            </select>
            <Link className="commerce-button" to={serviceInquiryPath(lang, serviceId)}>{ko ? '선택한 서비스로 문의하기' : 'Inquire about the selected service'}</Link>
            <small>{ko ? '홈의 문의 양식으로 이동하며 선택한 서비스가 전달됩니다. 발송은 양식에서 직접 진행합니다.' : 'Opens the home inquiry form with this service selected. Submit your inquiry from that form.'}</small>
          </div>
        </section>

        <section className="shell commerce-section commerce-sales-faq" aria-labelledby="sales-faq-title">
          <div className="commerce-section-heading"><h2 id="sales-faq-title">{ko ? '시작 전에 확인할 것' : 'Before we begin'}</h2><Link className="commerce-text-link" to={mainSitePath(lang, 'faq/')}>{ko ? '전체 FAQ 보기' : 'Read the full FAQ'}</Link></div>
          <details><summary>{ko ? '비용과 제작 기간은 어떻게 정하나요?' : 'How are cost and schedule determined?'}</summary><p>{ko ? '내용의 복잡도, 길이, 버전 수, 보유 자료, 검수 단계와 사용 권한에 따라 범위를 제안합니다. 고정 가격이나 일정을 전제로 하지 않으며, 범위 확인 후 견적과 일정을 합의합니다.' : 'Scope depends on complexity, duration, versions, source readiness, approval stages, and usage rights. There is no assumed fixed price or turnaround; a quote and schedule follow scope review.'}</p></details>
          <details><summary>{ko ? '의료 전문가 검수도 포함되나요?' : 'Is medical expert review included?'}</summary><p>{ko ? '자동으로 포함되지 않습니다. 고객 측 전문가 검수인지 별도 섭외가 필요한지 먼저 정합니다. 임상·효능 표현과 최종 공개는 지정 담당자의 승인을 전제로 합니다.' : 'Not automatically. We establish whether the client provides expert review or a separate arrangement is needed. Clinical or efficacy claims and final release require designated reviewer approval.'}</p></details>
          <details><summary>{ko ? '아직 결과물 형식이 정해지지 않았습니다.' : 'What if the format is not decided yet?'}</summary><p>{ko ? '청중, 목적, 사용할 채널부터 알려주세요. 필요한 형식과 분량, 준비 자료를 함께 정리합니다. 문의만으로 제작 계약이나 비용이 확정되는 것은 아닙니다.' : 'Start with the audience, purpose, and intended channel. We can define the format, duration, and materials together. An inquiry alone does not confirm a production agreement or cost.'}</p></details>
        </section>
      </main>
      <Footer />
    </div>
  );
}
