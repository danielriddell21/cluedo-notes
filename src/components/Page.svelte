<!-- One category's page of the sheet: a row for each card, a box for each player -->
<script lang="ts">
  import type { Card } from '../lib/editions.ts';
  import { game } from '../lib/game.svelte.ts';
  import Art from './Art.svelte';
  import Box from './Box.svelte';

  let { cards }: { cards: Card[] } = $props();
  const { table, result } = $derived(game);
  const isMurder = (card: Card) => result?.cards[card.id][table.n] === true;
  const isHeld = (card: Card) => result?.cards[card.id].slice(0, table.n).includes(true);
</script>

<table class={[cards.length > 6 ? 'nine' : 'six', { many: table.n > 4 }]}>
  <tbody>
    {#each cards as card (card.id)}
      {const murder = $derived(isMurder(card))}
      <tr class={{ murder, held: !murder && isHeld(card) }}>
        <th scope="row"><span><Art {card} square /><span>{card.name}<small hidden={!murder}>Murder card</small></span></span></th>
        {#each table.hands as _, player}
          <td><Box {card} {player} /></td>
        {/each}
      </tr>
    {/each}
  </tbody>
</table>
