// The design chapter as a deck of stacking cards (21st.dev "Stacking Cards" by
// Khoa Phan). As each card settles, the pinned model beside it turns to that subsystem.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMotionValueEvent } from 'motion/react';
import StackingCards, { StackingCardItem, useStackingCardsContext } from '@/components/ui/stacking-cards';

type Block = { t: 'p'; text: string } | { t: 'fig'; src: string; caption: string };
export type Card = { id: string; title: string; orbit: string; model?: string; need?: string; blocks: Block[] };

const orbitParts = (o: string) => o.trim().split(/\s+/);
const shiftTheta = (o: string, d: number) => { const [t, ...rest] = orbitParts(o); return [`${parseFloat(t) + d}deg`, ...rest].join(' '); };

/** Spins the model in from one side: jump to an offset angle, then let it ease to the card's view. */
export function spinIn(mv: HTMLElement & { cameraOrbit: string; jumpCameraToGoal?: () => void }, orbit: string, from = -140) {
  mv.dataset.orbit = orbit;
  mv.cameraOrbit = shiftTheta(orbit, from);
  mv.jumpCameraToGoal?.();
  requestAnimationFrame(() => requestAnimationFrame(() => { mv.style.opacity = '1'; mv.cameraOrbit = orbit; }));
}

function turnModel(card: Card, spin = false) {
  const mv = document.querySelector<HTMLElement & { cameraOrbit: string; src: string; jumpCameraToGoal?: () => void }>('.pin-box model-viewer');
  if (!mv) return;
  // A card can bring its own model: fade out, swap, fade back in once loaded.
  const url = card.model && ((window as any).__MODELS?.[card.model] ?? card.model);
  const cur = mv.src || '';
  const swap = !!url && cur !== url && !cur.endsWith(url);
  if (spin) {
    // Faucet page: every card change spins the old view out and the new one in.
    mv.setAttribute('interpolation-decay', '160');
    mv.cameraOrbit = shiftTheta(mv.dataset.orbit || card.orbit, 140);
    mv.style.opacity = '0';
    setTimeout(() => {
      if (swap) {
        mv.addEventListener('load', () => spinIn(mv, card.orbit), { once: true });
        mv.src = url!;
      } else spinIn(mv, card.orbit);
    }, 380);
    return;
  }
  if (swap) {
    mv.style.opacity = '0';
    setTimeout(() => {
      mv.addEventListener('load', () => { mv.style.opacity = '1'; }, { once: true });
      mv.src = url!;
      mv.cameraOrbit = card.orbit;
    }, 250);
  } else mv.cameraOrbit = card.orbit;
}

/** Watches deck progress and turns the model when the top card changes. */
function ModelSync({ cards, active, setActive, spin }: { cards: Card[]; active: number; setActive: (i: number) => void; spin: boolean }) {
  const { progress } = useStackingCardsContext();
  // A card counts as on top once its sticky slot has docked under the header.
  useMotionValueEvent(progress, 'change', () => {
    const slots = document.querySelectorAll<HTMLElement>('[data-card-slot]');
    let i = 0;
    slots.forEach((el, k) => { if (el.getBoundingClientRect().top <= parseFloat(getComputedStyle(el).top) + 2) i = k; });
    if (i !== active) setActive(i);
  });
  useEffect(() => turnModel(cards[active], spin), [active, cards, spin]);
  return null;
}

function Figure({ src, caption }: { src: string; caption: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <>
      <button type="button" className="fig-btn" onClick={() => setOpen(true)}>
        <span>{caption}</span><span aria-hidden="true">+</span>
      </button>
      {open && createPortal(
        <div className="fig-lightbox" role="dialog" aria-label={caption} onClick={() => setOpen(false)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={src} alt={caption} />
            <figcaption>
              <span>{caption}</span>
              <button type="button" onClick={() => setOpen(false)}>Close ✕</button>
            </figcaption>
          </figure>
        </div>,
        document.body,
      )}
    </>
  );
}

/** Steps the card's text size down until everything fits inside the card. */
function useFitText(ref: React.RefObject<HTMLElement | null>, active: boolean) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !active) return;
    const fit = () => {
      let fs = 1.05;
      el.style.setProperty('--card-fs', `${fs}rem`);
      while (el.scrollHeight > el.clientHeight + 1 && fs > 0.8) {
        fs -= 0.025;
        el.style.setProperty('--card-fs', `${fs}rem`);
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [ref, active]);
}

function CardBody({ card, fit = false, buried = false }: { card: Card; fit?: boolean; buried?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useFitText(ref, fit);
  return (
    <article id={card.id} className={`dcard${fit ? ' dcard-deck' : ''}${buried ? ' is-buried' : ''}`} ref={ref} aria-hidden={buried || undefined}>
      <h3 className="dcard-title">{card.title}</h3>
      {card.blocks.map((b, i) => b.t === 'p'
        ? <p key={i} className="dcard-p">{b.text}</p>
        : <Figure key={i} src={b.src} caption={b.caption} />)}
    </article>
  );
}

/** A card's own model, which rides and fades with its card. */
function CardModel({ card, buried }: { card: Card; buried: boolean }) {
  const ref = useRef<HTMLElement & { src: string }>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && card.model) el.src = (window as any).__MODELS?.[card.model] ?? card.model;
  }, [card.model]);
  if (!card.model) return (
    <div className={`dcard-model dcard-need${buried ? ' is-buried' : ''}`} aria-hidden="true"><span>{card.need ?? 'MODEL NEEDED'}</span></div>
  );
  return (
    <div className={`dcard-model${buried ? ' is-buried' : ''}`} aria-hidden="true">
      {/* @ts-expect-error custom element */}
      <model-viewer ref={ref} alt="" camera-orbit={card.orbit} bounds="tight" environment-image="neutral" tone-mapping="commerce" exposure="0.8" shadow-intensity="0" interaction-prompt="none" camera-controls="" disable-zoom="" disable-pan="" touch-action="pan-y" style={{ width: '100%', height: '100%' }} />
    </div>
  );
}

export default function DesignCards({ cards, withModels = false, spin = false }: { cards: Card[]; withModels?: boolean; spin?: boolean }) {
  // Phones get a plain list: a sticky deck of long cards does not fit a small screen.
  const [deck, setDeck] = useState(true);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const mq = matchMedia('(min-width: 900px)');
    const set = () => setDeck(mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, []);

  if (!deck) {
    return (
      <div className="flex flex-col gap-6">
        {cards.map((c, i) => <CardBody key={c.id} card={c} />)}
      </div>
    );
  }

  return (
    <StackingCards totalCards={cards.length} scaleMultiplier={0.04}>
      <ModelSync cards={cards} active={active} setActive={setActive} spin={spin} />
      {/* withModels: each slot holds its card and its model side by side, so both stack and fade together. */}
      {cards.map((c, i) => (
        <StackingCardItem key={c.id} index={i} topPosition={`${i * 14}px`} className="top-24 h-[calc(100svh-7rem)]" data-card-slot="">
          {/* Each card hugs its text and sits centred in the viewport. */}
          {withModels ? (
            <div className="dcard-row grid h-full grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-center gap-12 pb-[4.5rem]">
              <div className="flex max-h-full flex-col justify-center"><CardBody card={c} fit buried={i < active} /></div>
              <CardModel card={c} buried={i < active} />
            </div>
          ) : (
            <div className="flex h-full flex-col justify-center pb-[4.5rem]">
              <CardBody card={c} fit buried={i < active} />
            </div>
          )}
        </StackingCardItem>
      ))}
    </StackingCards>
  );
}
