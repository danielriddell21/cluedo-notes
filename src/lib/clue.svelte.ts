// The suggestion being filled in on the Add clue panel.
import { game } from './game.svelte.ts';
import { panels } from './panels.svelte.ts';

class ClueForm {
  /** the suspect, weapon and room suggested */
  cards = $state<(number | null)[]>([null, null, null]);
  /** true showed a card, false couldn't. Only one player can show */
  who = $state<Record<number, boolean>>({});
  error = $state('');
  chosen = $derived(this.cards.every(card => card !== null));
  ready = $derived(this.chosen && Object.keys(this.who).length > 0);

  open() {
    this.cards = [null, null, null];
    this.who = {};
    this.error = '';
    panels.open('clue');
  }
  choose(kind: number, card: number | null) {
    this.cards[kind] = card;
    this.error = '';
  }
  answer(player: number, showed: boolean) {
    const others = Object.entries(this.who).filter(([p, v]) => Number(p) !== player && !(showed && v));
    const again = this.who[player] === showed;
    this.who = { ...Object.fromEntries(others), ...(again ? {} : { [player]: showed }) };
    this.error = '';
  }
  save() {
    const cards = this.cards.filter(card => card !== null);
    if (!game.addClue(cards, { ...this.who }, () => panels.close('clue'))) this.error = "Can't be: clashes with your other marks or clues.";
  }
}

export const clueForm = new ClueForm();
