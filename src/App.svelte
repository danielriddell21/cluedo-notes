<!-- The two screens, and the panels that slide over the game -->
<script lang="ts">
  import AddClue from './components/AddClue.svelte';
  import Constraints from './components/Constraints.svelte';
  import Game from './components/Game.svelte';
  import Menu from './components/Menu.svelte';
  import Prediction from './components/Prediction.svelte';
  import Setup from './components/Setup.svelte';
  import Solved from './components/Solved.svelte';
  import { game } from './lib/game.svelte.ts';
  import { panels } from './lib/panels.svelte.ts';
  import { prediction } from './lib/prediction.svelte.ts';
  import { toast } from './lib/toast.svelte.ts';

  $effect.pre(() => {
    document.documentElement.dataset.ed = game.edition;
  });
  $effect(() => {
    if (game.view === 'game' && game.table) prediction.refreshSoon();
  });
</script>

<Setup />
<Game />
<div id="toast" role="status" hidden={!toast.text}>{toast.text}</div>

<div id="panels">
  <div id="dim" class={{ on: panels.any }} role="presentation" onclick={() => panels.closeTop()}></div>
  <Menu />
  <Prediction />
  <Constraints />
  <AddClue />
  <Solved />
</div>
