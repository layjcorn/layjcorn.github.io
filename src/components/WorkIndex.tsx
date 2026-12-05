// Project index. Desktop: a preview of each project's CAD render follows the
// cursor with a spring and a slight skew from pointer speed.
// Adapted from "Hover Image List" by educalvolpz / SmoothUI on 21st.dev
// (https://21st.dev/@educalvolpz/components/hover-image-list), restyled for
// this site and extended with full project rows. Phones show inline previews.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import type { Project } from '../data/projects';

const SIZE = { w: 340, h: 260 };
const SPRING = { damping: 26, stiffness: 260 };
const SKEW_SPRING = { damping: 18, stiffness: 220 };
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

export default function WorkIndex({ projects }: { projects: Project[] }) {
  const reduce = useReducedMotion();
  const [hoverDevice, setHoverDevice] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const last = useRef<{ t: number; x: number } | null>(null);
  const raf = useRef<number | null>(null);
  const pending = useRef<{ x: number; y: number } | null>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const skew = useMotionValue(0);
  const sx = useSpring(x, SPRING);
  const sy = useSpring(y, SPRING);
  const sSkew = useSpring(skew, SKEW_SPRING);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
    setHoverDevice(mq.matches);
    const on = (e: MediaQueryListEvent) => setHoverDevice(e.matches);
    mq.addEventListener('change', on);
    return () => { mq.removeEventListener('change', on); if (raf.current) cancelAnimationFrame(raf.current); };
  }, []);

  const onMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (!hoverDevice) return;
    pending.current = { x: e.clientX, y: e.clientY };
    if (raf.current) return;
    raf.current = requestAnimationFrame((now) => {
      raf.current = null;
      const p = pending.current, el = box.current;
      if (!p || !el) return;
      const r = el.getBoundingClientRect();
      const lx = p.x - r.left, ly = p.y - r.top;
      if (!reduce && last.current) {
        const dt = Math.min(now - last.current.t, 50);
        if (dt > 0) skew.set(clamp(((lx - last.current.x) / dt) * 0.12, -8, 8));
      }
      last.current = { t: now, x: lx };
      // Sit the preview to the right of the cursor so it never covers the title.
      x.set(Math.min(lx + 32, r.width - SIZE.w));
      y.set(ly - SIZE.h / 2);
    });
  }, [hoverDevice, reduce, skew, x, y]);

  const item = active === null ? null : projects[active];

  return (
    <div ref={box} className="relative" onPointerMove={onMove} onPointerLeave={() => { setActive(null); last.current = null; }}>
      <ol className="border-t-2 border-ink">
        {projects.map((p, i) => (
          <li key={p.slug} className="border-b border-rule">
            <a
              href={`/projects/${p.slug}/`}
              onMouseEnter={() => hoverDevice && setActive(i)}
              className="group grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-4 py-8 sm:grid-cols-[3rem_minmax(0,1fr)] lg:grid-cols-[3rem_minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-x-10"
            >
              <span aria-hidden="true" className={`mt-1 flex h-8 w-8 items-center justify-center rounded-full border font-mono text-[0.8rem] transition-colors ${active === i ? 'border-accent bg-accent text-white' : 'border-ink'}`}>
                {i + 1}
              </span>
              <div className="min-w-0">
                <img src={p.thumb} alt="" loading="lazy" className="mb-5 aspect-[4/3] w-full bg-sheet object-contain p-4 lg:hidden" />
                <h3 className="display text-[clamp(1.9rem,3.4vw,2.8rem)] transition-colors group-hover:text-accent-text">{p.title}</h3>
                <p className="mt-2 font-mono text-[0.8rem] text-steel">{p.context}, {p.dates}</p>
              </div>
              <div className="col-start-2 min-w-0 lg:col-start-3">
                <p className="mt-3 text-[1rem] lg:mt-1">{p.summary}</p>
                <p className="mt-3 text-[0.92rem] text-steel">{p.disciplines.join(', ')}</p>
                <span className="mt-4 inline-block text-[0.95rem] font-medium underline decoration-accent decoration-2 underline-offset-4">Open project sheet</span>
              </div>
            </a>
          </li>
        ))}
      </ol>

      {hoverDevice && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute left-0 top-0 border border-ink bg-sheet"
            style={{ width: SIZE.w, height: SIZE.h, x: sx, y: sy, skewX: reduce ? 0 : sSkew }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: item ? 1 : 0, scale: item ? 1 : 0.94 }}
            transition={reduce ? { duration: 0 } : { type: 'spring', bounce: 0.1, duration: 0.25 }}
          >
            <span className="absolute left-2 top-1 z-10 font-mono text-[0.7rem] text-steel">{item ? `View ${active! + 1}` : ''}</span>
            <AnimatePresence initial={false}>
              {item && (
                <motion.img
                  key={item.slug}
                  src={item.thumb}
                  alt=""
                  className="absolute inset-0 h-full w-full object-contain p-5"
                  initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
                  transition={reduce ? { duration: 0 } : { type: 'spring', bounce: 0.1, duration: 0.25 }}
                />
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </div>
  );
}
