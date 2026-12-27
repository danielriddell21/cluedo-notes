// The game being played: the table, everyone's marks and clues, what they prove, and the setup screen before it.
// The saved game keeps its key and shape, so nobody loses one to an update.
import { cardsOf, DEALT, EDITIONS, type EditionId } from './editions.ts';
import { buzz } from './haptics.ts';
import { panels } from './panels.svelte.ts';
import { feasible, solve, type Clue, type Marks, type Result } from './solver.ts';
import { toast } from './toast.svelte.ts';

const KEY = 'cluedo-notes-v2';

/** what the setup screen decides */
type Draft = { ed: EditionId; n: number; names: string[]; hands: number[] };
/** hist holds the table before each change, newest last, for Undo */
export type Table = Draft & { marks: Marks; clues: Clue[]; hist: string[] };
/** one category's murder card: `at` is its place in the category, or -1 while `left` cards are still possible */
export type Verdict = { kind: number; at: number; left: number; name: string };

const evenHands = (n: number) => Array.from({ length: n }, (_, i) => Math.floor(DEALT / n) + (i < DEALT % n ? 1 : 0));
const defaultName = (i: number) => i ? `P${i + 1}` : 'Me';
const seats = (n: number, names: string[]) => Array.from({ length: n }, (_, i) => names[i] || defaultName(i));

function saved(): Table | null {
  try {
    const table = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (EDITIONS[table?.ed as EditionId] && table.names && table.hands) return { ...table, marks: table.marks ?? {}, clues: table.clues ?? [], hist: table.hist ?? [] };
  } catch {
    // nothing readable is saved: start fresh
  }
  return null;
}

/** The same table is asked about several times a tap, so the last few answers are kept. */
const answers = new Map<string, Result | null>();
export const keyOf = (t: Table) => JSON.stringify([t.ed, t.n, t.hands, t.marks, t.clues]);
export function solveTable(t: Table): Result | null {
  const key = keyOf(t), known = answers.get(key);
  if (known !== undefined) return known;
  const result = solve(t.n, t.hands, EDITIONS[t.ed].cats, t.marks, t.clues);
  answers.set(key, result);
  if (answers.size > 12) answers.delete(answers.keys().next().value!);
  return result;
}

export const nameOf = (t: Table, player: number) => t.names[player].trim() || `P${player + 1}`;

function verdictsOf(t: Table, result: Result | null): Verdict[] {
  return cardsOf(t.ed).map((cards, kind) => {
    const chances = cards.map(card => result?.cards[card.id][t.n] ?? null);
    const at = chances.indexOf(true);
    return { kind, at, left: chances.filter(v => v !== false).length, name: at < 0 ? '' : cards[at].name };
  });
}

const EMPTY: Table = { ed: 'uk', n: 4, names: seats(4, []), hands: evenHands(4), marks: {}, clues: [], hist: [] };

class Game {
  #table = $state.raw<Table | null>(saved());
  draft = $state<Draft>({ ed: 'uk', n: 4, names: seats(4, []), hands: evenHands(4) });
  view = $state<'setup' | 'game'>(this.#table ? 'game' : 'setup');
  /** which setup screen: 1 edition and players, 2 names and hands */
  step = $state(1);
  /** which page of cards is showing */
  tab = $state(0);
  /** the box waiting for a tick or a cross */
  picked = $state.raw<{ card: number; player: number } | null>(null);
  /** the full accusation, once it is found */
  solved = $state.raw<Verdict[]>([]);

  started = $derived(this.#table !== null);
  table = $derived(this.#table ?? EMPTY);
  cards = $derived(cardsOf(this.table.ed));
  result = $derived(solveTable(this.table));
  verdicts = $derived(verdictsOf(this.table, this.result));
  /** the edition whose colours are showing */
  edition = $derived(this.view === 'setup' ? this.draft.ed : this.table.ed);
  dealt = $derived(this.draft.hands.reduce((a, b) => a + b, 0));
  /** setup is only changing names and hands of the game being played */
  sameTable = $derived(this.#table?.ed === this.draft.ed && this.#table.n === this.draft.n);

  #set(table: Table) {
    this.#table = table;
    this.picked = null;
    try {
      localStorage.setItem(KEY, JSON.stringify(table));
    } catch {
      // storage is full or off: the game goes on without being saved
    }
  }
  /** the history with the table as it is now on the end */
  #pushed(): string[] {
    if (!this.#table) return [];
    const { hist, ...now } = this.#table;
    return [...hist, JSON.stringify(now)].slice(-200);
  }

  // Setup
  pickEdition(ed: EditionId) {
    this.draft.ed = ed;
  }
  pickPlayers(n: number) {
    if (n === this.draft.n) return;
    this.draft.names = seats(n, this.draft.names);
    this.draft.hands = evenHands(n);
    this.draft.n = n;
  }
  changeHand(player: number, by: 1 | -1) {
    this.draft.hands[player] = Math.min(DEALT, Math.max(0, this.draft.hands[player] + by));
  }
  editTable() {
    const { ed, n, names, hands } = this.table;
    this.draft = { ed, n, names: [...names], hands: [...hands] };
    this.step = 1;
    this.view = 'setup';
  }
  /** Starts the game set up, or saves the changes to the one being played. */
  start() {
    const draft = $state.snapshot(this.draft), hist = this.#pushed();
    if (this.sameTable) {
      const next = { ...this.table, ...draft, hist };
      if (!solveTable(next)) return toast.say('Those hand sizes clash with marks already made.');
      this.#set(next);
    } else {
      this.#set({ ...draft, marks: {}, clues: [], hist });
      this.tab = 0;
      toast.say('Tap a box to mark who has what.');
    }
    this.view = 'game';
  }

  // Playing
  newGame() {
    this.#set({ ...this.table, marks: {}, clues: [], hist: this.#pushed() });
    this.tab = 0;
    toast.say('New game started. Undo brings the old one back.');
  }
  undo() {
    const hist = [...this.table.hist], last = hist.pop();
    if (last) this.#set({ ...JSON.parse(last), hist });
  }
  showTab(tab: number) {
    if (tab === this.tab) return;
    this.tab = tab;
    this.unpick();
    buzz(5);
  }
  pick(card: number, player: number) {
    const again = this.picked?.card === card && this.picked.player === player;
    this.unpick();
    const mine = this.table.marks[card]?.[player] !== undefined;
    if (!mine && this.result && this.result.cards[card][player] !== null) toast.say('Already worked out from your other marks.');
    else if (!again) this.picked = { card, player };
  }
  unpick() {
    this.picked = null;
  }
  /** Whether the picked box can take a tick (true) or a cross (false). The one it has can always be cleared. */
  canMark(value: boolean) {
    if (!this.picked) return false;
    const { card, player } = this.picked, { n, hands, ed, marks } = this.table;
    if (marks[card]?.[player] === value) return true;
    return feasible(n, hands, EDITIONS[ed].cats, { ...marks, [card]: { ...marks[card], [player]: value } });
  }
  mark(value: boolean) {
    if (!this.picked) return;
    const { card, player } = this.picked, { marks, clues } = this.table, row = { ...marks[card] };
    if (row[player] === value) delete row[player];
    else row[player] = value;
    if (this.#commit({ ...marks, [card]: row }, clues)) return;
    buzz([40, 50, 40]);
    toast.say("Can't be: that clashes with a clue or another mark.");
  }
  /** Logs a suggestion. who[player]: true showed one of the cards, false couldn't. Returns false if that can't be. */
  addClue(cards: number[], who: Record<number, boolean>, accepted: () => void): boolean {
    const marks = { ...this.table.marks }, clues = [...this.table.clues];
    for (const [key, showed] of Object.entries(who)) {
      const p = Number(key);
      if (showed) clues.push({ p, cards });
      else {
        if (cards.some(card => marks[card]?.[p])) return false;
        for (const card of cards) marks[card] = { ...marks[card], [p]: false };
      }
    }
    if (!solveTable({ ...this.table, marks, clues })) return false;
    accepted();
    return this.#commit(marks, clues);
  }
  removeClue(at: number) {
    this.#commit(this.table.marks, this.table.clues.filter((_, i) => i !== at));
  }

  /** Makes a change and says what it proved, or refuses it if no deal would fit. */
  #commit(marks: Marks, clues: Clue[]): boolean {
    const before = this.result, was = this.verdicts, next = { ...this.table, marks, clues };
    if (!solveTable(next)) return false;
    this.#set({ ...next, hist: this.#pushed() });
    const now = this.verdicts, found = now.filter((x, kind) => x.name && !was[kind].name);
    if (found.length && now.every(x => x.name)) {
      this.solved = now;
      buzz([20, 40, 20, 40, 90]);
      panels.open('solved');
    } else if (found.length) {
      buzz([15, 60, 30]);
      toast.say(`Certain: ${found.map(x => x.name).join(' and ')} is a murder card.`);
    } else if (before) {
      const news = this.#workedOut(before);
      if (news.length) toast.say(`Worked out: ${news.join(', ')}.`);
    }
    return true;
  }
  /** Who is newly known to have what, leaving out what was ticked by hand. */
  #workedOut(before: Result): string[] {
    const news: string[] = [], { table, result } = this;
    for (const { id, name } of this.cards.flat()) {
      for (let p = 0; p < table.n; p++) {
        const isNew = result?.cards[id][p] === true && before.cards[id][p] !== true;
        if (isNew && table.marks[id]?.[p] !== true) news.push(`${nameOf(table, p)} has ${name}`);
      }
    }
    return news;
  }
}

export const game = new Game();
