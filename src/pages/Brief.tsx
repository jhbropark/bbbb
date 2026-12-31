import { useEffect } from 'react';
import { useLang } from '../i18n/lang';
import { CommerceHeader } from './Services';
import { Footer } from '../components/Footer';
import { getCampaignParams, trackEvent } from '../analytics';
import { mainSitePath } from '../data/services';
import { applySeo, SITE_URL } from '../seo';
import '../styles/brief.css';

// Shared with static SEO output to keep browser and crawler copy aligned.
// eslint-disable-next-line react-refresh/only-export-components
export const briefCopy = {
  ko: {
    title: '의료 영상 제작 전에, 이 여섯 가지만 정리하세요.',
    description: '대상, 메시지, 근거, 표현 범위, 사용 채널, 제작 조건을 한 장으로 정리하는 무료 프로젝트 브리프. 개인정보 입력 없이 PDF를 내려받으세요.',
    intro: '영상의 스타일을 고르기 전에, 무엇을 누구에게 설명할지부터 정리해 보세요. 정해지지 않은 항목은 «미정»으로 남겨도 됩니다.',
    download: '한국어 브리프 PDF 다운로드', free: '1페이지 PDF · 개인정보 입력 없이 다운로드', preview: '한 장에 담을 내용',
    heading: '작성할 때는 이렇게 구체화하세요.', instruction: '아래 질문을 팀과 함께 확인하고 PDF에 핵심만 옮겨 적으세요. 부족한 자료와 아직 합의하지 않은 조건도 표시합니다.',
    prompt: '적어 볼 내용', example: '작성 예시',
    topics: [
      ['대상과 이해 목표', '누가 보나요? 시청 후 무엇을 이해해야 하나요? 시청자가 이미 알고 있는 내용과 혼동하기 쉬운 부분을 함께 적으세요.', '대상 / 사전 지식 / 시청 후 이해할 내용', '연구 배경을 모르는 내부 협업팀이 후보물질 연구의 목적을 이해한다.'],
      ['하나의 핵심 메시지', '여러 내용을 나열하기보다, 이번 영상에서 반드시 남아야 할 문장 하나를 정하세요.', '핵심 문장 1개 / 이번에 다루지 않을 내용', '연구 중인 작용 가설을 설명한다. 효능 비교와 치료 권고는 다루지 않는다.'],
      ['근거 자료와 출처', '논문·공개 데이터·내부 자료를 구분하세요. 버전, 날짜, 사용 권한과 인용 가능한 범위를 확인합니다.', '자료명 / 출처 링크 / 버전·날짜 / 사용·공개 가능 여부', '공개 논문 A의 도식은 참고용. 내부 자료 B는 외부 사용 전 승인이 필요하다.'],
      ['표현 경계와 검수 담당', '확인된 사실, 연구 가설, 설명을 위한 단순화를 구분하세요. 주장별 확인 담당자와 승인 시점을 정합니다.', '가능한 주장 / 피해야 할 표현 / 검수 역할 / 승인 시점', '가설은 가설로 표시한다. 임상 효능을 단정하지 않는다. 의학·규제 검수 담당은 협의 중이다.'],
      ['사용 채널과 영상 규격', '어떤 장소와 환경에서 시청하나요? 화면 비율, 길이, 언어, 자막과 음성 필요 여부를 적으세요.', '채널 / 비율 / 길이 / 언어 / 자막·음성', '학회 발표용 16:9, 약 60초, 한국어 자막. 세로형 재편집은 별도 협의한다.'],
      ['결과물·일정·작업 범위', '최종 파일과 버전 수, 필요한 날짜, 검수 시간을 구분하세요. 수정 횟수·원본 파일·추가 버전은 별도로 확인합니다.', '파일·버전 / 목표 일정 / 검수 기간 / 예산 범위 / 포함·제외 항목', '영상 1편과 스틸 3장. 공개일은 미정. 원본 파일과 추가 언어 버전은 별도 협의한다.'],
    ],
    noteTitle: '외부 공유 전, 민감정보는 빼주세요.', note: '환자 식별 정보, 진료 기록, 기밀 연구 자료는 브리프나 일반 문의에 넣지 마세요. 필요한 자료의 공유 방식과 권한은 별도로 협의합니다.',
    disclaimer: '일반적인 제작 기획을 돕는 자료이며 의료 자문이 아닙니다. 의료·규제 검수, 임상 효능 또는 분자 수준의 정확성을 보증하지 않습니다.',
    evidence: '공개 프로젝트는 자체 R&D 6개와 콘셉트 스터디 2개입니다. 고객 납품 실적이나 외부 의료 검수의 증거로 제시하지 않습니다.',
    consultTitle: '정리한 다음, 필요한 범위만 함께 이야기해요.', consult: '상담은 선택입니다. 기존 문의 페이지에서 목적과 제작 조건을 알려주세요. 이 링크는 문의 페이지로 이동하며 예약을 확정하지 않습니다.', consultCta: '제작 상담 문의로 이동', again: 'PDF 다시 다운로드',
  },
  en: {
    title: 'Before a medical visual, clarify these six things.',
    description: 'A free one-page project brief covering audience, message, evidence, claim boundaries, channels and scope. Download the PDF without sharing personal information.',
    intro: 'Before choosing a visual style, decide what needs explaining and to whom. Leave anything unresolved marked “to be agreed.”',
    download: 'Download the English brief PDF', free: '1-page PDF · No personal information required', preview: 'What fits on one page',
    heading: 'Make the brief specific enough to use.', instruction: 'Work through these questions with your team, then put the essentials in the PDF. Flag missing sources and conditions that still need agreement.',
    prompt: 'What to record', example: 'Illustrative example',
    topics: [
      ['Audience and understanding', 'Who is watching? What should they understand afterwards? Note their prior knowledge and likely points of confusion.', 'Audience / prior knowledge / intended understanding', 'An internal team unfamiliar with the research understands the purpose of a candidate-molecule study.'],
      ['One key message', 'Choose the single sentence viewers should retain, rather than a list of everything the project could say.', 'One core sentence / what is out of scope', 'Explain the mechanism hypothesis under investigation. Exclude efficacy comparisons and treatment recommendations.'],
      ['Evidence and sources', 'Separate papers, public data and internal materials. Check versions, dates, usage rights and disclosure limits.', 'Source title / link / version and date / usage and disclosure permission', 'Published diagram A is a reference only. Internal document B needs approval before external use.'],
      ['Claim boundaries and reviewer', 'Separate established findings, hypotheses and explanatory simplifications. Assign responsibility and an approval point for each claim.', 'Allowed claims / excluded wording / reviewer roles / approval timing', 'Label hypotheses as hypotheses. Do not assert clinical efficacy. Medical and regulatory reviewers are to be agreed.'],
      ['Channel and format', 'Where and how will it be viewed? Specify ratio, duration, language, captions and narration requirements.', 'Channel / ratio / duration / language / captions and voice', 'Congress presentation, 16:9, around 60 seconds, Korean captions. A vertical recut is separately scoped.'],
      ['Deliverables, timeline and scope', 'List final files and versions, target dates and review windows. Agree revisions, source files and extra versions separately.', 'Files and versions / target date / review time / budget range / inclusions and exclusions', 'One film and three stills. Release date to be agreed. Source files and extra languages are separately scoped.'],
    ],
    noteTitle: 'Remove sensitive information before sharing.', note: 'Do not put patient identifiers, medical records or confidential research in the brief or general inquiry form. Agree a suitable sharing method and permissions separately.',
    disclaimer: 'This is a general production-planning aid, not medical advice. It does not guarantee medical or regulatory review, clinical efficacy or molecular-level accuracy.',
    evidence: 'The public portfolio contains six internal R&D projects and two concept studies. These are not presented as client deliveries or evidence of external medical review.',
    consultTitle: 'Once it is clear, discuss only the scope you need.', consult: 'Consultation is optional. Use the existing contact page to share your purpose and production requirements. This link opens an inquiry page; it does not confirm an appointment.', consultCta: 'Go to the production inquiry', again: 'Download the PDF again',
  },
};

export default function Brief() {
  const { lang } = useLang();
  const text = briefCopy[lang];
  const pdf = '/resources/medical-visual-brief-' + lang + '.pdf';
  // The existing parser accepts only the four bounded, non-PII campaign parameters.
  const campaign = new URLSearchParams(getCampaignParams()).toString();
  const consult = mainSitePath(lang, (campaign ? '?' + campaign : '') + '#contact');
  const title = text.title + ' | bbbb MEDICAL VISUAL';
  useEffect(() => {
    applySeo({ title, description: text.description, path: '/' + lang + '/brief/', lang, image: '/assets/logo.png',
      jsonLd: { '@context': 'https://schema.org', '@type': 'WebPage', name: title,
        description: text.description, url: SITE_URL + '/' + lang + '/brief/', inLanguage: lang } });
  }, [lang, title, text.description]);

  const recordClick = (event: 'resource_download_click' | 'resource_consult_click') => {
    try { trackEvent(event, { resource_id: 'medical-visual-brief', resource_language: lang }); }
    catch { /* Storage or tracking failures must not interrupt navigation. */ }
  };
  const download = (label: string) => <a className="brief-download" href={pdf} download onClick={() => recordClick('resource_download_click')}>{label}</a>;
  return (
    <div className="commerce-page brief-page">
      <a className="skip-link" href="#main-content">{lang === 'ko' ? '본문으로 이동' : 'Skip to content'}</a>
      <CommerceHeader />
      <main id="main-content">
        <section className="shell brief-hero" aria-labelledby="brief-title">
          <div><h1 id="brief-title">{text.title}</h1><p className="brief-intro">{text.intro}</p><div className="brief-actions">{download(text.download)}<p>{text.free}</p></div></div>
          <aside className="brief-sheet" aria-labelledby="brief-preview-title"><p className="brief-sheet-format">{lang === 'ko' ? '프로젝트 브리프 / 1페이지' : 'Project brief / 1 page'}</p><h2 id="brief-preview-title">{text.preview}</h2><ul>{text.topics.map(([name]) => <li key={name}>{name}</li>)}</ul><p>{lang === 'ko' ? '팀 안에서 먼저 정리하고, 공유할 내용만 선택하세요.' : 'Align within your team first. Choose what you want to share.'}</p></aside>
        </section>
        <section className="shell brief-guide" aria-labelledby="brief-guide-title"><div className="brief-guide-head"><h2 id="brief-guide-title">{text.heading}</h2><p>{text.instruction}</p></div><div>{text.topics.map(([name, question, prompt, example]) => <article className="brief-topic" key={name}><div><h3>{name}</h3><p>{question}</p></div><dl><div><dt>{text.prompt}</dt><dd>{prompt}</dd></div><div><dt>{text.example}</dt><dd>{example}</dd></div></dl></article>)}</div></section>
        <aside className="shell brief-boundaries" aria-labelledby="brief-boundaries-title"><div><h2 id="brief-boundaries-title">{text.noteTitle}</h2><p>{text.note}</p></div><div><p>{text.disclaimer}</p><p>{text.evidence}</p></div></aside>
        <section className="shell brief-closing" aria-labelledby="brief-consult-title"><h2 id="brief-consult-title">{text.consultTitle}</h2><div><p>{text.consult}</p><a className="brief-consult" href={consult} onClick={() => recordClick('resource_consult_click')}>{text.consultCta}</a><div className="brief-repeat">{download(text.again)}</div></div></section>
      </main>
      <Footer />
    </div>
  );
}
