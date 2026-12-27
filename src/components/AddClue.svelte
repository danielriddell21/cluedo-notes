<!-- Add clue: the three cards someone suggested, and who showed one or couldn't -->
<script lang="ts">
  import { clueForm } from '../lib/clue.svelte.ts';
  import { KINDS } from '../lib/editions.ts';
  import { game, nameOf } from '../lib/game.svelte.ts';
  import { panels } from '../lib/panels.svelte.ts';
  import Art from './Art.svelte';
  import Panel from './Panel.svelte';

  const { table, cards } = $derived(game);
</script>

<Panel id="clue" title="Add clue">
  <p class="lead">Someone made a suggestion. Tap each card to set it, then say who showed one.</p>
  <div class="trio">
    {#each cards as list, kind (kind)}
      {const chosen = $derived(list.find(card => card.id === clueForm.cards[kind]))}
      <div class="short">
        <Art card={chosen} square /><b>{chosen?.name ?? KINDS[kind]}</b>
        <select
          aria-label={KINDS[kind]} value={chosen ? String(chosen.id) : ''}
          onchange={e => clueForm.choose(kind, e.currentTarget.value === '' ? null : Number(e.currentTarget.value))}
        >
          <option value="">Choose</option>
          {#each list as card (card.id)}<option value={String(card.id)}>{card.name}</option>{/each}
        </select>
      </div>
    {/each}
  </div>
  {#each table.hands as _, p}
    <div class="duo">
      <b>{nameOf(table, p)}</b>
      <button class="yes" aria-pressed={clueForm.who[p] === true} disabled={!clueForm.chosen} onclick={() => clueForm.answer(p, true)}>Showed</button>
      <button class="no" aria-pressed={clueForm.who[p] === false} disabled={!clueForm.chosen} onclick={() => clueForm.answer(p, false)}>Couldn't</button>
    </div>
  {/each}
  <p class="error" role="status">{clueForm.error}</p>
  <div class="go">
    <button class="btn" onclick={() => panels.close('clue')}>Cancel</button>
    <button class="btn main" disabled={!clueForm.ready} onclick={() => clueForm.save()}>Save clue</button>
  </div>
</Panel>
