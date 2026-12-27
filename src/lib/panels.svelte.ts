// Which panels are open, the newest on top. They are always on the page, waiting just below the screen, so opening one only moves it:
// far lighter on a phone than a browser modal.
import { tick } from 'svelte';

export type PanelId = 'menu' | 'prediction' | 'constraints' | 'clue' | 'solved';

class Panels {
  #up = $state.raw<{ id: PanelId; back: Element | null }[]>([]);
  any = $derived(this.#up.length > 0);

  isOpen(id: PanelId) {
    return this.#up.some(x => x.id === id);
  }

  async open(id: PanelId) {
    if (this.isOpen(id)) return;
    this.#up = [...this.#up, { id, back: document.activeElement }];
    await tick();
    element(id)?.focus({ preventScroll: true });
  }

  close(id: PanelId) {
    const panel = this.#up.find(x => x.id === id);
    if (!panel) return;
    this.#up = this.#up.filter(x => x !== panel);
    if (panel.back instanceof HTMLElement && panel.back.isConnected && panel.back !== document.body) panel.back.focus({ preventScroll: true });
    else element(id)?.blur();
  }

  closeTop() {
    const top = this.#up.at(-1);
    if (top) this.close(top.id);
  }

  /** Escape closes the top panel, and Tab stays inside it. */
  key(e: KeyboardEvent) {
    const top = this.#up.at(-1);
    if (!top) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      this.close(top.id);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      focusNext(element(top.id), e.shiftKey ? -1 : 1);
    }
  }
}

const element = (id: PanelId) => document.getElementById(`${id}-panel`);

function focusNext(panel: HTMLElement | null, by: 1 | -1) {
  if (!panel) return;
  const all = [...panel.querySelectorAll<HTMLElement>('button:not(:disabled),select')].filter(x => x.offsetParent);
  const at = all.indexOf(document.activeElement as HTMLElement), start = at < 0 && by < 0 ? 0 : at;
  all[(start + by + all.length) % all.length]?.focus();
}

export const panels = new Panels();
