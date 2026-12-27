<!-- Constraints: everything behind the odds. The rules, what each player holds, the clues, and how the deals were counted -->
<script lang="ts">
  import { cardsOf, type Card } from '../lib/editions.ts';
  import { game, nameOf } from '../lib/game.svelte.ts';
  import { panels } from '../lib/panels.svelte.ts';
  import { prediction } from '../lib/prediction.svelte.ts';
  import Art from './Art.svelte';
  import Panel from './Panel.svelte';

  const { shown } = $derived(prediction);
  const cards = $derived(shown ? cardsOf(shown.table.ed).flat() : []);
  const list = (of: Card[], word: string) => of.map(card => card.name).join(` ${word} `);

  const players = $derived((shown?.table.hands ?? []).map((hand, p) => {
    const has = cards.filter(card => shown!.result.cards[card.id][p] === true);
    const open = cards.filter(card => shown!.result.cards[card.id][p] === null).length, unknown = hand - has.length;
    return { name: nameOf(shown!.table, p), has, says: unknown ? `${unknown} of ${hand} cards unknown, from ${open} possible.` : 'hand fully known.' };
  }));
  const clues = $derived((shown?.table.clues ?? []).map(({ p, cards: ids }) => {
    const known = (id: number) => shown!.result.cards[id][p];
    const has = ids.filter(id => known(id) === true).map(id => cards[id]), may = ids.filter(id => known(id) !== false).map(id => cards[id]);
    return { name: nameOf(shown!.table, p), says: has.length ? list(has, 'and') : list(may, 'or') };
  }));

  let box: HTMLElement;
  $effect(() => {
    if (panels.isOpen('constraints')) box.scrollTop = 0;
  });

  function remove(at: number) {
    game.removeClue(at);
    prediction.refresh();
  }
</script>

<Panel id="constraints" title="Constraints">
  <div id="ibox" bind:this={box}>
    <h3>Rules</h3>
    <p>1 suspect, 1 weapon and 1 room in the envelope. Every other card is in one hand.</p>
    <h3>Players</h3>
    {#each players as { name, has, says }}
      <div class="pl">
        <p><b>{name}</b>: {says}</p>
        {#if has.length}
          <div class="has">
            {#each has as card (card.id)}<span><Art {card} square />{card.name}</span>{/each}
          </div>
        {/if}
      </div>
    {/each}
    <h3>Clues</h3>
    {#each clues as { name, says }, i}
      <div class="cl"><span><b>{name}</b> has {says}</span><button aria-label="Remove clue {i + 1}" onclick={() => remove(i)}>Remove</button></div>
    {:else}
      <p>None yet. Use Add clue when someone shows a card.</p>
    {/each}
    <h3>Method</h3>
    <p>
      {#if shown?.result.exact}
        Counted all {shown.result.total.toLocaleString('en-GB')} possible deals.
      {:else}
        Too many deals to count with every clue, so odds are estimated from random fitting deals.
      {/if}
      Each is treated as equally likely.
    </p>
  </div>
  <button class="btn main" onclick={() => panels.close('constraints')}>Back to prediction</button>
</Panel>
