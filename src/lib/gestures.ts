// The other gestures: swiping between the setup screens, and dragging a panel down to close it. Paging is in pager.ts.

/** {@attach swipe(go)}: go(1) for next, go(-1) for back. Mostly vertical moves are left to scroll. */
export function swipe(go: (by: 1 | -1) => void) {
  return (el: HTMLElement) => {
    let from: { x: number; y: number } | null = null;
    const start = (e: TouchEvent) => {
      const { clientX: x, clientY: y } = e.touches[0];
      from = e.touches.length === 1 && e.target !== document.activeElement ? { x, y } : null;
    };
    const end = (e: TouchEvent) => {
      if (!from) return;
      const x = e.changedTouches[0].clientX - from.x, y = e.changedTouches[0].clientY - from.y;
      from = null;
      if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) go(x < 0 ? 1 : -1);
    };
    const cancel = () => { from = null; };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchend', end, { passive: true });
    el.addEventListener('touchcancel', cancel, { passive: true });
    return () => {
      el.removeEventListener('touchstart', start);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', cancel);
    };
  };
}

/** Puts a panel back under its own styles after a drag. */
export function letGo(panel: HTMLElement) {
  panel.style.transform = '';
  panel.style.transition = '';
}

/** {@attach dragDown(close)}: swipe down anywhere on a panel to close it. A list inside scrolls back to its top first. A mouse drags the handle. */
export function dragDown(close: () => void) {
  return (panel: HTMLElement) => {
    let from: { x: number; y: number; time: number } | null = null, moving = false, frame = 0, at = 0;
    const move = (y: number) => {
      at = Math.max(0, y);
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        panel.style.transition = 'none';
        panel.style.transform = `translate3d(0,${at}px,0)`;
      });
    };
    const drop = (y: number, ms: number) => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (y > 80 || (y > 35 && y / ms > .5)) close();
      else letGo(panel);
    };
    const scrolled = (target: Element) => {
      for (let el: Element | null = target; el && el !== panel.parentElement; el = el.parentElement) if (el.scrollTop > 0) return true;
      return false;
    };

    panel.addEventListener('touchstart', e => {
      moving = false;
      from = null;
      if (e.touches.length !== 1 || scrolled(e.target as Element)) return;
      from = { x: e.touches[0].clientX, y: e.touches[0].clientY, time: e.timeStamp };
    }, { passive: true });
    panel.addEventListener('touchmove', e => {
      if (!from) return;
      const x = e.touches[0].clientX - from.x, y = e.touches[0].clientY - from.y;
      if (!moving) {
        if (Math.max(Math.abs(x), Math.abs(y)) < 4) return;
        if (y <= Math.abs(x)) {
          from = null;
          return;
        }
        moving = true;
      }
      if (e.cancelable) e.preventDefault();
      move(y);
    }, { passive: false });
    panel.addEventListener('touchend', e => {
      if (from && moving) drop(e.changedTouches[0].clientY - from.y, e.timeStamp - from.time);
      from = null;
      moving = false;
    });
    panel.addEventListener('touchcancel', () => {
      if (moving) drop(0, 1);
      from = null;
      moving = false;
    });

    const handle = panel.querySelector<HTMLElement>('.grab')!;
    let mouse: number | null = null;
    handle.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse') return;
      mouse = e.clientY;
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', e => {
      if (mouse !== null) move(e.clientY - mouse);
    });
    const end = (e: PointerEvent) => {
      if (mouse === null) return;
      const y = e.type === 'pointerup' ? e.clientY - mouse : 0;
      mouse = null;
      drop(y, 1e4);
    };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  };
}
