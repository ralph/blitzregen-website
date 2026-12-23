// The home page's animations. Every element is in its end state in the HTML; this script only moves it there.
// GSAP loads only when the visitor allows motion. Everything runs inside gsap.matchMedia(), so turning on
// "reduce motion" or pressing "Animationen anhalten" reverts it all to the drawn picture. Loops play only while
// they are on screen.
import type { gsap as Gsap } from 'gsap';
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger';

let gsap: typeof Gsap;
let ScrollTrigger: typeof ScrollTriggerType;

// Pivots in the SVGs' own coordinates (src/components/HeroMap.astro, Features.astro).
const CANOPY = '71 74'; // where the handle meets the canopy
const HANDLE = '71 108'; // the handle's foot
const PIN = '71 122';
const DISH = '140 64';
const MOON = '186 60';

/** Plays loops only while `trigger` is on screen. */
const whileVisible = (trigger: string | Element, ...loops: gsap.core.Animation[]) =>
  ScrollTrigger.create({
    trigger,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => loops.forEach((loop) => (self.isActive ? loop.play() : loop.pause())),
  });

/** Starts once, when `trigger` is a fifth into the screen. */
const onEnter = (trigger: string) => ({ trigger, start: 'top 80%', once: true });

const clockTime = document.querySelector('#clock-time')!;
const clockNote = document.querySelector('#clock-note')!;
let clockShown = -1;

/** The hero chip's clock: `minutes` after 22:41; at 24 the rain arrives. Writes only when the minute changes. */
function showClock(minutes: number) {
  const m = Math.round(minutes);
  if (m === clockShown) return;
  clockShown = m;
  const t = 22 * 60 + 41 + m;
  const pad = (n: number) => String(n).padStart(2, '0');
  clockTime.textContent = `${pad(Math.floor(t / 60) % 24)}:${pad(t % 60)}`;
  clockNote.textContent = m >= 24 ? 'Regen setzt ein' : `in ${24 - m} Min. Regen`;
}

/** The umbrella wobbles on its handle and shakes off three drops. */
const shake = () =>
  gsap
    .timeline()
    .to('#umbrella', { rotation: -7, duration: 0.1, ease: 'power1.out' })
    .to('#umbrella', { rotation: 0, duration: 0.9, ease: 'elastic.out(1.2,0.35)' })
    .set('#shed', { opacity: 1, immediateRender: false }, 0)
    .to('#shed path:nth-child(1)', { x: -24, y: 30, duration: 0.5, ease: 'power1.in' }, 0)
    .to('#shed path:nth-child(2)', { x: 24, y: 30, duration: 0.5, ease: 'power1.in' }, 0)
    .to('#shed path:nth-child(3)', { x: 6, y: 40, duration: 0.55, ease: 'power1.in' }, 0.05)
    .to('#shed', { opacity: 0, duration: 0.2 }, 0.4);

function hero(context: gsap.Context, signal: AbortSignal) {
  gsap.set('#canopy', { svgOrigin: CANOPY });
  gsap.set('#umbrella', { svgOrigin: HANDLE });
  gsap.set('#pin-ring', { svgOrigin: PIN });

  // Now and then a drop hits the umbrella, which gives a little, and bounces off.
  const drip = gsap
    .timeline({ repeat: -1, repeatDelay: 4.5, delay: 2, paused: true })
    .fromTo('#hitdrop', { opacity: 1, x: 0, y: -50 }, { y: 66, duration: 0.5, ease: 'power2.in', immediateRender: false })
    .to('#canopy', { scaleY: 0.88, duration: 0.08, yoyo: true, repeat: 1 })
    .to(
      '#hitdrop',
      {
        keyframes: [
          { x: 22, y: 40, duration: 0.2, ease: 'power1.out' },
          { x: 56, y: 140, opacity: 0, duration: 0.5, ease: 'power1.in' },
        ],
      },
      '<',
    );

  // The rain band moves in from the North Sea while the clock runs from 22:41 to 23:05; then the umbrella over
  // Aurich pops open and shakes off the first drops. The head script hid the picture ([data-intro]) until the
  // start states below are set; if it gave up waiting and showed it, the picture stays as it is.
  const root = document.documentElement;
  if (root.classList.contains('js-intro')) {
    const arrow = document.querySelector<SVGPathElement>('#arrow-line')!;
    const length = arrow.getTotalLength();
    const clock = { minutes: 0 };
    showClock(0);
    gsap
      .timeline({ delay: 0.3, onComplete: () => context.add(() => whileVisible('.hero', drip)) })
      .from('#band', { x: -110, y: -24, opacity: 0, duration: 2.4, ease: 'power2.inOut' })
      .to(clock, { minutes: 24, duration: 2.4, ease: 'power2.inOut', onUpdate: () => showClock(clock.minutes) }, 0)
      .fromTo(arrow, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out' }, 0.4)
      .from('#arrow-head', { opacity: 0, duration: 0.2 }, 1.2)
      .from('#rain', { opacity: 0, duration: 0.3 }, 2.0)
      .from('#canopy', { scaleX: 0.2, scaleY: 0.1, duration: 0.5, ease: 'back.out(3)' }, 2.3)
      .fromTo('#pin-ring', { opacity: 1, scale: 1 }, { opacity: 0, scale: 3, duration: 0.8, immediateRender: false }, 2.3)
      .from('#callout', { opacity: 0, scale: 0.85, transformOrigin: '0% 50%', duration: 0.35, ease: 'back.out(2)' }, 2.5)
      .add(shake(), 2.75);
    root.classList.remove('js-intro');
  } else {
    whileVisible('.hero', drip);
  }

  // Pointing at the App Store badge makes the bolt on the umbrella flash.
  const bolt = gsap
    .timeline({ paused: true })
    .to('#bolt', { fill: '#ffffff', duration: 0.06, yoyo: true, repeat: 3 })
    .to('#umbrella', { y: -6, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.out' }, 0)
    .set('#bolt', { clearProps: 'fill' });
  document.querySelector('[data-bolt="hero"]')?.addEventListener('pointerenter', () => bolt.restart(), { signal });
}

function timeTravel() {
  // The slider follows the scroll position from −2 h to +2 h (--p from 0 to 1; the HTML's fallback is 0.5,
  // "jetzt") and marks the frame it is on.
  const frames = gsap.utils.toArray<HTMLElement>('.tt-frame');
  let current = frames.findIndex((frame) => frame.classList.contains('is-current'));
  const mark = (now: number) => {
    if (now === current) return;
    frames[current]?.classList.remove('is-current');
    frames[now].classList.add('is-current');
    current = now;
  };
  mark(0); // the tween below starts the slider at −2 h
  gsap.fromTo(
    '.timetravel',
    { '--p': 0 },
    {
      '--p': 1,
      ease: 'none',
      // From the tween, not the scroll position, so the highlight follows the smoothed slider.
      onUpdate() {
        mark(Math.round(this.progress() * (frames.length - 1)));
      },
      scrollTrigger: {
        trigger: '.timetravel',
        start: 'top 75%',
        end: 'bottom 35%',
        scrub: 0.6,
      },
    },
  );
}

function features() {
  // The cards rise in as they come into view.
  gsap.set('.feature', { y: 30, opacity: 0 });
  ScrollTrigger.batch('.feature', {
    start: 'top 92%',
    once: true,
    onEnter: (cards) => gsap.to(cards, { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: 'power2.out' }),
  });

  // Intensity: the bars grow in the radar colours, then the "23:05" line drops in.
  gsap
    .timeline({ scrollTrigger: onEnter('.intensity') })
    .from('.intensity .bar', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.5, stagger: 0.06, ease: 'back.out(1.6)' })
    .from('#line23', { y: -30, opacity: 0, duration: 0.6, ease: 'bounce.out' }, '-=0.2');

  // 24 hours: rain, snow, sleet fall in one after another; the warning for freezing rain blinks twice.
  gsap
    .timeline({ scrollTrigger: onEnter('.day') })
    .from('.day .p24', { y: -30, opacity: 0, duration: 0.45, stagger: 0.35, ease: 'power2.in' })
    .to('#warn', { opacity: 0.2, duration: 0.12, yoyo: true, repeat: 3 });

  // Lightning: the flashes appear one after another, then the last one's distance to the place.
  gsap
    .timeline({ scrollTrigger: onEnter('.lightning') })
    .from('.lightning .bolt', { scale: 0.3, opacity: 0, transformOrigin: '50% 50%', duration: 0.35, stagger: 0.3, ease: 'back.out(2.5)' })
    .from('#distance', { opacity: 0, duration: 0.4 });

  // Wind: dashes flow along the lines.
  const wind = gsap.utils.toArray<SVGPathElement>('.wind').map((path, i) => {
    const length = path.getTotalLength();
    const period = length * 0.68;
    gsap.set(path, { strokeDasharray: `${length * 0.18} ${length * 0.5}`, strokeDashoffset: period * (i / 3) });
    return gsap.to(path, {
      strokeDashoffset: period * (i / 3) - period,
      duration: 2.4 - i * 0.3,
      ease: 'none',
      repeat: -1,
      paused: true,
    });
  });
  whileVisible('.windart', ...wind);

  // No radar data: the radar nods off, its z's rise; now and then it startles and dozes off again.
  gsap.set('#dish', { svgOrigin: DISH });
  const nap = gsap
    .timeline({ repeat: -1, paused: true })
    .set('.nap .zz', { opacity: 0 })
    .to('#dish', { rotation: 14, duration: 1.6, ease: 'sine.inOut' })
    .fromTo(
      '.nap .zz',
      { x: 0, y: 6, opacity: 0 },
      { x: 6, y: -10, opacity: 1, duration: 1.2, stagger: 0.4, ease: 'sine.out', immediateRender: false },
      '<0.3',
    )
    .to('.nap .zz', { opacity: 0, duration: 0.4 })
    .to('#dish', { rotation: -4, duration: 0.15, ease: 'power2.out' }, '+=1.2')
    .to('#dish', { rotation: 0, duration: 0.8, ease: 'sine.inOut' });
  whileVisible('.nap', nap);

  // All devices: a drop hops from the iPhone over iPad, Mac and Apple TV to the watch, and each screen lights
  // up when it lands. It is drawn above the watch, so each stop is a screen's top centre minus the watch's.
  const screens = gsap.utils.toArray<SVGGraphicsElement>('.devs .screen');
  const topCentre = (screen: SVGGraphicsElement) => {
    const box = screen.getBBox();
    return { x: box.x + box.width / 2, y: box.y };
  };
  const watch = topCentre(screens[screens.length - 1]);
  const stops = screens.map((screen) => {
    const top = topCentre(screen);
    return { x: top.x - watch.x, y: top.y - watch.y };
  });
  const lit = (i: number, on: boolean) => screens[i].classList.toggle('lit', on);
  const hop = gsap
    .timeline({ repeat: -1, repeatDelay: 1.2, paused: true })
    .set('#hopdrop', stops[0])
    .call(lit, [0, true])
    .call(lit, [0, false], '+=0.45');
  for (let i = 1; i < stops.length; i++) {
    const [from, to] = [stops[i - 1], stops[i]];
    hop
      .to('#hopdrop', {
        keyframes: { x: [from.x, (from.x + to.x) / 2, to.x], y: [from.y, Math.min(from.y, to.y) - 22, to.y] },
        duration: 0.5,
        ease: 'power1.inOut',
      })
      .call(lit, [i, true])
      .call(lit, [i, false], '+=0.45');
  }
  whileVisible('.devs', hop);

  // Light and dark: the sun rises, the moon swings in.
  gsap
    .timeline({ scrollTrigger: onEnter('.theme') })
    .from('#sun', { y: 50, opacity: 0, duration: 0.6, ease: 'back.out(1.5)' })
    .from('#moon', { y: -40, opacity: 0, rotation: -40, svgOrigin: MOON, duration: 0.6, ease: 'back.out(1.5)' }, '-=0.3');
}

function screens() {
  // The two screenshots drift against each other while scrolling past.
  gsap
    .timeline({ scrollTrigger: { trigger: '.screens', start: 'top bottom', end: 'bottom top', scrub: true } })
    .fromTo('.shot-a', { y: 30 }, { y: -30, ease: 'none' }, 0)
    .fromTo('.shot-b', { y: -10 }, { y: 60, ease: 'none' }, 0);
}

function final(signal: AbortSignal) {
  // The icon flashes like lightning when the last card comes into view, and again when pointing at its badge;
  // the coffee steams twice.
  const flash = gsap
    .timeline({ paused: true })
    .to('#flash', { opacity: 1, duration: 0.05 })
    .to('#flash', { opacity: 0.3, duration: 0.06 })
    .to('#flash', { opacity: 1, duration: 0.05 })
    .to('#flash', { opacity: 0, duration: 0.5 });
  const steam = gsap
    .timeline({ paused: true })
    .fromTo('.steam', { y: 2, opacity: 0 }, { y: -3, opacity: 1, duration: 0.6, repeat: 1, immediateRender: false })
    .to('.steam', { y: 0, duration: 0.3 });
  ScrollTrigger.create({
    trigger: '.final',
    start: 'top 70%',
    once: true,
    onEnter: () => {
      flash.restart();
      steam.play();
    },
  });
  document.querySelector('[data-bolt="final"]')?.addEventListener('pointerenter', () => flash.restart(), { signal });
}

async function start() {
  [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
  gsap.registerPlugin(ScrollTrigger);
  const still = document.querySelector<HTMLButtonElement>('#still')!;
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', (context) => {
    // What GSAP doesn't revert itself: listeners, classes and text set from script.
    const listeners = new AbortController();
    const clock = [clockTime.textContent, clockNote.textContent];
    const current = document.querySelector('.tt-frame.is-current');
    hero(context, listeners.signal);
    timeTravel();
    features();
    screens();
    final(listeners.signal);
    still.hidden = false;
    return () => {
      listeners.abort();
      [clockTime.textContent, clockNote.textContent] = clock;
      clockShown = -1;
      document.querySelectorAll('.tt-frame').forEach((frame) => frame.classList.toggle('is-current', frame === current));
      document.querySelectorAll('.devs .screen').forEach((screen) => screen.classList.remove('lit'));
      still.hidden = true;
    };
  });
  still.addEventListener('click', () => mm.revert(), { once: true });
}

if (matchMedia('(prefers-reduced-motion: no-preference)').matches) start();
