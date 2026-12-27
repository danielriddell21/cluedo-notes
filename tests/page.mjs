// The app as it goes live, opened from a folder like GitHub Pages has it, on a phone-sized touchscreen.
// Run: npm run build && npm run test:page
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { chromium } from 'playwright';
import app from '../package.json' with { type: 'json' };

const BASE = '/cluedo-notes/', KEY = 'cluedo-notes-v2', DIST = path.resolve(import.meta.dirname, '../dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
/** every built file by its address, so a request can only ever reach one of these */
const FILES = new Map(fs.readdirSync(DIST, { recursive: true, withFileTypes: true }).filter(x => x.isFile()).map(x => {
  const file = path.join(x.parentPath, x.name);
  return [BASE + path.relative(DIST, file).split(path.sep).join('/'), file];
}));
FILES.set(BASE, path.join(DIST, 'index.html'));
const server = http.createServer((q, r) => {
  const file = FILES.get(q.url);
  if (!file) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' }).end(fs.readFileSync(file));
});
await new Promise(ok => { server.listen(0, '127.0.0.1', ok); });
const url = `http://127.0.0.1:${server.address().port}${BASE}`;
const browser = await chromium.launch();
test.after(async () => {
  await browser.close();
  server.close();
});

/** a game as v0.7.3 saved it */
const SAVED = { ed: 'uk', n: 3, names: ['Me', 'Bo', ''], hands: [6, 6, 6], marks: { 1: { 0: true } }, clues: [{ p: 1, cards: [2, 8, 14] }], hist: [] };

async function open(t, { saved = null, setup = () => {}, serviceWorkers = 'block' } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers });
  const page = await context.newPage(), wrong = [];
  page.setDefaultTimeout(10000);
  page.on('pageerror', e => wrong.push(e.message));
  await context.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.addInitScript(setup);
  await page.addInitScript(([key, game]) => {
    if (game && !localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(game));
  }, [KEY, saved]);
  await page.goto(url);
  t.after(async () => {
    assert.deepEqual(wrong, []);
    await context.close();
  });
  const touch = await context.newCDPSession(page);
  /** a finger from one point to another, let go after `hold` ms */
  const drag = async ([x, y], [toX, toY], hold = 0) => {
    const send = (type, touchPoints) => touch.send('Input.dispatchTouchEvent', { type, touchPoints });
    await send('touchStart', [{ x, y }]);
    for (let i = 1; i <= 8; i++) await send('touchMove', [{ x: x + (toX - x) * i / 8, y: y + (toY - y) * i / 8 }]);
    await page.waitForTimeout(hold);
    await send('touchEnd', []);
  };
  const button = name => page.getByRole('button', { name, exact: true }).filter({ visible: true });
  const box = (player, card) => page.locator(`td button[aria-label^="${player}, ${card}:"]`);
  return { page, context, drag, button, box, stored: () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), KEY) };
}
const label = locator => locator.getAttribute('aria-label');
const tab = page => page.getByRole('tab', { selected: true }).locator('b').innerText();

test('a game from the version before Svelte is still there, and takes marks and Undo', async t => {
  const { page, button, box, stored } = await open(t, { saved: SAVED });
  assert.equal(await label(box('Me', 'Colonel Mustard')), 'Me, Colonel Mustard: has it');
  assert.equal(await label(box('P3', 'Colonel Mustard')), 'P3, Colonel Mustard: does not have it');
  await box('Bo', 'Miss Scarlett').tap();
  await button("✗ Hasn't").tap();
  assert.equal(await label(box('Me', 'Miss Scarlett')), 'Me, Miss Scarlett: might have it');
  const after = await stored();
  assert.deepEqual(after.marks, { 0: { 1: false }, 1: { 0: true } });
  assert.deepEqual(new Set(Object.keys(after)), new Set(Object.keys(SAVED)));
  await button('Undo').tap();
  assert.deepEqual(await stored(), SAVED);
  await box('P3', 'Colonel Mustard').tap();
  assert.equal(await page.locator('#toast').innerText(), 'Already worked out from your other marks.');
  assert.ok(await page.locator('#pens').isHidden());
});
test('setup: swipe between its screens, hands must total 18', async t => {
  const { page, drag, button, stored } = await open(t);
  await button('5 players').tap();
  assert.equal(await page.locator('#win .on').count(), 5);
  await button('US Clue Mr Green').tap();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.ed), 'us');
  await drag([330, 700], [60, 700]);
  await page.getByLabel('Player 2 name').fill('Bo');
  await button('More cards for player 1').tap();
  assert.ok(await button('Start game').isDisabled());
  await button('Fewer cards for player 1').tap();
  await button('Start game').tap();
  const { ed, n, names, hands } = await stored();
  assert.deepEqual({ ed, n, names, hands }, { ed: 'us', n: 5, names: ['Me', 'Bo', 'P3', 'P4', 'P5'], hands: [4, 4, 4, 3, 3] });
});
test('pages follow the finger and settle on one', async t => {
  const { page, drag } = await open(t, { saved: SAVED });
  const at = () => page.locator('#sheet .strip').evaluate(async el => {
    await Promise.all(el.getAnimations().map(a => a.finished));
    return Math.round(new DOMMatrix(getComputedStyle(el).transform).m41);
  });
  await drag([330, 500], [60, 500]);
  assert.match(await tab(page), /^Weapon/);
  assert.equal(await at(), -390);
  await drag([200, 500], [160, 500], 400); // short and slow: goes back
  assert.match(await tab(page), /^Weapon/);
  assert.equal(await at(), -390);
  await page.getByRole('tab').nth(2).tap();
  assert.equal(await at(), -780);
  await drag([330, 500], [60, 500]); // nothing past the last page
  assert.match(await tab(page), /^Room/);
  assert.equal(await at(), -780);
});
test('panels: swipe down closes, the app never moves, and the odds are there', async t => {
  const { page, drag, button } = await open(t, { saved: SAVED });
  const isOpen = id => page.locator(`#${id}-panel`).evaluate(el => el.open);
  const settled = id => page.locator(`#${id}-panel`).evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)).then(() => {}));
  await button('Prediction').tap();
  await page.locator('#prediction-panel .odd').first().waitFor();
  assert.equal(await page.locator('#prediction-panel .odds').count(), 3);
  await settled('prediction');
  await drag([195, 600], [195, 800]);
  assert.equal(await isOpen('prediction'), false);
  await settled('prediction');
  assert.ok(await page.locator('#prediction-panel').evaluate(el => el.getBoundingClientRect().top >= innerHeight));

  await button('Prediction').tap();
  await button('Show constraints').tap();
  assert.match(await page.locator('#ibox').innerText(), /Bo has Mrs White or .+ or /);
  await button('Remove clue 1').tap();
  assert.match(await page.locator('#ibox').innerText(), /None yet\./);
  await page.keyboard.press('Escape');
  assert.deepEqual([await isOpen('constraints'), await isOpen('prediction')], [false, true]);
  // what iPhone did in v0.7.2: scroll the app down to a panel waiting below the screen
  await page.evaluate(() => document.querySelectorAll('dialog').forEach(el => el.scrollIntoView()));
  await page.evaluate(() => new Promise(ok => { requestAnimationFrame(() => requestAnimationFrame(ok)); })); // the scroll event comes first
  assert.equal(await page.locator('#game').evaluate(el => el.getBoundingClientRect().top), 0);
});
test('a clue is logged, and one that cannot be is refused', async t => {
  const { page, button, stored } = await open(t, { saved: { ...SAVED, clues: [] } });
  const choose = async names => {
    for (const [i, name] of names.entries()) await page.locator('#clue-panel select').nth(i).selectOption({ label: name });
  };
  await button('Add clue').tap();
  await choose(['Colonel Mustard', 'Rope', 'Hall']);
  await button("Couldn't").first().tap(); // I have Colonel Mustard
  await button('Save clue').tap();
  assert.match(await page.locator('#clue-panel [role=status]').innerText(), /Can't be/);
  await choose(['Mrs White', 'Rope', 'Hall']);
  await button("Couldn't").first().tap();
  assert.ok(await button('Save clue').isDisabled());
  await button("Couldn't").first().tap();
  await button('Showed').nth(1).tap();
  await button('Save clue').tap();
  const { marks, clues } = await stored();
  assert.deepEqual(clues, [{ p: 1, cards: [2, 10, 19] }]);
  assert.deepEqual(marks, { 1: { 0: true }, 2: { 0: false }, 10: { 0: false }, 19: { 0: false } });
});
test('the last mark solves the case', async t => {
  // everyone's cards but one: the envelope has Miss Scarlett, Candlestick and Kitchen
  const marks = {};
  [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20].forEach((card, i) => { marks[card] = { [Math.floor(i / 6)]: true }; });
  delete marks[20];
  delete marks[19];
  const { page, button, box } = await open(t, { saved: { ...SAVED, marks, clues: [] } });
  await page.getByRole('tab').nth(2).tap();
  await box('P3', 'Hall').tap();
  await button('✓ Has it').tap();
  await box('P3', 'Study').tap();
  await button('✓ Has it').tap();
  assert.equal(await page.locator('#ans').innerText(), 'Miss Scarlett, with the Candlestick, in the Kitchen.');
  await button('Close').tap();
  await button('Prediction').tap();
  assert.equal(await page.locator('#pmsg').innerText(), 'All three certain. Make your accusation.');
});
test('on iPhone every button carries the switch that buzzes, and a tap on it still presses the button', async t => {
  const setup = () => {
    delete Navigator.prototype.vibrate;
    HTMLInputElement.prototype.switch = false;
  };
  const { page, button, box } = await open(t, { saved: SAVED, setup });
  const without = () => page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.lastElementChild?.className !== 'hp').length);
  assert.equal(await without(), 0);
  await box('Bo', 'Miss Scarlett').tap();
  await button('✓ Has it').tap();
  await page.waitForFunction(() => document.querySelector('td button[aria-label="Bo, Miss Scarlett: has it"]'));
  assert.equal(await without(), 0);
  await button('Menu').tap();
  await page.getByText(`Not made by Hasbro. v${app.version}`).filter({ visible: true }).waitFor();
  await button('Haptics: on').tap();
  await button('Haptics: off').waitFor();
  assert.equal(await page.locator('.hp').count(), 0);
});
test('opens offline with the game saved', async t => {
  const { page, context, box } = await open(t, { saved: SAVED, serviceWorkers: 'allow' });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  assert.equal(await label(box('Me', 'Colonel Mustard')), 'Me, Colonel Mustard: has it');
  const kept = await page.evaluate(async () => (await (await caches.open('cluedo-notes-v2')).keys()).map(r => new URL(r.url).pathname));
  assert.equal(kept.filter(x => x.includes('/assets/')).length, 2);
});
