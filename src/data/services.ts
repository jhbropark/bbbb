import type { L, Lang } from '../i18n/lang';

export interface Service {
  id: string;
  title: L;
  problem: L;
  /** Localized label used by the contact form's deliverable select. */
  deliverable: L;
  audience: L;
  outputs: L[];
  inputs: L[];
  review: L;
}

export const services: Service[] = [
  {
    id: 'moa-film',
    title: { ko: '작용 기전 필름', en: 'MoA Film' },
    problem: {
      ko: '표적과 약물의 상호작용을 설명해야 하는데, 경로 도식만으로는 작용의 순서와 맥락이 전달되지 않습니다.',
      en: 'A pathway diagram alone cannot explain the sequence and context of how a therapy interacts with its target.',
    },
    deliverable: { ko: '작용 기전(MoA) 영상', en: 'Mechanism of Action film' },
    audience: { ko: '제약·바이오 기업의 메디컬, 연구개발, 커뮤니케이션 팀', en: 'Medical affairs, R&D, and communications teams in pharma and biotech' },
    outputs: [
      { ko: '근거와 핵심 메시지를 연결한 시나리오·스토리보드', en: 'An evidence-linked script and storyboard' },
      { ko: '분자·세포·조직 스케일의 3D 작용 기전 필름', en: 'A 3D mechanism-of-action film across molecular, cellular, or tissue scales' },
      { ko: '협의한 채널별 편집본·자막·설명용 스틸', en: 'Agreed channel edits, captions, and explanatory stills' },
    ],
    inputs: [
      { ko: '논문·구조 데이터·승인된 작용 기전 자료', en: 'Papers, structural data, and approved mechanism references' },
      { ko: '청중, 사용 채널, 전달할 메시지와 사용 가능한 주장', en: 'Audience, channels, key messages, and permitted claims' },
      { ko: '과학·의료 검수 담당자와 승인 절차', en: 'Scientific or medical reviewers and an approval workflow' },
    ],
    review: { ko: '실험 근거, 예측 구조, 설명을 위한 단순화를 구분합니다. 임상·효능 표현과 최종 의학적 정확성은 지정된 전문가의 승인을 전제로 합니다.', en: 'Experimental evidence, predicted structures, and explanatory simplifications are distinguished. Clinical or efficacy language and final medical accuracy require approval by the designated expert.' },
  },
  {
    id: 'patient-hcp',
    title: { ko: '환자·의료진 교육', en: 'Patient & HCP Education' },
    problem: { ko: '같은 질환·치료 정보도 환자 안내와 의료진 발표에서는 설명의 깊이와 표현이 달라야 합니다.', en: 'The same disease or treatment needs a different depth and vocabulary for patient guidance and HCP presentations.' },
    deliverable: { ko: '환자·의료진 교육 콘텐츠', en: 'Patient / HCP education' },
    audience: { ko: '병원, 의료기관, 환자 교육·메디컬 에듀케이션 팀', en: 'Hospitals, healthcare organizations, and patient or medical education teams' },
    outputs: [
      { ko: '환자용 또는 의료진용으로 설계한 설명 구조와 대본', en: 'An explanation structure and script designed for patients or HCPs' },
      { ko: '질환·검사·치료 과정을 설명하는 영상과 도해', en: 'Films and diagrams explaining disease, tests, or treatment pathways' },
      { ko: '발표·교육용 시각 자료와 협의한 언어별 자막', en: 'Presentation and teaching visuals with agreed language captions' },
    ],
    inputs: [
      { ko: '대상자의 사전 지식, 교육 목적과 전달 환경', en: 'Audience knowledge, learning objectives, and delivery setting' },
      { ko: '검증된 교육 자료, 용어집, 기존 발표 자료', en: 'Validated educational sources, terminology, and existing presentations' },
      { ko: '전문가 검수 담당자 및 환자용 표현 기준', en: 'Expert reviewers and patient-facing language requirements' },
    ],
    review: { ko: '교육 자료는 개별 진단·치료 조언을 대체하지 않습니다. 환자용 자료는 이해하기 쉬운지, 의료진용 자료는 전문성이 충분한지 각각 검토하고, 번역·의학 표현의 승인 범위를 사전에 정합니다.', en: 'Educational materials do not replace individual diagnosis or treatment advice. Patient readability and HCP-level detail are reviewed separately, with translation and medical sign-off responsibilities agreed in advance.' },
  },
  {
    id: 'medical-rnd',
    title: { ko: '메디컬 R&D 시각화', en: 'Medical R&D Visualization' },
    problem: { ko: '개발 중인 기술을 공유해야 하지만, 관찰된 사실과 아직 검증되지 않은 가설을 한 화면에서 구분하기 어렵습니다.', en: 'An emerging technology needs to be shared without blurring observed facts and hypotheses that have not yet been validated.' },
    deliverable: { ko: '메디컬 R&D 시각화', en: 'Medical R&D visualization' },
    audience: { ko: '바이오 연구팀, 연구기관, 기술 커뮤니케이션 팀', en: 'Biotech research teams, research institutions, and technology communications teams' },
    outputs: [
      { ko: '가설·구조·공정을 설명하는 비주얼 리서치', en: 'Visual research explaining hypotheses, structures, or processes' },
      { ko: '탐색용 스타일프레임·모션 테스트·콘셉트 필름', en: 'Exploratory style frames, motion tests, and concept films' },
      { ko: '근거·가정·시각적 해석을 구분한 설명 자료', en: 'Supporting notes distinguishing evidence, assumptions, and visual interpretation' },
    ],
    inputs: [
      { ko: '공유 가능한 연구 개요·데이터·참고 문헌', en: 'A shareable research outline, data, and reference literature' },
      { ko: '검증 단계, 공개 가능 범위와 기밀 조건', en: 'Validation stage, disclosure limits, and confidentiality requirements' },
      { ko: '연구 책임자와 기술 검토 기준', en: 'A research lead and technical review criteria' },
    ],
    review: { ko: '시각화는 실험 검증이나 임상 근거가 아닙니다. 예측·가설은 명시하고, 연구 책임자가 기술적 표현과 공개 범위를 검토합니다.', en: 'Visualization is not experimental validation or clinical evidence. Predictions and hypotheses are labeled; the research lead reviews technical interpretation and disclosure limits.' },
  },
  {
    id: 'medical-beauty',
    title: { ko: '메디컬 뷰티 제품 필름', en: 'Medical Beauty Product Film' },
    problem: { ko: '제품의 질감과 사용 경험을 보여주면서도, 성분·기술 설명이 검증되지 않은 효능 주장으로 보이지 않아야 합니다.', en: 'Product texture and use need to be shown without turning ingredient or technology explanations into unsupported efficacy claims.' },
    deliverable: { ko: '메디컬 뷰티 제품 필름', en: 'Medical beauty product film' },
    audience: { ko: '더마코스메틱, 메디컬 뷰티, 의료기기 브랜드·제품 팀', en: 'Brand and product teams in dermocosmetics, medical beauty, and medical devices' },
    outputs: [
      { ko: '제품·패키지·제형을 위한 CGI 필름', en: 'CGI films for products, packaging, and formulations' },
      { ko: '승인된 성분·구조·기술 설명 시퀀스', en: 'Sequences explaining approved ingredients, structures, or technology' },
      { ko: '웹·세일즈·SNS용으로 협의한 편집본과 스틸', en: 'Agreed web, sales, and social edits and stills' },
    ],
    inputs: [
      { ko: '제품 분류, 사용 목적, 승인된 문구·근거', en: 'Product classification, intended use, and approved wording with evidence' },
      { ko: '제품·패키지 자료, CAD 또는 촬영 레퍼런스', en: 'Product and packaging references, CAD, or photography' },
      { ko: '브랜드 가이드와 규제·광고 검토 담당자', en: 'Brand guidelines and regulatory or advertising reviewers' },
    ],
    review: { ko: '제품 분류와 공개 국가에 따른 광고 기준을 먼저 확인합니다. 사용 전후 효과나 임상 효능은 근거·사용 권한과 담당자의 승인 없이 표현하지 않습니다.', en: 'Product classification and advertising requirements in the target market are clarified first. Before-and-after or clinical efficacy claims are not depicted without evidence, usage rights, and reviewer approval.' },
  },
  {
    id: 'exhibition-interactive',
    title: { ko: '전시·인터랙티브 경험', en: 'Exhibition & Interactive Experience' },
    problem: { ko: '학회·전시에서 복잡한 의학 내용을 짧은 관람 시간 안에 이해시키고, 공간과 화면 조건에도 맞춰야 합니다.', en: 'Complex medicine must become understandable during a short exhibition visit, within the constraints of the space and its displays.' },
    deliverable: { ko: '전시·인터랙티브 콘텐츠', en: 'Exhibition / interactive content' },
    audience: { ko: '학회·전시 담당자, 의료·바이오 브랜드, 공간 기획사', en: 'Congress and exhibition teams, medical or biotech brands, and spatial design agencies' },
    outputs: [
      { ko: '관람 동선과 메시지에 맞춘 경험 설계', en: 'Experience design aligned with visitor flow and key messages' },
      { ko: '루프 필름·멀티스크린 비주얼·인터랙션 프로토타입', en: 'Loop films, multiscreen visuals, and interaction prototypes' },
      { ko: '협의한 장비 사양별 콘텐츠와 운영 안내', en: 'Content for agreed hardware specifications and operating notes' },
    ],
    inputs: [
      { ko: '공간 도면, 디스플레이·장비 사양과 운영 환경', en: 'Floor plans, display and hardware specifications, and operating conditions' },
      { ko: '관람객, 관람 시간, 전달할 핵심 내용', en: 'Visitor profiles, dwell time, and essential messages' },
      { ko: '현장·개발 파트너, 테스트 일정과 콘텐츠 검수 담당자', en: 'On-site and development partners, test windows, and content reviewers' },
    ],
    review: { ko: '콘텐츠 검수와 현장 기술 검수를 구분합니다. 장비 공급·설치·유지보수·현장 지원은 별도 범위를 확인하고, 실제 환경 테스트와 인수 기준을 합의합니다.', en: 'Content review and on-site technical acceptance are separate. Hardware, installation, maintenance, and on-site support require an agreed scope, real-environment testing, and acceptance criteria.' },
  },
];

export const serviceProblemPaths: { id: string; serviceId: string; problem: L }[] = [
  { id: 'mechanism', serviceId: 'moa-film', problem: { ko: '약물이 어떻게 작용하는지 보여줘야 합니다.', en: 'We need to show how a therapy works.' } },
  { id: 'patient', serviceId: 'patient-hcp', problem: { ko: '환자에게 질환과 치료 과정을 쉽게 설명해야 합니다.', en: 'We need to make disease and treatment clear for patients.' } },
  { id: 'hcp', serviceId: 'patient-hcp', problem: { ko: '의료진 발표에 쓸 정확한 시각 자료가 필요합니다.', en: 'We need precise visuals for an HCP presentation.' } },
  { id: 'research', serviceId: 'medical-rnd', problem: { ko: '개발 중인 기술과 연구 가설을 공유해야 합니다.', en: 'We need to communicate a technology still in development.' } },
  { id: 'product', serviceId: 'medical-beauty', problem: { ko: '제품의 질감과 기술을 함께 보여주고 싶습니다.', en: 'We need to show both product texture and its technology.' } },
  { id: 'experience', serviceId: 'exhibition-interactive', problem: { ko: '의학 이야기를 전시 공간의 경험으로 만들고 싶습니다.', en: 'We need to turn a medical story into an exhibition experience.' } },
];

/** Cross-subdomain home links must leave the dedicated sales host. */
export function mainSitePath(lang: Lang, suffix = '') {
  const origin = typeof window !== 'undefined' && window.location.hostname === 'sales.bbbb.beauty'
    ? 'https://bbbb.beauty'
    : '';
  return `${origin}/${lang}/${suffix}`;
}

export function serviceInquiryPath(lang: Lang, serviceId: string) {
  return mainSitePath(lang, `?service=${encodeURIComponent(serviceId)}#contact`);
}
