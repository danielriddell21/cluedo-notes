// Makes the page behave like an app: it fills the screen, never scrolls or bounces as a whole, and nothing on it can be selected.
import { game } from './game.svelte.ts';
import { startHaptics } from './haptics.ts';
import { panels } from './panels.svelte.ts';

const root = document.documentElement;

/** Call once, when everything is on the page. */
export function startPage() {
  startHaptics();
  stopBounce();
  stayHome();
  fit();
  addEventListener('resize', () => {
    fit();
    game.unpick();
  });
  for (const type of ['selectstart', 'contextmenu', 'dragstart']) {
    document.addEventListener(type, e => {
      if (!(e.target as Element).closest?.('input')) e.preventDefault();
    });
  }
  document.addEventListener('click', e => {
    if (!(e.target as Element).closest?.('#pens,td button')) game.unpick();
  });
  document.addEventListener('keydown', e => panels.key(e));
  // Focus rings are for keyboards: a panel that opens from a tap shows none.
  addEventListener('keydown', e => {
    if (e.key === 'Tab' || e.key.startsWith('Arrow')) root.classList.add('kb');
  }, true);
  addEventListener('pointerdown', () => root.classList.remove('kb'), true);
}

/** Installed on iPhone the reported height can be short by the status bar: use the screen's own. */
function fit() {
  const { width, height } = screen, sideways = innerWidth > innerHeight;
  const full = sideways ? Math.min(width, height) : Math.max(width, height), gap = full - innerHeight;
  const installed = 'standalone' in navigator && navigator.standalone;
  if (installed && gap > 0 && gap <= 80) root.style.setProperty('--H', `${full}px`);
  else root.style.removeProperty('--H');
}

/** The app itself never scrolls: undo it if the phone tries, or if the keyboard leaves a shift behind. */
function stayHome() {
  const home = () => {
    const boxes = ['panels', 'game', 'sheet', 'pbox'].map(id => document.getElementById(id));
    for (const el of [root, document.body, ...boxes]) {
      if (el?.scrollTop) el.scrollTop = 0;
      if (el?.scrollLeft) el.scrollLeft = 0;
    }
    const setup = document.getElementById('setup');
    if (setup?.scrollLeft) setup.scrollLeft = 0;
  };
  document.addEventListener('scroll', () => {
    if (document.activeElement?.tagName !== 'INPUT') home();
  }, true);
  document.addEventListener('focusout', home);
}

/** A drag with nothing to scroll must not move the page itself: iPhone would drag the whole app along. */
function stopBounce() {
  let from: { x: number; y: number } | null = null, stop = false;
  document.addEventListener('touchstart', e => {
    stop = false;
    from = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (from) {
      const x = e.touches[0].clientX - from.x, y = e.touches[0].clientY - from.y;
      if (!x && !y) return;
      stop = !canScroll(e.target as Element, Math.abs(x) > Math.abs(y) ? 0 : y);
      from = null;
    }
    if (stop && e.cancelable) e.preventDefault();
  }, { passive: false });
}
/** Whether anything under the finger scrolls that way: up or down by y, or sideways when y is 0. */
function canScroll(target: Element, y: number): boolean {
  for (let el: Element | null = target; el && el !== document.body; el = el.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(el);
    if (!y && /auto|scroll/.test(overflowX) && el.scrollWidth > el.clientWidth + 1) return true;
    if (!y || !/auto|scroll/.test(overflowY) || el.scrollHeight <= el.clientHeight + 1) continue;
    if (y > 0 ? el.scrollTop > 0 : el.scrollTop < el.scrollHeight - el.clientHeight - 1) return true;
  }
  return false;
}
