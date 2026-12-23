import { useRef } from 'react';
import { brand } from '../data/brand';
import { useLang } from '../i18n/lang';
import { useReveal } from '../hooks/useReveal';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { BbbbMark } from './BbbbMark';

export function Footer() {
  const { lang, t } = useLang();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  useReveal(ref, !reduced);

  return (
    <footer className="footer" ref={ref}>
      <div className="shell footer-sign" data-reveal>
        <BbbbMark className="footer-mark" />
      </div>

      <div className="shell footer-inner">
        <div className="footer-brand">
          <p className="footer-name">{brand.full}</p>
          <p className="footer-loc">{t(brand.location)}</p>
          <p className="footer-about">{t(brand.description)}</p>
          <p className="footer-founder">{lang === 'ko' ? '스튜디오: bbbb MEDICAL VISUAL · 설립자: 박준혁' : 'Studio: bbbb MEDICAL VISUAL · Founder: Junhyuk Park'}</p>
        </div>

        <nav className="footer-social" aria-label="Social and resources">
          <a href={`/${lang}/services/`} className="ul-link">{lang === 'ko' ? '서비스' : 'Services'}</a>
          <a href={`/${lang}/sales/`} className="ul-link">{lang === 'ko' ? '협업 안내' : 'Working with us'}</a>
          <a href={`/${lang}/faq/`} className="ul-link">
            FAQ
          </a>
          {brand.social.map((s) => (
            <a key={s.label} href={s.href} className="ul-link" target="_blank" rel="noreferrer noopener">
              {s.label === 'Company LinkedIn' ? (lang === 'ko' ? '회사 LinkedIn' : 'Company LinkedIn') : s.label === 'Founder LinkedIn' ? (lang === 'ko' ? '설립자 LinkedIn' : 'Founder LinkedIn') : s.label}
            </a>
          ))}
        </nav>

        <p className="footer-copy">© 2026 {brand.full}. All rights reserved.</p>
      </div>
    </footer>
  );
}
