import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { trackEvent } from '../analytics';
import { ui } from '../i18n/ui';
import '../styles/moa-storyboard.css';

const scenes = [
  {
    title: 'Set the context',
    visual: 'Wide frame. Label the starting point.',
    lines: ['Open with a question in everyday language.', 'Introduce the question and define the scope.', 'State the decision this film should support.'],
  },
  {
    title: 'Show one change',
    visual: 'Keep the frame steady. Highlight one detail.',
    lines: ['Describe only what the viewer can see.', 'Pair one approved statement with its source.', 'Compare the two views and flag any assumptions.'],
  },
  {
    title: 'Close the sequence',
    visual: 'Hold the final frame with a short caption.',
    lines: ['Answer the opening question in one sentence.', 'Summarize the main point and its limits.', 'List the open question and who will review it.'],
  },
];

function measure(event: 'resource_start' | 'resource_complete') {
  try {
    trackEvent(event, { resource: 'moa-storyboard' });
  } catch { /* Storage restrictions must not prevent access to the kit. */ }
}

function PlanningField({ label, hint }: { label: string; hint: string }) {
  const [text, setText] = useState('');
  return (
    <label>
      {label}
      <textarea rows={2} placeholder={hint} value={text} onChange={e => setText(e.target.value)}
        autoComplete="off" spellCheck={false} data-lenis-prevent />
      <span className="moa-paper" aria-hidden="true">{text}</span>
    </label>
  );
}

function PlanningSheet() {
  return (
    <section id="kit-template" aria-labelledby="moa-sheet-title">
      <p className="eyebrow">bbbb Medical Visual / Planning sheet</p>
      <h2 id="moa-sheet-title">MoA storyboard template</h2>
      <p className="moa-note">Use placeholders only. Leave out personal, patient and confidential information. Edits stay on this page. Print or save a PDF before leaving.</p>
      <div className="moa-fields">
        <PlanningField label="Audience and channel" hint="Who will watch, and where?" />
        <PlanningField label="One takeaway" hint="What should the viewer remember?" />
        <PlanningField label="Version and review date" hint="Draft number / date" />
      </div>
      {scenes.map((scene, index) => (
        <section key={scene.title} className="moa-row">
          <h3>0{index + 1} / {scene.title}</h3>
          <div className="moa-fields">
            <PlanningField label="Shot and timing" hint={scene.visual} />
            <PlanningField label="Narration or caption" hint="One line for review" />
            <PlanningField label="Source" hint="Public reference ID and page" />
            <PlanningField label="Reviewer" hint="Role only, no names" />
            <PlanningField label="Review status" hint="Pending / revise / approved" />
            <PlanningField label="Revision notes" hint="What still needs checking?" />
          </div>
        </section>
      ))}
      <button type="button" className="btn btn-solid" onClick={() => window.print()}>Print / Save PDF</button>
    </section>
  );
}

export function MoaStoryboard() {
  const { hash } = useLocation();
  const [showSheet, setShowSheet] = useState(hash === '#kit-template');
  const [audience, setAudience] = useState(0);
  const [preview, setPreview] = useState(false);
  const started = useRef(false);
  const ready = useRef(false);
  const mount = useRef<HTMLDivElement>(null);

  // Keep the worksheet and its edits mounted even after another in-page link.
  useEffect(() => {
    if (hash === '#kit-template') setShowSheet(true);
  }, [hash]);

  function start() {
    if (started.current) return;
    started.current = true;
    measure('resource_start');
  }

  useEffect(() => {
    const target = mount.current;
    if (!preview || ready.current || !target) return;
    ready.current = true;
    measure('resource_complete');
    window.dispatchEvent(new CustomEvent('kit:ready', {
      detail: { target, kit: 'bbbb', variant: 'standard', lang: 'en' },
    }));
  }, [preview]);

  return (
    <section className="moa-kit" id="moa-storyboard" aria-labelledby="moa-heading">
      <div className="shell">
        <div className="moa-intro">
          <p className="eyebrow">Mechanism of action / Storyboard</p>
          <h2 id="moa-heading">Plan your MoA film in 3 scenes.</h2>
          <p className="moa-note">Choose an audience to preview the camera direction and writing prompts for each shot. No files or project details needed.</p>
          <div className="moa-controls">
            <label>Audience
              <select value={audience} onChange={e => { start(); setAudience(Number(e.target.value)); }}>
                <option value={0}>General public</option>
                <option value={1}>Specialist audience</option>
                <option value={2}>Internal review team</option>
              </select>
            </label>
            {!preview && <button type="button" className="btn btn-solid" onClick={() => { start(); setPreview(true); }}>Preview 3 scenes</button>}
          </div>
        </div>
        <div aria-live="polite">
          {preview && (
            <ol className="moa-frames">
              {scenes.map((scene, index) => (
                <li key={scene.title}>
                  <svg aria-hidden="true" viewBox="0 0 240 100">
                    <rect x="18" y="13" width="204" height="74" fill="none" stroke="var(--silver)" />
                    <circle cx={index === 2 ? 120 : 84} cy={index === 2 ? 41 : 50} r="18" fill={index === 0 ? 'var(--silver)' : 'var(--accent)'} />
                    {index === 2 ? <path d="M77 71h86" stroke="currentColor" strokeWidth="3" /> :
                      <rect x="136" y="32" width="36" height="36" fill="var(--silver)" />}
                  </svg>
                  <h3>0{index + 1} / {scene.title}</h3>
                  <p>{scene.visual}</p>
                  <p>{scene.lines[audience]}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
        <div ref={mount} />
        {showSheet && <PlanningSheet />}
        {(preview || showSheet) && <Link className="moa-project" to="/en/?service=moa-film#contact">{ui.detail.startProject.en}</Link>}
      </div>
    </section>
  );
}
