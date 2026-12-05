// The design chapter as a deck of stacking cards. As each card settles, the
// pinned model beside the deck turns to that subsystem.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMotionValueEvent } from 'motion/react';
import StackingCards, { StackingCardItem, useStackingCardsContext } from '@/components/ui/stacking-cards';

type Block = { t: 'p'; text: string } | { t: 'fig'; src: string; caption: string };
export type Card = { id: string; title: string; orbit: string; blocks: Block[] };

function turnModel(card: Card) {
  const mv = document.querySelector<HTMLElement & { cameraOrbit: string }>('.pin-box model-viewer');
  if (mv) mv.cameraOrbit = card.orbit;
  const label = document.querySelector('[data-pin-label]');
  if (label) label.textContent = card.title;
}

/** Watches deck progress and turns the model when the top card changes. */
function ModelSync({ cards, active, setActive }: { cards: Card[]; active: number; setActive: (i: number) => void }) {
  const { progress } = useStackingCardsContext();
  // A card counts as on top once its sticky slot has docked under the header.
  useMotionValueEvent(progress, 'change', () => {
    const slots = document.querySelectorAll<HTMLElement>('[data-card-slot]');
    let i = 0;
    slots.forEach((el, k) => { if (el.getBoundingClientRect().top <= parseFloat(getComputedStyle(el).top) + 2) i = k; });
    if (i !== active) setActive(i);
  });
  useEffect(() => turnModel(cards[active]), [active, cards]);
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

function CardBody({ card, index, total, num, fit = false, buried = false }: { card: Card; index: number; total: number; num: string; fit?: boolean; buried?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useFitText(ref, fit);
  return (
    <article id={card.id} className={`dcard${fit ? ' dcard-deck' : ''}${buried ? ' is-buried' : ''}`} ref={ref} aria-hidden={buried || undefined}>
      <header className="dcard-head">
        <span>{num}.{index + 1}</span>
        <span>{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
      </header>
      <h3 className="dcard-title">{card.title}</h3>
      {card.blocks.map((b, i) => b.t === 'p'
        ? <p key={i} className="dcard-p">{b.text}</p>
        : <Figure key={i} src={b.src} caption={b.caption} />)}
    </article>
  );
}

export default function DesignCards({ cards, num }: { cards: Card[]; num: string }) {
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
        {cards.map((c, i) => <CardBody key={c.id} card={c} index={i} total={cards.length} num={num} />)}
      </div>
    );
  }

  return (
    <StackingCards totalCards={cards.length} scaleMultiplier={0.04}>
      <ModelSync cards={cards} active={active} setActive={setActive} />
      {cards.map((c, i) => (
        <StackingCardItem key={c.id} index={i} topPosition={`${i * 14}px`} className="top-24 h-[calc(100svh-7rem)]" data-card-slot="">
          {/* Each card hugs its text and sits centred in the viewport. */}
          <div className="flex h-full flex-col justify-center pb-[4.5rem]">
            <CardBody card={c} index={i} total={cards.length} num={num} fit buried={i < active} />
          </div>
        </StackingCardItem>
      ))}
    </StackingCards>
  );
}
