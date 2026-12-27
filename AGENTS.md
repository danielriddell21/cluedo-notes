# Cluedo Notes: notes for agents

A detective notes sheet for playing Cluedo, made for iPhone and installed to the Home Screen. Svelte 5 on plain Vite. How to run it is in [README.md](README.md#development).

## Ground rules

- A push to `trunk` is live for every player once its tests pass.
- Commits are authored and committed by Dan Riddell, with no AI mentions or co-author lines.
- The version in `package.json` shows at the bottom of the menu. The Svelte app started at 1.0.0, and what follows is 1.0.x.

## What must stay true

- **Saved games stay.** They are in the `cluedo-notes-v2` key on the player's phone, and `cluedo-notes-haptics` holds the haptics setting. The keys keep their names and shape.
- **The odds are right.** `tests/solver.mjs` checks them against a brute-force count.
- **It works offline.** `public/sw.js` replaces the version on the phone only once all of the new one has arrived.
- **It feels like an app.** Nothing scrolls the page as a whole and no text can be selected, except in the name boxes.

## Learned on a real iPhone

- Pages are one strip that is moved, not scrolling areas side by side, which flicker at the edge (`src/lib/pager.ts`).
- Panels are always on the page, just below the screen, so opening one only moves it. Their box is clipped with `overflow: clip`, or iPhone scrolls the app down to them.
- iPhone only buzzes when a real tap lands on a switch, so each button gets an invisible one (`src/lib/haptics.ts`).
- Installed, the reported height is short by the status bar (`fit` in `src/lib/page.ts`).
- Slow sums run in a worker or a quiet moment (`src/lib/prediction.svelte.ts`), never while a panel is opening.

## Code

- Components draw, and the `.ts` files in `src/lib/` decide.
- The first line of each file says what it owns.
- One statement a line, and no nested ternaries: SonarCloud flags them.
