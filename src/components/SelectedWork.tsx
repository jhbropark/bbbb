import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useReveal } from '../hooks/useReveal';
import { BioField } from './BioField';
import { projects, projectEvidence, type Project } from '../data/brand';
import { useLang } from '../i18n/lang';
import { ui } from '../i18n/ui';

interface Props {
  reduced: boolean;
  isMobile: boolean;
}

/** Hover-to-play on desktop; play the single most-centred card on mobile. */
function WorkVideo({ src, poster, isMobile }: { src: string; poster: string; isMobile: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  // Video posters are requested eagerly by browsers even with preload="none".
  // Attach poster and source only when the card is close to the viewport.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoaded(true);
          io.disconnect();
        }
      },
      { rootMargin: '800px 0px' },
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    const wrap = wrapRef.current;
    if (!v || !wrap || !loaded) return;

    if (isMobile) {
      const io = new IntersectionObserver(
        (entries) => entries.forEach((e) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause())),
        { threshold: 0.6 },
      );
      io.observe(wrap);
      return () => io.disconnect();
    }
    const enter = () => v.play().catch(() => {});
    const leave = () => {
      v.pause();
      v.currentTime = 0;
    };
    wrap.addEventListener('mouseenter', enter);
    wrap.addEventListener('mouseleave', leave);
    return () => {
      wrap.removeEventListener('mouseenter', enter);
      wrap.removeEventListener('mouseleave', leave);
    };
  }, [isMobile, loaded]);

  return (
    <div className="work-media" ref={wrapRef} data-cursor="Play">
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"
        poster={loaded ? poster : undefined}
        aria-hidden="true"
      >
        {loaded && <source src={src} type="video/mp4" />}
      </video>
    </div>
  );
}

function Card({ p, i, isMobile }: { p: Project; i: number; isMobile: boolean }) {
  const { lang, t } = useLang();
  const evidence = projectEvidence(p);
  return (
    <Link
      to={`/${lang}/work/${p.slug}/`}
      className={`work-card work-card--${p.size}`}
      data-cursor="View"
      aria-label={`${p.title} — ${t(p.category)} ${t(ui.work.viewAria)}`}
    >
      {p.media === 'video' && p.src && p.poster ? (
        <WorkVideo src={p.src} poster={p.poster} isMobile={isMobile} />
      ) : (
        <div className="work-media">
          <BioField seed={7 + i} scheme={p.scheme || 'blue'} />
        </div>
      )}
      <div className="work-meta">
        <span className="work-type">{t(evidence.type)}</span>
        <span className="work-commission">{t(evidence.commission)}</span>
        <h3 className="work-title">{p.title}</h3>
        <p className="work-cat">
          {t(p.category)} · {t(p.kind)}
        </p>
        <p className="work-desc">{t(p.intent)}</p>
        <span className="work-more">
          {t(ui.work.more)} <ArrowUpRight size={15} strokeWidth={2} />
        </span>
      </div>
    </Link>
  );
}

export function SelectedWork({ reduced, isMobile }: Props) {
  const { lang, t } = useLang();
  const ko = lang === 'ko';
  const [engagement, setEngagement] = useState('all');
  const [topic, setTopic] = useState('all');
  const engagementOptions = [
    ['all', ko ? '전체 유형' : 'All types'],
    ['client', 'Client Work'], ['own', 'Own R&D'], ['concept', 'Concept Study'],
  ];
  const topicOptions = [
    ['all', ko ? '전체 분야' : 'All topics'],
    ['education', 'Medical Education'], ['moa', 'MoA'], ['beauty', 'Medical Beauty'],
  ];
  const matchesType = (p: Project, type: string) => type === 'all' || (type === 'concept' && p.category.en === 'Concept Study') || (type === 'own' && p.category.en !== 'Concept Study');
  const matchesTopic = (p: Project, subject: string) => subject === 'all' || (subject === 'moa' && ['molecular-intelligence', 'signal-cascade'].includes(p.slug));
  const shown = projects.filter(p => matchesType(p, engagement) && matchesTopic(p, topic));
  const ref = useRef<HTMLElement>(null);
  useReveal(ref, !reduced);

  return (
    <section id="work" className="section work" ref={ref}>
      <div className="shell work-head">
        <p className="eyebrow" data-reveal>
          {t(ui.work.eyebrow)}
        </p>
        <h2 className="work-heading">{ko ? '작업의 성격부터 확인하세요.' : 'See what each project demonstrates.'}</h2>
        <p className="work-status-note">{ko ? '현재 공개된 8개 작업은 자체 R&D 6개와 콘셉트 스터디 2개입니다. 고객 의뢰·납품 실적이나 외부 의료 검수 완료 사례가 아닙니다.' : 'The eight public projects are six self-initiated R&D projects and two concept studies. They are not verified client deliveries or externally medically reviewed work.'}</p>
        <div className="work-filters" role="group" aria-label={ko ? '프로젝트 유형 필터' : 'Project type filters'}>
          {engagementOptions.map(([id, label]) => <button type="button" key={id} aria-pressed={engagement === id} onClick={() => setEngagement(id)}>{label} <span>{projects.filter(p => matchesType(p, id)).length}</span></button>)}
        </div>
        <div className="work-filters" role="group" aria-label={ko ? '프로젝트 분야 필터' : 'Project topic filters'}>
          {topicOptions.map(([id, label]) => <button type="button" key={id} aria-pressed={topic === id} onClick={() => setTopic(id)}>{label} <span>{projects.filter(p => matchesType(p, engagement) && matchesTopic(p, id)).length}</span></button>)}
        </div>
        <p className="work-result-count" role="status" aria-live="polite">{ko ? `${shown.length}개 작업` : `${shown.length} projects`}</p>
        {shown.length === 0 && <div className="work-empty"><p>{ko ? '선택한 조건의 공개 사례는 아직 없습니다. 서비스 제공 범위와 실제 납품 실적은 별개입니다.' : 'No public project matches this selection. Available services are distinct from demonstrated client delivery.'}</p><Link className="ul-link" to={`/${lang}/services/`}>{ko ? '서비스 범위 확인' : 'Explore service scope'}</Link><button type="button" onClick={() => { setEngagement('all'); setTopic('all'); }}>{ko ? '필터 초기화' : 'Reset filters'}</button></div>}
      </div>
      <div className="shell work-grid">
        {shown.map((p, i) => (
          <Card key={p.title} p={p} i={i} isMobile={isMobile} />
        ))}
      </div>
    </section>
  );
}
