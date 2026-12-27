<!-- Case solved: the full accusation -->
<script lang="ts">
  import { game } from '../lib/game.svelte.ts';
  import { panels } from '../lib/panels.svelte.ts';
  import Art from './Art.svelte';
  import Panel from './Panel.svelte';

  const [suspect, weapon, room] = $derived(game.solved.map(x => x.name));
</script>

<Panel id="solved" title="Case solved">
  <div class="trio">
    {#each game.solved as card (card.kind)}
      <div><Art {card} /><b>{card.name}</b><small>Certain</small></div>
    {/each}
  </div>
  <p id="ans">{suspect}, with the {weapon}, in the {room}.</p>
  <p class="end">Make your accusation.</p>
  <button class="btn main" onclick={() => panels.close('solved')}>Close</button>
</Panel>
