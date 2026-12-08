// The home page's animations. Every element is in its end state in the HTML; this script only moves it there.
// With "reduce motion" on, it does nothing. Loops play only while they are on screen.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Pivots in the SVGs' own coordinates (src/components/HeroMap.astro, Features.astro).
const CANOPY = '71 74'; // where the handle meets the canopy
const HANDLE = '71 108'; // the handle's foot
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

/** The hero chip's clock: `minutes` after 22:41; at 24 the rain arrives (the HTML shows that end state). */
function showClock(minutes: number) {
  const m = Math.round(minutes);
  const t = 22 * 60 + 41 + m;
  const pad = (n: number) => String(n).padStart(2, '0');
  document.querySelector('#clock-time')!.textContent = `${pad(Math.floor(t / 60) % 24)}:${pad(t % 60)}`;
  document.querySelector('#clock-note')!.textContent = m >= 24 ? 'Regen setzt ein' : `in ${24 - m} Min. Regen`;
}

/** The umbrella wobbles on its handle and shakes off three drops. */
const shake = () =>
  gsap
    .timeline()
    .to('#umbrella', { rotation: -7, svgOrigin: HANDLE, duration: 0.1, ease: 'power1.out' })
    .to('#umbrella', { rotation: 0, svgOrigin: HANDLE, duration: 0.9, ease: 'elastic.out(1.2,0.35)' })
    .set('#shed', { opacity: 1 }, 0)
    .fromTo('#shed path:nth-child(1)', { x: 0, y: 0 }, { x: -24, y: 30, duration: 0.5, ease: 'power1.in' }, 0)
    .fromTo('#shed path:nth-child(2)', { x: 0, y: 0 }, { x: 24, y: 30, duration: 0.5, ease: 'power1.in' }, 0)
    .fromTo('#shed path:nth-child(3)', { x: 0, y: 0 }, { x: 6, y: 40, duration: 0.55, ease: 'power1.in' }, 0.05)
    .to('#shed', { opacity: 0, duration: 0.2 }, 0.4);

/** The icon on the last card flashes like lightning. */
const flash = () =>
  gsap
    .timeline()
    .to('#flash', { opacity: 1, duration: 0.05 })
    .to('#flash', { opacity: 0.3, duration: 0.06 })
    .to('#flash', { opacity: 1, duration: 0.05 })
    .to('#flash', { opacity: 0, duration: 0.5 });

function hero() {
  const root = document.documentElement;
  const fresh = root.classList.contains('js-intro');
  const arrow = document.querySelector<SVGPathElement>('#arrow-line')!;
  const length = arrow.getTotalLength();

  // 1. The rain band moves in from the North Sea while the clock runs from 22:41 to 23:05; then the umbrella
  //    over Aurich pops open and shakes off the first drops. If this script came so late that the head's
  //    fallback already showed the picture, it stays as it is.
  const intro = gsap.timeline({ delay: 0.3, paused: !fresh });
  if (fresh) {
    gsap.set('#band', { x: -110, y: -24, opacity: 0 });
    gsap.set(arrow, { strokeDasharray: length, strokeDashoffset: length });
    gsap.set(['#arrow-head', '#rain', '#callout'], { opacity: 0 });
    gsap.set('#canopy', { scaleX: 0.2, scaleY: 0.1, svgOrigin: CANOPY });
    showClock(0);
    root.classList.remove('js-intro');
  }
  const clock = { minutes: 0 };
  intro
    .to('#band', { x: 0, y: 0, opacity: 0.9, duration: 2.4, ease: 'power2.inOut' })
    .to(clock, { minutes: 24, duration: 2.4, ease: 'power2.inOut', onUpdate: () => showClock(clock.minutes) }, 0)
    .to(arrow, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out' }, 0.4)
    .to('#arrow-head', { opacity: 1, duration: 0.2 }, 1.2)
    .to('#rain', { opacity: 1, duration: 0.3 }, 2.0)
    .to('#canopy', { scaleX: 1, scaleY: 1, svgOrigin: CANOPY, duration: 0.5, ease: 'back.out(3)' }, 2.3)
    .add(shake(), 2.75)
    .fromTo('#pin-ring', { opacity: 1, scale: 1, svgOrigin: '71 122' }, { opacity: 0, scale: 3, duration: 0.8 }, 2.3)
    .fromTo(
      '#callout',
      { opacity: 0, scale: 0.85, transformOrigin: '0% 50%' },
      { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' },
      2.5,
    );

  // 2. Now and then a drop hits the umbrella, which gives a little, and bounces off.
  const drip = gsap
    .timeline({ repeat: -1, repeatDelay: 4.5, delay: 2, paused: true })
    .fromTo('#hitdrop', { opacity: 1, x: 0, y: -50 }, { y: 66, duration: 0.5, ease: 'power2.in' })
    .to('#canopy', { scaleY: 0.88, svgOrigin: CANOPY, duration: 0.08, yoyo: true, repeat: 1 })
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
  if (fresh) intro.eventCallback('onComplete', () => whileVisible('.hero', drip));
  else whileVisible('.hero', drip);

  // 3. Pointing at an App Store badge makes the bolt flash: on the umbrella up here, around the icon below.
  const bolt = gsap
    .timeline({ paused: true })
    .to('#bolt', { fill: '#ffffff', duration: 0.06, yoyo: true, repeat: 3 })
    .to('#umbrella', { y: -6, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.out' }, 0)
    .set('#bolt', { clearProps: 'fill' });
  document.querySelector('[data-bolt="hero"]')?.addEventListener('pointerenter', () => bolt.restart());
  document.querySelector('[data-bolt="final"]')?.addEventListener('pointerenter', flash);
}

function timeTravel() {
  // The slider follows the scroll position from −2 h to +2 h and marks the frame it is on.
  const frames = gsap.utils.toArray<HTMLElement>('.tt-frame');
  gsap.set(['.tt-lane', '.tt-fill'], { clearProps: 'transform' });
  gsap
    .timeline({
      scrollTrigger: {
        trigger: '.timetravel',
        start: 'top 75%',
        end: 'bottom 35%',
        scrub: 0.6,
        onUpdate: (self) => {
          const now = Math.round(self.progress * (frames.length - 1));
          frames.forEach((frame, i) => frame.classList.toggle('is-current', i === now));
        },
      },
    })
    .fromTo('.tt-lane', { xPercent: 0 }, { xPercent: 100, ease: 'none' })
    .fromTo('.tt-fill', { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', ease: 'none' }, 0);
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
  const nap = gsap
    .timeline({ repeat: -1, paused: true })
    .to('#dish', { rotation: 14, svgOrigin: DISH, duration: 1.6, ease: 'sine.inOut' })
    .fromTo('.nap .zz', { x: 0, y: 6, opacity: 0 }, { x: 6, y: -10, opacity: 1, duration: 1.2, stagger: 0.4, ease: 'sine.out' }, '<0.3')
    .to('.nap .zz', { opacity: 0, duration: 0.4 })
    .to('#dish', { rotation: -4, svgOrigin: DISH, duration: 0.15, ease: 'power2.out' }, '+=1.2')
    .to('#dish', { rotation: 0, svgOrigin: DISH, duration: 0.8, ease: 'sine.inOut' });
  whileVisible('.nap', nap);

  // All devices: a drop hops from the iPhone over iPad, Mac and Apple TV to the watch, and each screen
  // lights up when it lands. Offsets from its drawn place above the watch.
  const xs = [-232, -175, -107, -40, 0];
  const ys = [-14, -20, -24, -16, 0];
  const screens = gsap.utils.toArray<SVGElement>('.devs .screen');
  const light = (i: number) => {
    screens[i].classList.add('lit');
    gsap.delayedCall(0.45, () => screens[i].classList.remove('lit'));
  };
  const hop = gsap
    .timeline({ repeat: -1, repeatDelay: 1.2, paused: true })
    .set('#hopdrop', { x: xs[0], y: ys[0] })
    .call(light, [0]);
  for (let i = 1; i < xs.length; i++) {
    hop
      .to(
        '#hopdrop',
        {
          keyframes: { x: [xs[i - 1], (xs[i - 1] + xs[i]) / 2, xs[i]], y: [ys[i - 1], Math.min(ys[i - 1], ys[i]) - 22, ys[i]] },
          duration: 0.5,
          ease: 'power1.inOut',
        },
        '+=0.35',
      )
      .call(light, [i]);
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
  const scrub = { trigger: '.screens', start: 'top bottom', end: 'bottom top', scrub: true };
  gsap.fromTo('.shot-a', { y: 30 }, { y: -30, ease: 'none', scrollTrigger: scrub });
  gsap.fromTo('.shot-b', { y: -10 }, { y: 60, ease: 'none', scrollTrigger: { ...scrub } });
}

function final() {
  // The icon flashes once and the coffee steams twice when the last card comes into view.
  const steam = gsap
    .timeline({ paused: true, repeat: 1 })
    .fromTo('.steam', { y: 2, opacity: 0 }, { y: -3, opacity: 1, duration: 0.6 })
    .to('.steam', { opacity: 0, duration: 0.4 });
  steam.eventCallback('onComplete', () => gsap.set('.steam', { clearProps: 'all' }));
  ScrollTrigger.create({
    trigger: '.final',
    start: 'top 70%',
    once: true,
    onEnter: () => {
      flash();
      steam.play();
    },
  });
}

/**
 * Stops every animation for good and puts each element back in its drawn end state: from the "stop" button,
 * or when the visitor turns on "reduce motion" while the page is open.
 */
function stop() {
  ScrollTrigger.killAll();
  gsap.globalTimeline.clear();
  gsap.set(
    [
      '#band', '#arrow-line', '#arrow-head', '#rain', '#canopy', '#umbrella', '#shed', '#shed path', '#hitdrop',
      '#pin-ring', '#callout', '#bolt', '.tt-lane', '.tt-fill', '.feature', '.intensity .bar', '#line23',
      '.day .p24', '#warn', '.wind', '#dish', '.nap .zz', '#hopdrop', '#sun', '#moon', '.shot-a', '.shot-b',
      '#flash', '.steam',
    ],
    { clearProps: 'all' },
  );
  drawn.forEach(([el, style]) => style && el.setAttribute('style', style));
  document.querySelectorAll('.devs .screen').forEach((screen) => screen.classList.remove('lit'));
  document.querySelectorAll('.tt-frame').forEach((frame, i) => frame.classList.toggle('is-current', i === 2));
  showClock(24);
  document.documentElement.classList.remove('js-intro');
  document.querySelector<HTMLButtonElement>('#still')!.hidden = true;
}

// The inline transforms drawn in the HTML, read before anything moves: stop()'s clearProps removes the whole
// style attribute, so these get theirs back.
const drawn = [...document.querySelectorAll('.tt-lane, .tt-fill, .shot-a, .shot-b')].map(
  (el) => [el, el.getAttribute('style')] as const,
);

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
if (!reduce.matches) {
  gsap.registerPlugin(ScrollTrigger);
  hero();
  timeTravel();
  features();
  screens();
  final();
  const still = document.querySelector<HTMLButtonElement>('#still')!;
  still.hidden = false;
  still.addEventListener('click', stop, { once: true });
  reduce.addEventListener('change', (event) => event.matches && stop(), { once: true });
}
