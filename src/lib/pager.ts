// A strip of three pages moved as one picture: it follows the finger, then settles on a page.
// One strip, not scrolling areas side by side: iPhone draws those late at the edge of the screen.
import { game } from './game.svelte.ts';
import { prediction } from './prediction.svelte.ts';

const LAST = 2;
const calm = matchMedia('(prefers-reduced-motion:reduce)');
type Drag = { x: number; y: number; time: number; from: number };

export class Pager {
  #strip: HTMLElement | null = null;
  #drag: Drag | null = null;
  #moving = false;
  #x = 0;
  #frame = 0;
  readonly #page: () => number;
  readonly #turn: (page: number) => void;

  constructor(page: () => number, turn: (page: number) => void) {
    this.#page = page;
    this.#turn = turn;
  }

  /** {@attach pager.strip} on the strip of pages, inside the box that clips it */
  strip = (el: HTMLElement) => {
    this.#strip = el;
    const seen = new ResizeObserver(() => {
      if (el.parentElement!.clientWidth) this.place();
    });
    seen.observe(el.parentElement!);
    return () => {
      seen.disconnect();
      this.#strip = null;
    };
  };

  /** {@attach pager.area} on anything a swipe can start on */
  area = (el: HTMLElement) => {
    const start = (e: TouchEvent) => this.#start(e), move = (e: TouchEvent) => this.#move(e), end = (e: TouchEvent) => this.#end(e);
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    return () => {
      el.removeEventListener('touchstart', start);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', end);
    };
  };

  /** Slides to a page. */
  go(page: number) {
    this.#turn(page);
    this.#settle(true);
  }
  /** Puts the current page in place without a slide, and lets pages too tall for the screen scroll. */
  place() {
    this.#settle(false);
    for (const page of this.#strip?.children ?? []) page.classList.toggle('tall', page.scrollHeight > page.clientHeight + 1);
  }
  scrollToTop() {
    for (const page of this.#strip?.children ?? []) page.scrollTop = 0;
  }

  #width() {
    return this.#strip!.parentElement!.clientWidth;
  }
  #put(dx = 0) {
    this.#strip!.style.transform = `translate3d(${dx - this.#page() * this.#width()}px,0,0)`;
  }
  #settle(slide: boolean) {
    if (!this.#strip) return;
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    this.#strip.classList.toggle('slide', slide && !calm.matches);
    this.#put();
  }

  #start(e: TouchEvent) {
    this.#moving = false;
    this.#drag = null;
    if (e.touches.length !== 1 || !this.#strip) return;
    const { clientX: x, clientY: y } = e.touches[0];
    // a page caught while it is still sliding carries on from where it is
    const now = new DOMMatrixReadOnly(getComputedStyle(this.#strip).transform).m41;
    this.#drag = { x, y, time: e.timeStamp, from: now + this.#page() * this.#width() };
  }
  #move(e: TouchEvent) {
    if (!this.#drag) return;
    const dx = e.touches[0].clientX - this.#drag.x, dy = e.touches[0].clientY - this.#drag.y;
    if (!this.#moving) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        this.#drag = null;
        return;
      }
      this.#moving = true;
      this.#strip!.classList.remove('slide');
      game.unpick();
    }
    if (e.cancelable) e.preventDefault();
    const page = this.#page(), pastEdge = (page === 0 && dx > 0) || (page === LAST && dx < 0);
    this.#x = this.#drag.from + (pastEdge ? dx * .25 : dx);
    this.#frame ||= requestAnimationFrame(() => {
      this.#frame = 0;
      this.#put(this.#x);
    });
  }
  #end(e: TouchEvent) {
    const drag = this.#drag;
    if (!drag) return;
    this.#drag = null;
    if (!this.#moving) {
      if (Math.abs(drag.from) > 1) this.#settle(true);
      return;
    }
    this.#moving = false;
    const dx = e.type === 'touchend' ? e.changedTouches[0].clientX - drag.x : 0;
    const flicked = Math.abs(dx) > 25 && Math.abs(dx) / Math.max(1, e.timeStamp - drag.time) > .35;
    const turned = flicked || Math.abs(dx) > this.#width() * .35;
    this.go(turned ? Math.min(LAST, Math.max(0, this.#page() - Math.sign(dx))) : this.#page());
  }
}

/** Suspects, weapons and rooms in the game */
export const pages = new Pager(() => game.tab, tab => game.showTab(tab));
/** their odds in Prediction */
export const oddsPages = new Pager(() => prediction.kind, kind => prediction.show(kind));
