// A browser port of Richard and Vincent's two-player Propeller 2 game.
// Rules, positions, speeds and timings follow the original Spin2 source line for line where possible:
//   768 x 640 screen (y counts up from the bottom), 75 ms frames, joystick steps of 4/8/16 px,
//   x 0-740, y 128-650, 58 x 86 hit boxes, seven Wei soldiers on the seven lamps,
//   one soldier at a time: hidden 0.5-2 s, up 2-3.5 s, sprite flips every 175 ms,
//   a whack = touching + right trigger held, relay CLICK on every whack,
//   7 misses = lose, 49 whacks by either player = win (as coded), whacking Zhuge Liang = easter egg.
// Sprites are the game's own, decoded from its sprite file.

type Box = { x: number; y: number; w: number; h: number };

const W = 768, H = 640, FRAME = 75;
const LAMPS: [number, number][] = [[510, 620], [500, 520], [430, 420], [360, 340], [260, 410], [170, 300], [260, 220]];
const SPRITES = [0, 1, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25];

export type ArcadeOpts = { spriteBase: string; demo?: boolean; onFrame?: () => void };

export function createArcade(canvas: HTMLCanvasElement, opts: ArcadeOpts) {
  const ctx = canvas.getContext('2d')!;
  canvas.width = W; canvas.height = H;
  ctx.imageSmoothingEnabled = false;

  const img: Record<number, HTMLImageElement> = {};
  const ready = Promise.all(SPRITES.map((n) => new Promise<void>((res) => {
    const i = new Image(); i.onload = () => res(); i.onerror = () => res(); i.src = `${opts.spriteBase}${n}.png`; img[n] = i;
  })));

  // Spin2 sprite command: upper-left corner at (x, y) in y-up screen units, 2x scale, rot 1 = mirrored.
  const sprite = (n: number, x: number, y: number, rot = 0, filter = '') => {
    const im = img[n]; if (!im || !im.complete) return;
    const sx = x, sy = H - y;
    ctx.save();
    if (filter) ctx.filter = filter;
    if (rot === 1) { ctx.translate(sx + 64, sy); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, 64, 64); }
    else ctx.drawImage(im, sx, sy, 64, 64);
    ctx.restore();
  };
  const text = (s: string, x: number, y: number, color: string, size: number, align: CanvasTextAlign = 'center') => {
    ctx.fillStyle = color; ctx.font = `700 ${size}px "Roboto Mono", ui-monospace, monospace`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, H - y);
  };
  // CheckCollision from the original (boxes hang down from their top-left corner).
  const hit = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y > b.y - b.h && a.y - a.h < b.y;

  // ---- input: keyboard for two players, or up to two gamepads (left stick + right trigger) ----
  const keys = new Set<string>(), tapped = new Set<string>();
  const has = (k: string) => keys.has(k) || tapped.has(k);
  const onKey = (e: KeyboardEvent) => {
    if (!running) return;
    const k = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter'].includes(k)) e.preventDefault();
    if (e.type === 'keydown') { keys.add(k); tapped.add(k); } else keys.delete(k);
  };
  type Pad = { jx: number; jy: number; whack: boolean; start: boolean; select: boolean };
  // Demo (attract) mode: two simple bots walk to whichever soldier is up and whack it.
  const bot = (p: Player): Pad => {
    const w = wei.find((v) => v.alive);
    const tx = w ? w.x : (p === sword ? 120 : 600), ty = w ? w.y : 200;
    const dx = tx - p.x, dy = ty - p.y;
    return { jx: dx > 12 ? 75 : dx < -12 ? 25 : 50, jy: dy > 12 ? 75 : dy < -12 ? 25 : 50, whack: !!w && hit(p, w), start: false, select: false };
  };
  const read = (n: 0 | 1): Pad => {
    if (opts.demo) return bot(n === 0 ? sword : spear);
    const kb = n === 0
      ? { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', z: 'KeyQ' }
      : { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', d: 'ArrowDown', z: 'Space' };
    // Keys act like a joystick pushed all the way (0 or 100 on the original 0-100 scale).
    let jx = 50 + (has(kb.r) ? 50 : 0) - (has(kb.l) ? 50 : 0);
    let jy = 50 + (has(kb.u) ? 50 : 0) - (has(kb.d) ? 50 : 0);
    let whack = has(kb.z) || (n === 1 && has('Numpad0'));
    let start = has('Enter');
    let select = has('KeyP');
    const gp = navigator.getGamepads?.()[n];
    if (gp) {
      const ax = gp.axes[0] ?? 0, ay = gp.axes[1] ?? 0;
      if (Math.abs(ax) > 0.05) jx = Math.round((ax + 1) * 50);
      if (Math.abs(ay) > 0.05) jy = Math.round((1 - ay) * 50);
      whack ||= !!gp.buttons[7]?.pressed;
      start ||= !!gp.buttons[9]?.pressed;
      select ||= !!gp.buttons[8]?.pressed;
    }
    return { jx, jy, whack, start, select };
  };
  // The original's joystick table: deadband 41-60, then 4 / 8 / 16 px per frame.
  const step = (v: number) => v <= 20 ? -16 : v <= 30 ? -8 : v <= 40 ? -4 : v <= 60 ? 0 : v <= 70 ? 4 : v <= 80 ? 8 : 16;
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

  // ---- relay CLICK (WebAudio stand-in for the real relay on P2) ----
  let ac: AudioContext | null = null;
  const relay = () => {
    if (!ac) return;
    const len = 0.04, buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.004));
    const src = ac.createBufferSource(); src.buffer = buf;
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800;
    src.connect(hp).connect(ac.destination); src.start();
  };

  // ---- game state ----
  type Player = Box & { normal: [number, number]; attack: [number, number]; rot: number; atk: number; prevX: number };
  const mk = (x: number, normal: [number, number], attack: [number, number]): Player => ({ x, y: 128, w: 58, h: 86, normal, attack, rot: 0, atk: 0, prevX: x });
  let sword: Player, spear: Player;
  const zhuge: Box = { x: 384, y: 140, w: 58, h: 86 };
  const wei = LAMPS.map(([x, y]) => ({ x, y, w: 58, h: 86, alive: false, rot: 0 }));
  let whacks = 0, whacks2 = 0, misses = 0, easterEgg = false;
  // WeiMotion, run as a little state machine on the game clock instead of its own cog.
  let wm = { phase: 'hide' as 'hide' | 'up', t: 0, hole: 0, wait: 0, flip: 0 };
  const rnd = (lo: number, span: number) => lo + Math.floor(Math.random() * span);

  let mode: 'intro' | 'fun' | 'play' | 'pause' | 'freeze' | 'over' = opts.demo ? 'play' : 'intro';
  let modeT = 0, overWin = false, prevSelect = false, prevStart = false, running = false, timer = 0, last = 0, acc = 0, easterFlash = false;

  const reset = () => {
    sword = mk(100, [16, 17], [18, 19]); spear = mk(164, [20, 21], [22, 23]);
    whacks = 0; whacks2 = 0; misses = 0;
    wei.forEach((w) => { w.alive = false; w.rot = 0; });
    wm = { phase: 'hide', t: rnd(500, 1500), hole: 0, wait: 0, flip: 0 };
  };
  reset();

  const weiMotion = (dt: number) => {
    wm.t -= dt;
    if (wm.phase === 'hide') {
      if (wm.t <= 0) { wm.hole = rnd(0, 7); wei[wm.hole].alive = true; wm.wait = rnd(2000, 1500); wm.flip = 175; wm.phase = 'up'; }
      return;
    }
    const w = wei[wm.hole];
    wm.flip -= dt;
    if (wm.flip <= 0) {
      wm.flip += 175;
      if (!w.alive) { wm.phase = 'hide'; wm.t = rnd(500, 1500); return; }
      w.rot = w.rot ? 0 : 1; wm.wait -= 175;
      if (wm.wait <= 0) { if (w.alive) misses++; w.alive = false; wm.phase = 'hide'; wm.t = rnd(500, 1500); }
    }
  };

  const movePlayer = (p: Player, pad: Pad) => {
    p.prevX = p.x;
    p.x = clamp(p.x + step(pad.jx), 0, 740);
    p.y = clamp(p.y + step(pad.jy), 128, 650);
    if (p.x > p.prevX) p.rot = 0; else if (p.x < p.prevX) p.rot = 1;
  };
  const drawPlayer = (p: Player) => {
    const [top, legs] = p.atk > 0 ? p.attack : p.normal;
    sprite(top, p.x, p.y, p.rot);
    sprite(legs, p.x, p.y - 32, p.rot);
    if (p.atk > 0) p.atk--;
  };
  const drawLamps = () => LAMPS.forEach(([x, y]) => sprite(14, x, y));
  const hud = () => {
    text(`Player 1: ${whacks}`, 10, 625, '#fff', 20, 'left');
    text(`Player 2: ${whacks2}`, 10, 595, '#fff', 20, 'left');
    text(`Misses: ${misses}`, 10, 565, '#ff2a2a', 20, 'left');
  };

  const frame = (dt: number) => {
    const a = read(0), b = read(1);
    const startEdge = (a.start || b.start) && !prevStart; prevStart = a.start || b.start;
    const selEdge = (a.select || b.select) && !prevSelect; prevSelect = a.select || b.select;

    if (mode === 'intro') { drawIntro(); if (startEdge) { mode = 'fun'; modeT = 750; } return; }
    if (mode === 'fun') { drawIntro(true); modeT -= dt; if (modeT <= 0) mode = 'play'; return; }
    if (mode === 'pause') { if (selEdge) mode = 'play'; return; }
    if (mode === 'freeze') { modeT -= dt; if (modeT <= 0) { mode = 'over'; drawOver(); } return; }
    if (mode === 'over') { if (startEdge) { reset(); mode = 'play'; } return; }

    // ---- main loop, in the original's order ----
    weiMotion(dt);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    drawLamps();
    movePlayer(sword, a); movePlayer(spear, b);
    drawPlayer(sword); drawPlayer(spear);
    sprite(0, zhuge.x, zhuge.y); sprite(1, zhuge.x, zhuge.y - 32);

    let collision = false;
    wei.forEach((w) => {
      if (!w.alive) return;
      // Easter egg: the soldiers change costume. PLACEHOLDER palette swap (the original's swap is kept off the site).
      const f = easterEgg ? 'hue-rotate(160deg) saturate(1.4)' : '';
      sprite(24, w.x, w.y, w.rot, f); sprite(25, w.x, w.y, w.rot, f);
      if (hit(sword, w) && a.whack) { collision = true; sword.atk = 4; w.alive = false; whacks++; }
      if (hit(spear, w) && b.whack) { collision = true; spear.atk = 4; w.alive = false; whacks2++; }
    });
    if (collision && !opts.demo) relay();

    easterFlash = (hit(sword, zhuge) && a.whack) || (hit(spear, zhuge) && b.whack);
    if (easterFlash) { text('EasterEgg!!!', 400, 330, '#ff2a2a', 50); easterEgg = true; }
    hud();

    if (selEdge) { mode = 'pause'; text('<PAUSED>', 400, 330, '#ff2a2a', 50); return; }
    if (opts.demo && (misses >= 7 || whacks >= 49 || whacks2 >= 49)) { reset(); return; }
    if (misses >= 7) { mode = 'freeze'; modeT = 3000; overWin = false; }
    else if (whacks >= 49 || whacks2 >= 49) { mode = 'freeze'; modeT = 3000; overWin = true; }
  };

  const drawIntro = (fun = false) => {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    drawLamps();
    ctx.fillStyle = '#fff'; ctx.fillRect(40, 70, W - 80, H - 140);
    ctx.fillStyle = '#000'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    const mono = (s: number) => `${s}px "Roboto Mono", ui-monospace, monospace`;
    if (fun) { ctx.font = `700 ${mono(26)}`; ctx.textAlign = 'center'; ctx.fillText('HAVE FUN!!!', W / 2, H / 2 - 13); return; }
    // The original's instruction screen, word for word.
    const lines = [
      ["'WHACK-a-MOLE' Instructions:", true], ['', false],
      ["Use the Wii Controller's left joystick to move your", false], ['character around.', false],
      ['When you see a mole, walk over and whack him with', false], ['the right trigger!', false], ['', false],
      ['Hint: Interact with the person at bottom center of', false], ['the screen! ;-)', false], ['', false],
      ['---> Press the Start Button to play...', true],
    ] as const;
    lines.forEach(([s, bold], i) => { ctx.font = `${bold ? '700 ' : ''}${mono(17)}`; ctx.fillText(s, 70, 100 + i * 27); });
    // On the web: what stands in for the two Wii controllers.
    ctx.fillStyle = '#555'; ctx.font = mono(14);
    ['ON A KEYBOARD   P1: W A S D + Q     P2: ARROWS + SPACE', 'START: ENTER    PAUSE: P    GAMEPADS WORK TOO'].forEach((s, i) => ctx.fillText(s, 70, H - 125 + i * 22));
  };
  const drawOver = () => {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const c = overWin ? '#22dd44' : '#ff2a2a';
    text('<GAME OVER>', 400, 330, c, 50);
    text(overWin ? 'You defended Zhuge Liang!' : 'You let 7 enemies get by!', 400, 270, c, 18);
    text(overWin ? 'Press "START" to play again!' : 'Press "START" to try over!', 400, 240, c, 18);
  };

  const loop = (t: number) => {
    if (!running) return;
    acc += Math.min(250, t - last); last = t;
    while (acc >= FRAME) { acc -= FRAME; frame(FRAME); tapped.clear(); opts.onFrame?.(); }
    timer = requestAnimationFrame(loop);
  };

  return {
    ready,
    start() {
      if (running) return;
      if (!opts.demo) try { ac ??= new AudioContext(); ac.resume(); } catch {}
      running = true; keys.clear(); tapped.clear(); last = performance.now(); acc = 0;
      if (mode === 'pause') mode = 'play';
      if (!opts.demo) { addEventListener('keydown', onKey); addEventListener('keyup', onKey); }
      ready.then(() => { if (mode === 'intro') drawIntro(); timer = requestAnimationFrame(loop); });
    },
    stop() {
      running = false; cancelAnimationFrame(timer); keys.clear();
      removeEventListener('keydown', onKey); removeEventListener('keyup', onKey);
      if (mode === 'play') { mode = 'pause'; text('<PAUSED>', 400, 330, '#ff2a2a', 50); }
    },
  };
}
