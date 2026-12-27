// The odds. Counts every deal of the cards that fits the hand sizes, the marks and the clues, each one equally likely.
// Players are 0 to n-1, and holder n is the murder envelope. A card is its place in the edition's list, suspects first.

/** marks[card][player]: true has it, false hasn't. A card or player that isn't there is unmarked */
export type Marks = Record<number, Record<number, boolean>>;
/** the player holds at least one of these cards */
export type Clue = { p: number; cards: number[] };
export type Result = {
  /** cards[card][holder]: true certain, false impossible, null open */
  cards: (boolean | null)[][];
  /** prob[card][holder], from 0 to 1 */
  prob: number[][];
  /** how many deals fit */
  total: number;
  /** false when there were too many clues to count, so the odds are estimated */
  exact: boolean;
};
export type BestTrio = { chance: number; cards: number[] | null };

type Deals = { count: number[][]; total: number; sample: (random: () => number) => number[] };
/** one card of the count: the ways to reach each state before it, the ways to finish from each state after it, and the moves between them */
type Layer = { ways: number[]; finish: number[]; moves: Move[] };
type Move = { from: number; holder: number; to: number };

/** Quick check, ignoring clues: match every card to a place in a hand or the envelope. */
export function feasible(n: number, hands: number[], cats: string[][], marks: Marks): boolean {
  const slots = hands.slice(0, n).flatMap((size, holder) => Array.from({ length: size }, () => ({ holder, cat: -1 })));
  cats.forEach((_, cat) => slots.push({ holder: n, cat }));
  const catOf = cats.flatMap((list, cat) => list.map(() => cat));
  if (slots.length !== catOf.length) return false;

  const can = allowed(n, catOf.length, marks);
  const owner = slots.map(() => -1);
  const place = (card: number, seen: Set<number>): boolean => slots.some((slot, i) => {
    const wrongCat = slot.cat >= 0 && slot.cat !== catOf[card];
    if (seen.has(i) || wrongCat || !can[card][slot.holder]) return false;
    seen.add(i);
    if (owner[i] >= 0 && !place(owner[i], seen)) return false;
    owner[i] = card;
    return true;
  });
  return catOf.every((_, card) => place(card, new Set()));
}

/** Who the marks alone let hold each card. */
function allowed(n: number, cards: number, marks: Marks): boolean[][] {
  return Array.from({ length: cards }, (_, card) => {
    const mark = marks[card] ?? {};
    const owners = Object.keys(mark).map(Number).filter(p => mark[p]);
    return Array.from({ length: n + 1 }, (_, holder) => mark[holder] !== false && owners.every(p => p === holder));
  });
}

/** what the states of a count are packed with: the size of each hand's digit, and where each category starts and ends */
type Shape = { n: number; hands: number[]; size: number[]; base: number; first: boolean[]; last: boolean[] };

/** The state after a holder gets the card, or -1 if they can't. `gain` is the clues each hand meets with it, `must` those that have to be met by now. */
function give({ n, hands, size, base, first, last }: Shape, card: number, holder: number, key: number, { gain, must }: { gain: number[]; must: number }): number {
  const low = key % base;
  let met = (key - low) / base, left = low >> 1, placed = first[card] ? 0 : low & 1;
  if (holder === n) {
    if (placed) return -1;
    placed = 1;
  } else {
    if (Math.floor(left / size[holder]) % (hands[holder] + 1) === 0) return -1;
    left -= size[holder];
    met |= gain[holder];
  }
  if ((last[card] && !placed) || (met & must) !== must) return -1;
  return met * base + left * 2 + placed;
}

/** the states reached so far, and the ways to reach each */
type States = { keys: number[]; ways: number[] };

/** Deals one card to every holder who can have it, from every state. Null if that reaches more than `cap` states. */
function deal(shape: Shape, card: number, holders: number[], { keys, ways }: States, clues: { gain: number[]; must: number }, cap: number): States & { moves: Move[] } | null {
  const index = new Map<number, number>();
  const next: States & { moves: Move[] } = { keys: [], ways: [], moves: [] };
  for (let from = 0; from < keys.length; from++) {
    for (const holder of holders) {
      const key = give(shape, card, holder, keys[from], clues);
      if (key < 0) continue;
      let to = index.get(key);
      if (to === undefined) {
        to = next.keys.length;
        if (to >= cap) return null;
        index.set(key, to);
        next.keys.push(key);
        next.ways.push(0);
      }
      next.ways[to] += ways[from];
      next.moves.push({ from, holder, to });
    }
  }
  return next;
}

/**
 * Counts the deals card by card. A state is the cards each hand still needs, whether this category's murder card is placed,
 * and which clues are met, packed in one number. Returns null if there are more than `cap` states.
 */
function countDeals(n: number, hands: number[], cats: string[][], can: boolean[][], clues: Clue[], cap: number): Deals | null {
  const size: number[] = [];
  let handStates = 1;
  for (let p = 0; p < n; p++) {
    size[p] = handStates;
    handStates *= hands[p] + 1;
  }
  const base = handStates * 2;
  const first = cats.flatMap(list => list.map((_, i) => i === 0));
  const last = cats.flatMap(list => list.map((_, i) => i === list.length - 1));
  const lastCard = clues.map(clue => Math.max(...clue.cards));

  const shape: Shape = { n, hands, size, base, first, last };
  let keys = [hands.reduce((sum, h, p) => sum + h * size[p], 0) * 2];
  let ways = [1];
  const layers: Layer[] = [];
  for (let card = 0; card < can.length; card++) {
    const must = bits(clues, (_, j) => lastCard[j] === card);
    const gain = size.map((_, p) => bits(clues, clue => clue.p === p && clue.cards.includes(card)));
    const holders = can[card].flatMap((ok, holder) => ok ? [holder] : []);
    const next = deal(shape, card, holders, { keys, ways }, { gain, must }, cap);
    if (!next) return null;
    layers.push({ ways, finish: [], moves: next.moves });
    ({ keys, ways } = next);
  }
  return { count: countBack(layers, n, ways.length), total: ways.reduce((a, b) => a + b, 0), sample: sampler(layers) };
}

/** A number with a bit set for each clue that passes. */
function bits(clues: Clue[], test: (clue: Clue, j: number) => boolean): number {
  return clues.reduce((mask, clue, j) => test(clue, j) ? mask | 1 << j : mask, 0);
}

/** Walks back from the last card, for how many deals put each card with each holder. */
function countBack(layers: Layer[], n: number, ends: number): number[][] {
  const count = layers.map(() => new Array<number>(n + 1).fill(0));
  let finish = new Array<number>(ends).fill(1);
  for (let card = layers.length - 1; card >= 0; card--) {
    const layer = layers[card], before = new Array<number>(layer.ways.length).fill(0);
    for (const { from, holder, to } of layer.moves) {
      before[from] += finish[to];
      count[card][holder] += layer.ways[from] * finish[to];
    }
    layer.finish = finish;
    finish = before;
  }
  return count;
}

/** Draws one fitting deal, all equally likely. */
function sampler(layers: Layer[]) {
  let movesFrom: Move[][][] | null = null;
  return (random: () => number) => {
    movesFrom ??= layers.map(layer => {
      const from: Move[][] = layer.ways.map(() => []);
      for (const move of layer.moves) from[move.from].push(move);
      return from;
    });
    let state = 0;
    return layers.map((layer, card) => {
      const move = pickMove(movesFrom![card][state], layer.finish, random());
      state = move.to;
      return move.holder;
    });
  };
}
function pickMove(moves: Move[], finish: number[], random: number): Move {
  let left = random * moves.reduce((sum, move) => sum + finish[move.to], 0), picked = moves[0];
  for (const move of moves) {
    if (!finish[move.to]) continue;
    picked = move;
    left -= finish[move.to];
    if (left < 0) break;
  }
  return picked;
}

/** Drops what is already proven from the clues, narrowing `can` when only one card is left in one. Null if a clue can't be true. */
function openClues(clues: Clue[], can: boolean[][], { count, total }: Deals): { open: Clue[]; narrowed: boolean } | null {
  const open = new Map<string, Clue>();
  let narrowed = false;
  for (const { p, cards: all } of clues) {
    if (all.some(card => count[card][p] === total)) continue;
    const cards = all.filter(card => count[card][p] > 0);
    if (!cards.length) return null;
    if (cards.length === 1) {
      can[cards[0]] = can[cards[0]].map((ok, holder) => ok && holder === p);
      narrowed = true;
    } else open.set(`${p}:${cards}`, { p, cards });
  }
  return { open: [...open.values()], narrowed };
}

/** Too many clues for a full count: draw fair deals and keep those that fit the rest. Null if too few did. */
function estimate(deals: Deals, rest: Clue[]): number[][] | null {
  const seen = deals.count.map(row => row.map(() => 0));
  let seed = 12345, kept = 0;
  const random = () => {
    seed = seed * 1664525 + 1013904223 >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 20000 && kept < 3000; i++) {
    const deal = deals.sample(random);
    if (!rest.every(clue => clue.cards.some(card => deal[card] === clue.p))) continue;
    kept++;
    deal.forEach((holder, card) => { seen[card][holder]++; });
  }
  if (kept < 50) return null;
  // only a full count may say certain or impossible
  return seen.map((row, card) => row.map((v, holder) => {
    const known = certainty(deals, card, holder);
    return known === null ? Math.min(.99, Math.max(.01, v / kept)) : Number(known);
  }));
}
function certainty({ count, total }: Deals, card: number, holder: number): boolean | null {
  if (count[card][holder] === 0) return false;
  return count[card][holder] === total ? true : null;
}

/** Everything the marks and clues say. Null if no deal fits them. */
export function solve(n: number, hands: number[], cats: string[][], marks: Marks, clues: Clue[] = [], cap = 25000): Result | null {
  const cards = cats.flat().length;
  if (hands.reduce((a, b) => a + b, 0) + cats.length !== cards) return null;
  const can = allowed(n, cards, marks);
  let plain: Deals, open: Clue[], narrowed: boolean;
  do {
    plain = countDeals(n, hands, cats, can, [], Infinity)!;
    if (!plain.total) return null;
    const next = openClues(clues, can, plain);
    if (!next) return null;
    ({ open, narrowed } = next);
  } while (narrowed);

  // count with as many of the clues as fit, the tightest first
  open.sort((a, b) => a.cards.length - b.cards.length);
  let used = Math.min(open.length, 28), deals: Deals | null = null;
  while (!deals) {
    deals = used ? countDeals(n, hands, cats, can, open.slice(0, used), cap) : plain;
    if (!deals) used = Math.floor(used * .75);
  }
  if (!deals.total) return null;
  const fits = deals, rest = open.slice(used);
  return {
    cards: fits.count.map((row, card) => row.map((_, holder) => certainty(fits, card, holder))),
    prob: (rest.length ? estimate(fits, rest) : null) ?? fits.count.map(row => row.map(v => v / fits.total)),
    total: fits.total,
    exact: !rest.length,
  };
}

/** The likeliest full accusation. Tries the leading cards together, since clues link them. `trios` come likeliest first. */
export function bestTrio(n: number, hands: number[], cats: string[][], marks: Marks, clues: Clue[], trios: number[][], total: number): BestTrio {
  const best: BestTrio = { chance: 0, cards: null }, started = Date.now();
  for (const cards of trios) {
    if (best.cards && Date.now() - started > 1500) break;
    const guess = { ...marks };
    for (const card of cards) guess[card] = { ...guess[card], [n]: true };
    const result = solve(n, hands, cats, guess, clues), chance = result?.exact ? result.total / total : 0;
    if (chance > best.chance + 1e-12) {
      best.chance = chance;
      best.cards = cards;
    }
  }
  return best;
}
