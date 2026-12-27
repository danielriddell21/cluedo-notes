<!-- The players' names above the sheet, with how many of their cards are known. It stays still while the pages slide under it -->
<script lang="ts">
  import { PAGES } from '../lib/editions.ts';
  import { game, nameOf } from '../lib/game.svelte.ts';

  const { table, result } = $derived(game);
  const known = (player: number) => result?.cards.filter(row => row[player] === true).length ?? 0;
</script>

<table id="hd" class={{ many: table.n > 4 }}>
  <thead>
    <tr>
      <th>{PAGES[game.tab]}</th>
      {#each table.hands as hand, player}
        <th><span>{nameOf(table, player)}</span><small>{known(player)}/{hand}</small></th>
      {/each}
    </tr>
  </thead>
</table>
