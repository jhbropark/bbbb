import { useRef, useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { useReveal } from '../hooks/useReveal';
import { brand } from '../data/brand';
import { useLang } from '../i18n/lang';
import { ui } from '../i18n/ui';
import { createLeadId, trackEvent } from '../analytics';

export function Contact({ reduced }: { reduced: boolean }) {
  const { lang, t } = useLang();
  const ref = useRef<HTMLElement>(null);
  useReveal(ref, !reduced);
  const headline = ui.contact.headline[lang];
  const ko = lang === 'ko';
  const startedAtRef = useRef(Date.now());
  const [submitState, setSubmitState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitState === 'sending') return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const get = (name: string) => String(data.get(name) || '').trim();
    const leadId = createLeadId();
    const query = new URLSearchParams(window.location.search);
    const payload = {
      lead_id: leadId,
      form_started_at: startedAtRef.current,
      organization: get('organization'), name: get('name'), email: get('email'),
      product: get('product'), deliverable: get('deliverable'), channel: get('channel'),
      timeline: get('timeline'), budget: get('budget'), review: get('review'),
      message: get('message'), website: get('website'), language: lang,
      landing_page: window.location.href, referrer: document.referrer,
      utm_source: query.get('utm_source') || '', utm_medium: query.get('utm_medium') || '',
      utm_campaign: query.get('utm_campaign') || '',
    };
    trackEvent('lead_intent', { lead_id: leadId, language: lang, deliverable: payload.deliverable, budget_range: payload.budget, review_plan: payload.review });
    setSubmitState('sending');
    try {
      const response = await fetch('/api/brief', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error('brief_submit_failed');
      trackEvent('generate_lead', { lead_id: leadId, language: lang, deliverable: payload.deliverable, budget_range: payload.budget, review_plan: payload.review, submission_status: 'accepted' });
      setSubmitState('success');
      form.reset();
      startedAtRef.current = Date.now();
    } catch {
      trackEvent('generate_lead', { lead_id: leadId, language: lang, submission_status: 'error' });
      setSubmitState('error');
    }
  };

  return (
    <section id="contact" className="section contact" ref={ref}>
      <div className="shell contact-inner">
        <div className="contact-intro">
          <p className="eyebrow" data-reveal>{t(ui.contact.cta)}</p>
          <h2 className="contact-headline" data-reveal>
            {headline.map((line, i) => (
              <span key={line}>
                {line}
                {i < headline.length - 1 && <br />}
              </span>
            ))}
          </h2>
          <p className="contact-text" data-reveal>{t(ui.contact.text)}</p>
          <a className="ul-link contact-mail" href={`mailto:${brand.email}`} data-reveal>
            {t(ui.contact.direct)} · {brand.email}
          </a>
        </div>

        <form className="brief-form" onSubmit={submit} data-reveal>
          <div className="brief-grid">
            <label>
              <span>{ko ? '회사·기관' : 'Company / Organization'}</span>
              <input name="organization" autoComplete="organization" required />
            </label>
            <label>
              <span>{ko ? '담당자 이름' : 'Contact name'}</span>
              <input name="name" autoComplete="name" required />
            </label>
            <label>
              <span>{ko ? '회신 이메일' : 'Reply email'}</span>
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
              <span>{ko ? '치료·제품 분야' : 'Therapy / Product'}</span>
              <input name="product" placeholder={ko ? '예: 면역항암, 의료기기, 더마코스메틱' : 'e.g. immuno-oncology, medical device'} required />
            </label>
            <label>
              <span>{ko ? '필요한 결과물' : 'Deliverable'}</span>
              <select name="deliverable" required defaultValue="">
                <option value="" disabled>{ko ? '선택' : 'Select'}</option>
                <option>{ko ? '작용 기전(MoA) 영상' : 'Mechanism of Action film'}</option>
                <option>{ko ? '브랜드·제품 필름' : 'Brand / product film'}</option>
                <option>{ko ? '환자·의료진 교육 콘텐츠' : 'Patient / HCP education'}</option>
                <option>{ko ? '전시·인터랙티브 콘텐츠' : 'Exhibition / interactive content'}</option>
                <option>{ko ? '아직 미정' : 'Not decided yet'}</option>
              </select>
            </label>
            <label>
              <span>{ko ? '사용 채널' : 'Primary channel'}</span>
              <input name="channel" placeholder={ko ? '웹, 전시, 학회, 세일즈, SNS' : 'Web, exhibition, congress, sales, social'} />
            </label>
            <label>
              <span>{ko ? '희망 일정' : 'Timeline'}</span>
              <input name="timeline" placeholder={ko ? '예: 2027년 1월 공개' : 'e.g. launch in Jan 2027'} />
            </label>
            <label>
              <span>{ko ? '예산 범위' : 'Budget range'}</span>
              <select name="budget" defaultValue="">
                <option value="">{ko ? '협의 필요' : 'To be discussed'}</option>
                <option>{ko ? '1천만원 미만' : 'Under KRW 10M'}</option>
                <option>{ko ? '1천만–3천만원' : 'KRW 10M–30M'}</option>
                <option>{ko ? '3천만–5천만원' : 'KRW 30M–50M'}</option>
                <option>{ko ? '5천만원 이상' : 'KRW 50M+'}</option>
              </select>
            </label>
            <label className="brief-wide">
              <span>{ko ? '의료 검수 계획' : 'Medical review plan'}</span>
              <select name="review" defaultValue="">
                <option value="">{ko ? '미정' : 'Not decided'}</option>
                <option>{ko ? '고객사 의료진 검수 예정' : 'Client medical review planned'}</option>
                <option>{ko ? '외부 전문가 검수 필요' : 'External expert review needed'}</option>
                <option>{ko ? '의료 검수 불필요' : 'Medical review not required'}</option>
              </select>
            </label>
            <label className="brief-wide">
              <span>{ko ? '프로젝트 설명' : 'Project details'}</span>
              <textarea name="message" rows={5} placeholder={ko ? '전달해야 할 핵심 내용과 참고 링크를 적어주세요.' : 'Share the key message and any reference links.'} required />
            </label>
          </div>
          <label aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
            <span>Website</span>
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
          <p className="brief-note">{t(ui.contact.note)}</p>
          {submitState === 'success' && <p role="status" aria-live="polite" className="brief-note">{ko ? '문의가 접수되었습니다. 1영업일 내 회신드리겠습니다.' : 'Your brief was received. We will reply within one business day.'}</p>}
          {submitState === 'error' && <p role="alert" className="brief-note">{ko ? '접수에 실패했습니다. 잠시 후 다시 시도하거나 직접 이메일을 보내주세요.' : 'Submission failed. Please retry or email us directly.'}</p>}
          <button className="btn btn-solid brief-submit" type="submit" data-cursor="Send" disabled={submitState === 'sending'}>
            <span>{submitState === 'sending' ? (ko ? '전송 중…' : 'Sending…') : t(ui.contact.submit)}</span>
            <ArrowRight className="btn-ico" size={18} strokeWidth={2} />
          </button>
        </form>
      </div>
    </section>
  );
}
