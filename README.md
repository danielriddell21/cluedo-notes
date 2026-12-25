# Cluedo Notes

A detective notes sheet for your phone, for playing the board game Cluedo. Mark what you know and it works out the rest.

**Live:** https://danielriddell21.github.io/cluedo-notes/

## Using it

Open the link in Safari on your iPhone, tap **Share → Add to Home Screen**, and it runs full screen like an app. On Android, use **Install app** in Chrome's menu. It works offline after the first load.

- **Setup:** pick an edition (UK original, UK 2016 or US Clue), 2 to 6 players, and how many cards each holds.
- **Marking:** tap a box, then the tick (has it) or cross (hasn't got it) that opens beside it. Faded boxes are worked out for you, and an orange ? means that player might have it.
- **Clues:** use **Add clue** when someone makes a suggestion, to log who showed a card and who couldn't.
- **Prediction:** ranks every suspect, weapon and room by how likely it is to be the murder card. The info button lists the constraints behind the odds.

Swipe sideways to change page, and swipe a panel down to close it. Your game is saved in your browser and never leaves your device.

## How the odds work

The solver counts every deal of the cards that fits the hand sizes, your marks and the clues, and treats each one as equally likely. With a lot of open clues the count can get too big, so it estimates from random fitting deals instead; the constraints page says when.

## Development

It's a single static page (`index.html`) with no build step. Open it locally or serve the folder with any static server. GitHub Pages serves it from the `trunk` branch root.

`node tests/solver.mjs` checks the solver against a brute-force count.

Unofficial and fan-made. Not made or endorsed by Hasbro.
