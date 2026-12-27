<!-- The game screen: the buttons, a tab for each category, and its page of the notes sheet -->
<script lang="ts">
  import { clueForm } from '../lib/clue.svelte.ts';
  import { KINDS } from '../lib/editions.ts';
  import { game } from '../lib/game.svelte.ts';
  import { pages } from '../lib/pager.ts';
  import { panels } from '../lib/panels.svelte.ts';
  import { prediction } from '../lib/prediction.svelte.ts';
  import Art from './Art.svelte';
  import Icon from './Icon.svelte';
  import MarkPens from './MarkPens.svelte';
  import Page from './Page.svelte';
  import PlayerRow from './PlayerRow.svelte';
</script>

<main id="game" hidden={game.view !== 'game'}>
  <div class="top">
    <button class="btn main" id="pred" onclick={() => prediction.open()}><Icon name="search" />Prediction</button>
    <button class="btn" onclick={() => clueForm.open()}>Add clue</button>
    <button class="btn ico" aria-label="Undo" disabled={!game.table.hist.length} onclick={() => game.undo()}><Icon name="undo" /></button>
    <button class="btn ico" aria-label="Menu" onclick={() => panels.open('menu')}><Icon name="menu" /></button>
  </div>
  <div id="file" role="tablist">
    {#each game.verdicts as { kind, at, left, name } (kind)}
      <button role="tab" class={{ got: name }} aria-selected={game.tab === kind} onclick={() => pages.go(kind)}>
        <i><Art card={name ? { kind, at } : null} /></i>
        <span><b>{name || KINDS[kind]}</b><small hidden={!!name}>{left} left</small></span>
      </button>
    {/each}
  </div>
  <PlayerRow />
  <div class="sheet" id="sheet" {@attach pages.area}>
    <div class="strip" {@attach pages.strip}>
      {#each game.cards as cards, kind (kind)}
        <div class="pane" onscroll={() => game.unpick()}><Page {cards} /></div>
      {/each}
    </div>
  </div>
  <MarkPens />
</main>
