// Checks the solver against a brute-force count of small random games. Run: npm test
import assert from 'node:assert/strict';
import test from 'node:test';
import { feasible, solve } from '../src/lib/solver.ts';

const CATS = [['a', 'b', 'c'], ['d', 'e', 'f'], ['g', 'h', 'i', 'j']];
const CAT_OF = CATS.flatMap((list, cat) => list.map(() => cat));

let seed = 7;
const random = n => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return Math.floor(seed / 2147483648 * n);
};

/** Every way to deal the cards: a deal is the holder of each card, and holder n is the envelope. */
function* everyDeal(n, hands, deal = []) {
  const card = deal.length;
  if (card === CAT_OF.length) {
    yield deal;
    return;
  }
  for (let p = 0; p < n; p++) if (deal.filter(h => h === p).length < hands[p]) yield* everyDeal(n, hands, [...deal, p]);
  if (!deal.some((h, c) => h === n && CAT_OF[c] === CAT_OF[card])) yield* everyDeal(n, hands, [...deal, n]);
}
function randomGame() {
  const n = 2 + random(2), hands = n === 2 ? [4, 3] : [3, 2, 2], marks = {}, clues = [];
  for (let i = random(4); i > 0; i--) {
    const card = random(10);
    marks[card] = { ...marks[card], [random(n)]: random(4) === 0 };
  }
  for (let i = random(6); i > 0; i--) clues.push({ p: random(n), cards: [random(3), 3 + random(3), 6 + random(4)] });
  return { n, hands, marks, clues };
}
const fitsMarks = (deal, marks) => Object.entries(marks).every(([card, row]) => Object.entries(row).every(([p, has]) => (deal[card] === Number(p)) === has));
const fitsClues = (deal, clues) => clues.every(({ p, cards }) => cards.some(card => deal[card] === p));

test('400 random games match a brute-force count', () => {
  let impossible = 0;
  for (let i = 0; i < 400; i++) {
    const game = randomGame(), { n, hands, marks, clues } = game, about = JSON.stringify(game);
    const marked = [...everyDeal(n, hands)].filter(deal => fitsMarks(deal, marks)), deals = marked.filter(deal => fitsClues(deal, clues));
    assert.equal(feasible(n, hands, CATS, marks), marked.length > 0, about);
    const result = solve(n, hands, CATS, marks, clues);
    if (!deals.length) {
      impossible++;
      assert.equal(result, null, about);
      continue;
    }
    assert.equal(result.total, deals.length, about);
    assert.ok(result.exact, about);
    result.prob.forEach((row, card) => row.forEach((chance, holder) => {
      const share = deals.filter(deal => deal[card] === holder).length / deals.length;
      assert.ok(Math.abs(chance - share) < 1e-9, about);
      if (share === 0 || share === 1) assert.equal(result.cards[card][holder], share === 1, about);
      else assert.equal(result.cards[card][holder], null, about);
    }));
  }
  assert.ok(impossible > 0 && impossible < 400);
});
test('with too many clues to count, the odds are close to the full count', () => {
  const n = 3, hands = [3, 2, 2], marks = {}, clues = [{ p: 0, cards: [0, 3, 6] }, { p: 1, cards: [1, 4, 7] }, { p: 2, cards: [2, 5, 8] }];
  const full = solve(n, hands, CATS, marks, clues), some = solve(n, hands, CATS, marks, clues, 60);
  assert.ok(full.exact);
  assert.ok(!some.exact);
  some.prob.forEach((row, card) => row.forEach((chance, holder) => assert.ok(Math.abs(chance - full.prob[card][holder]) < .05)));
});
