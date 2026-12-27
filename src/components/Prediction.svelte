<!-- Prediction: the favourite of each category, the best accusation, and every card's odds -->
<script lang="ts">
  import { untrack } from 'svelte';
  import { oddsPages } from '../lib/pager.ts';
  import { panels } from '../lib/panels.svelte.ts';
  import { percent, prediction, type Ranking } from '../lib/prediction.svelte.ts';
  import Art from './Art.svelte';
  import Icon from './Icon.svelte';
  import Panel from './Panel.svelte';

  const { shown } = $derived(prediction);
  const open = $derived(panels.isOpen('prediction'));
  // new odds, or opened on another category: go straight there
  $effect(() => {
    if (shown || open) untrack(() => oddsPages.place());
  });

  function standing({ odds, tied }: Ranking) {
    if (tied > 1) return `${tied} tied`;
    return odds[0].chance === 1 ? 'Certain' : `${percent(odds[0].chance)} likely`;
  }
</script>

<Panel id="prediction" title="Prediction">
  <button id="info" aria-label="Show constraints" onclick={() => panels.open('constraints')}><Icon name="info" /></button>
  <div class="trio" {@attach oddsPages.area}>
    {#each shown?.rankings ?? [] as ranking (ranking.kind)}
      {const favourite = $derived(ranking.tied === 1 ? ranking.odds[0].card : null)}
      <button class="short" aria-pressed={prediction.kind === ranking.kind} onclick={() => oddsPages.go(ranking.kind)}>
        <Art card={favourite} square /><b>{favourite?.name ?? '?'}</b><small>{standing(ranking)}</small>
      </button>
    {/each}
  </div>
  <b id="pmsg">{prediction.message}</b>
  <div id="pbox" {@attach oddsPages.area}>
    <div class="strip" {@attach oddsPages.strip}>
      {#each shown?.rankings ?? [] as { kind, odds } (kind)}
        <div class="odds">
          {#each odds as { card, chance } (card.id)}
            <div class={['odd', { out: !chance }]}><span>{card.name}</span><i style:--w="{chance * 100}%"></i><b>{percent(chance)}</b></div>
          {/each}
        </div>
      {/each}
    </div>
  </div>
  <button class="btn main" onclick={() => panels.close('prediction')}>Back to game</button>
</Panel>
