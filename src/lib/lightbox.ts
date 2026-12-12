/**
 * Click-to-enlarge figures that also work from the keyboard:
 * Tab to a figure, Enter or Space opens it, Esc (or Enter/Space/click) closes
 * it and puts focus back on the figure.
 */
export function bindLightbox(figures: string, boxId: string, imgId: string) {
  const lb = document.getElementById(boxId)!, li = document.getElementById(imgId) as HTMLImageElement;
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Enlarged figure. Press Escape to close.');
  lb.tabIndex = -1;
  let from: HTMLElement | null = null;
  const open = (im: HTMLImageElement) => { from = im; li.src = im.src; li.alt = im.alt; lb.classList.add('open'); lb.focus(); };
  const close = () => { if (!lb.classList.contains('open')) return; lb.classList.remove('open'); from?.focus(); from = null; };
  document.querySelectorAll<HTMLImageElement>(figures).forEach((im) => {
    im.tabIndex = 0;
    im.setAttribute('role', 'button');
    im.setAttribute('aria-label', `Enlarge: ${im.alt}`);
    im.addEventListener('click', () => open(im));
    im.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); open(im); } });
  });
  lb.addEventListener('click', close);
  addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') e.preventDefault(); // keep focus inside the open figure
  });
}
