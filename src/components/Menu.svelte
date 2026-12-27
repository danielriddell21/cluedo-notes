<!-- The menu: how to use the app, and changing or restarting the game -->
<script lang="ts">
  import { version } from '../../package.json';
  import { game } from '../lib/game.svelte.ts';
  import { buzz, CAN_BUZZ, hapticsOn, setHaptics } from '../lib/haptics.ts';
  import { pages } from '../lib/pager.ts';
  import { panels } from '../lib/panels.svelte.ts';
  import Panel from './Panel.svelte';

  let haptics = $state(hapticsOn());

  function editTable() {
    panels.close('menu');
    game.editTable();
  }
  function newGame() {
    panels.close('menu');
    game.newGame();
    pages.place();
    pages.scrollToTop();
  }
  function switchHaptics() {
    haptics = !haptics;
    setHaptics(haptics);
    buzz(15);
  }
</script>

<Panel id="menu" title="Menu">
  <ul>
    <li>Swipe left or right to change page. Swipe a panel down to close it.</li>
    <li>Tap a box, then the tick or cross beside it. Tap a marked box to clear it.</li>
    <li>Bright cells are yours. Faded cells are worked out.</li>
    <li>Orange ? means that player might have it.</li>
    <li>Add clue logs a suggestion: who showed a card, who couldn't.</li>
    <li>Prediction ranks the likeliest murder cards. Its info button lists the constraints.</li>
  </ul>
  <button class="btn main" onclick={() => panels.close('menu')}>Back to game</button>
  <button class="btn" onclick={editTable}>Edit players or edition</button>
  <button class="btn" onclick={newGame}>New game, same players</button>
  <button class="btn" hidden={!CAN_BUZZ} onclick={switchHaptics}>Haptics: {haptics ? 'on' : 'off'}</button>
  <p class="small">Unofficial fan tool. Not made by Hasbro. v{version}</p>
</Panel>
