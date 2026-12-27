<!-- One box on the sheet: whether a player has a card. Bright is marked by hand, faded is worked out -->
<script lang="ts">
  import type { Card } from '../lib/editions.ts';
  import { game, nameOf } from '../lib/game.svelte.ts';

  let { card, player }: { card: Card; player: number } = $props();

  const LOOKS = {
    yes: { sign: '✓', says: 'has it' },
    no: { sign: '✗', says: 'does not have it' },
    maybe: { sign: '?', says: 'might have it' },
    blank: { sign: '', says: 'unknown' },
  };
  const row = $derived(game.table.marks[card.id] ?? {});
  const mine = $derived(row[player] !== undefined);
  const has = $derived(row[player] ?? game.result?.cards[card.id][player] ?? null);
  const look = $derived.by(() => {
    if (has !== null) return has ? 'yes' : 'no';
    return Object.values(row).includes(false) ? 'maybe' : 'blank';
  });
  const picked = $derived(game.picked?.card === card.id && game.picked.player === player);
</script>

<button
  class={[look, { auto: has !== null && !mine, sel: picked }]} aria-pressed={picked}
  aria-label="{nameOf(game.table, player)}, {card.name}: {LOOKS[look].says}" onclick={() => game.pick(card.id, player)}
>{LOOKS[look].sign}</button>
