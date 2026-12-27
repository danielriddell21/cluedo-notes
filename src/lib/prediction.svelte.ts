// What the Prediction and Constraints panels show. They are drawn in a quiet moment after each change, so opening one only slides it up.
import BestWorker from './best.worker.ts?worker&inline';
import type { Question } from './best.worker.ts';
import { EDITIONS, type Card } from './editions.ts';
import { game, keyOf, solveTable, type Table } from './game.svelte.ts';
import { buzz } from './haptics.ts';
import { panels } from './panels.svelte.ts';
import { bestTrio, type BestTrio, type Result } from './solver.ts';

/** a category's cards, likeliest first, and how many share the top place */
export type Ranking = { kind: number; odds: { card: Card; chance: number }[]; tied: number };
type Shown = { table: Table; result: Result; rankings: Ranking[] };
type Answer = BestTrio & { key: string };

export function percent(chance: number): string {
  if (chance >= 1) return '100%';
  if (chance <= 0) return '0%';
  return chance < .01 ? '<1%' : `${Math.min(99, Math.round(chance * 100))}%`;
}

function rank(cards: Card[], result: Result, envelope: number): Ranking {
  const odds = cards.map(card => ({ card, chance: result.prob[card.id][envelope] })).sort((a, b) => b.chance - a.chance || a.card.at - b.card.at);
  return { kind: cards[0].kind, odds, tied: odds.filter(x => odds[0].chance - x.chance < 1e-9).length };
}

/** The likeliest three of each category in every combination, likeliest first. */
function leadingTrios(rankings: Ranking[]): number[][] {
  const [suspects, weapons, rooms] = rankings.map(r => r.odds.filter(x => x.chance > 0).slice(0, 3));
  return suspects.flatMap(a => weapons.flatMap(b => rooms.map(c => [a, b, c])))
    .map(trio => ({ cards: trio.map(x => x.card.id), chance: trio.reduce((all, x) => all * x.chance, 1) }))
    .sort((a, b) => b.chance - a.chance)
    .map(x => x.cards);
}

class Prediction {
  /** which category's odds are showing */
  kind = $state(0);
  shown = $state.raw<Shown | null>(null);
  #best = $state.raw<Answer | null>(null);
  message = $derived(this.#message());
  #asked = '';
  #worker: Worker | null = null;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    try {
      this.#worker = new BestWorker();
      this.#worker.onmessage = (e: MessageEvent<Answer>) => this.#answer(e.data);
      this.#worker.onerror = () => {
        this.#worker = null;
        this.#asked = '';
      };
    } catch {
      // no workers here: it is worked out on the page instead
    }
  }

  /** Brings the panels up to date with the game. */
  refresh() {
    const { table, cards } = game;
    if (this.shown?.table === table) return;
    const result = solveTable(table);
    if (!result) return;
    this.shown = { table, result, rankings: cards.map(list => rank(list, result, table.n)) };
    this.#askBest(this.shown);
  }
  refreshSoon() {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => {
      if (game.view !== 'game') return;
      if (panels.any) this.refreshSoon();
      else if (this.shown?.table !== game.table) {
        this.kind = game.tab;
        this.refresh();
      }
    }, 350);
  }
  open() {
    this.kind = game.tab;
    this.refresh();
    if (this.shown) this.#askBest(this.shown);
    panels.open('prediction');
  }

  show(kind: number) {
    if (kind === this.kind) return;
    this.kind = kind;
    buzz(5);
  }

  /** Slow on a phone, so a worker does it and the panel can open and move meanwhile. */
  #askBest({ table, result, rankings }: Shown) {
    const key = keyOf(table);
    if (!this.#wantsBest(rankings, result) || this.#best?.key === key || this.#asked === key) return;
    this.#asked = key;
    const question: Question = { key, ask: [table.n, table.hands, EDITIONS[table.ed].cats, table.marks, table.clues, leadingTrios(rankings), result.total] };
    if (this.#worker) this.#worker.postMessage(question);
    else setTimeout(() => this.#answer({ key, ...bestTrio(...question.ask) }), 400);
  }
  #answer(best: Answer) {
    if (best.key !== this.#asked) return;
    this.#asked = '';
    this.#best = best;
  }
  /** Only when each category has one favourite, and it isn't settled yet. */
  #wantsBest(rankings: Ranking[], result: Result) {
    return result.exact && rankings.every(r => r.tied === 1) && rankings.some(r => r.odds[0].chance < 1);
  }

  #message(): string {
    if (!this.shown) return '';
    const { table, result, rankings } = this.shown, best = this.#best;
    if (rankings.every(r => r.odds[0].chance === 1)) return 'All three certain. Make your accusation.';
    if (rankings.some(r => r.tied > 1)) return '? means no clear favourite yet.';
    if (!result.exact) return 'Best guess for each card.';
    if (best?.key !== keyOf(table)) return 'Finding the best accusation…';
    if (!best.cards) return 'Best guess for each card.';
    const names = EDITIONS[table.ed].cats.flat();
    return `Best accusation: ${best.cards.map(card => names[card]).join(', ')} (${percent(best.chance)})`;
  }
}

export const prediction = new Prediction();
