import { projectEvidence, type Project } from '../data/brand';
import { useLang } from '../i18n/lang';

/** Public status, not a client credential or clinical validation. */
export function ProjectEvidence({ project }: { project: Project }) {
  const { lang, t } = useLang();
  const ko = lang === 'ko';
  const e = projectEvidence(project);
  const fields = [
    [ko ? '프로젝트 유형' : 'Project type', t(e.type)],
    [ko ? '의뢰 구분' : 'Commission status', t(e.commission)],
    [ko ? '담당 범위' : 'Our scope', t(e.scope)],
    [ko ? '의료 검수' : 'Medical review', ko ? '내부 검토 · 외부 의료 검수 없음' : 'Internal review · No external medical review'],
    [ko ? '제작 결과물' : 'Produced outputs', t(e.deliverables)],
    [ko ? '임상 효능 주장' : 'Clinical efficacy', t(e.claims)],
  ];
  return <section className="project-evidence" aria-label={ko ? '프로젝트 공개 상태' : 'Project evidence and status'}><dl>{fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p>{ko ? '자체 제작한 연구·콘셉트 결과물이며 고객 납품 실적으로 제시하지 않습니다.' : 'Self-initiated research or concept outputs, not presented as delivered client work.'}</p></section>;
}
