<!-- A card's drawing: the whole card, or cropped square -->
<script lang="ts">
  import { BACK, scene } from '../lib/art.ts';
  import type { Card } from '../lib/editions.ts';
  import { game } from '../lib/game.svelte.ts';

  /** no card shows the back */
  let { card, square = false }: { card?: Pick<Card, 'kind' | 'at'> | null; square?: boolean } = $props();
  const drawing = $derived(card ? scene(card.kind, card.at, game.table.ed) : BACK);
</script>

<svg viewBox={square ? '0 8 48 48' : '0 0 48 64'} preserveAspectRatio="xMidYMid slice" aria-hidden="true">{@html drawing}</svg>
