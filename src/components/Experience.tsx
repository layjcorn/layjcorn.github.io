// Experience timeline. The dashed construction line inks in as you scroll,
// one segment per role. Content is always readable; only the line and the
// markers animate.
// Adapted from "Timeline" (Experience Timeline) by Shadcn Studio on 21st.dev
// (https://21st.dev/@clevision/components/shadcn-studio-timeline-component-07).
import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform, useReducedMotion, type MotionValue } from 'motion/react';
import type { Role } from '../data/experience';

type Seg = { start: number; end: number };

function Segment({ seg, revealed }: { seg: Seg; revealed: MotionValue<number> }) {
  const h = useTransform(revealed, (v) => Math.min(Math.max(v - seg.start, 0), seg.end - seg.start));
  return (
    <div aria-hidden="true" className="tl-seg" style={{ top: seg.start, height: seg.end - seg.start }}>
      <motion.div className="tl-ink" style={{ height: h }} />
    </div>
  );
}

function Marker({ first, rowRef }: { first: boolean; rowRef: React.RefObject<HTMLLIElement | null> }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: rowRef, offset: ['start 75%', 'start 50%'] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 20, mass: 0.5 });
  const scale = useTransform(p, [0, 1], [0.6, 1]);
  return (
    <motion.span
      aria-hidden="true"
      className={`tl-dot ${first ? 'tl-dot-now' : ''}`}
      style={reduce ? undefined : { scale }}
    />
  );
}

function Row({ r, first, setRef }: { r: Role; first: boolean; setRef: (n: HTMLLIElement | null) => void }) {
  const ref = useRef<HTMLLIElement>(null);
  return (
    <li
      ref={(n) => { ref.current = n; setRef(n); }}
      className="relative grid gap-x-10 gap-y-1 pb-12 last:pb-0 md:grid-cols-[11rem_minmax(0,1fr)]"
    >
      <p className="pl-9 font-mono text-[0.82rem] text-steel md:pl-0 md:pt-1 md:text-right whitespace-nowrap">{r.dates}</p>
      <div className="relative pl-9">
        <Marker first={first} rowRef={ref} />
        <h4 className="text-[1.15rem] font-semibold leading-snug">
          {r.title}
          {r.isNew && <span className="tl-rev" title="New since the last revision">New</span>}
        </h4>
        <p className="mt-0.5 text-steel">{r.org}{r.place ? `, ${r.place}` : ''}</p>
        <ul className="mt-3 max-w-[64ch] space-y-1.5">
          {r.points.map((pt) => <li key={pt}>{pt}</li>)}
        </ul>
        {r.link && <a className="link mt-3 inline-block font-medium" href={r.link.href} {...(r.link.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>{r.link.label}</a>}
      </div>
    </li>
  );
}

export default function Experience({ roles }: { roles: Role[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const [segs, setSegs] = useState<Seg[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () => {
      // offsetTop, not getBoundingClientRect: the homepage scales <main> while
      // the hero dissolves, and a scaled measurement put the line off the dots.
      const tops = rows.current.filter(Boolean).map((n) => n!.offsetTop);
      const next: Seg[] = [];
      for (let i = 0; i < tops.length - 1; i++) next.push({ start: tops[i] + 22, end: tops[i + 1] + 2 });
      setSegs(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    rows.current.forEach((n) => n && ro.observe(n));
    document.fonts?.ready.then(measure);
    addEventListener('load', measure);
    return () => { ro.disconnect(); removeEventListener('load', measure); };
  }, [roles.length]);

  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start 75%', 'end 55%'] });
  const total = segs.at(-1)?.end ?? 0;
  const revealed = useTransform(scrollYProgress, [0, 1], [0, reduce ? total * 10 : total]);

  return (
    <div ref={wrap} className="tl-wrap relative">
      <ol ref={list} className="relative">
        {roles.map((r, i) => (
          <Row key={r.title + r.dates} r={r} first={i === 0} setRef={(n) => (rows.current[i] = n)} />
        ))}
        {segs.map((s, i) => <Segment key={i} seg={s} revealed={revealed} />)}
      </ol>
    </div>
  );
}
