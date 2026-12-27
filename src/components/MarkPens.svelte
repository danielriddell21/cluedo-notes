<!-- The tick and cross, which open right beside the picked box -->
<script lang="ts">
  import { game, nameOf } from '../lib/game.svelte.ts';

  let pens: HTMLElement;
  let place = $state({ below: false, left: 0, top: 0, arrow: 0 });

  const { picked, table } = $derived(game);
  const mark = $derived(picked ? table.marks[picked.card]?.[picked.player] : undefined);
  const label = $derived(picked ? `Mark ${nameOf(table, picked.player)}: ${game.cards.flat()[picked.card].name}` : 'Mark selected cell');

  $effect(() => {
    if (!picked) return;
    const box = document.querySelector('td .sel')!.getBoundingClientRect(), body = document.body.getBoundingClientRect();
    const sheet = pens.parentElement!.querySelector('.sheet')!.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = pens;
    const middle = box.left + box.width / 2, below = box.top - height - 13 < sheet.top;
    const left = Math.min(body.right - width - 8, Math.max(body.left + 8, middle - width / 2));
    place = {
      below,
      left: left - body.left,
      top: (below ? box.bottom + 13 : box.top - height - 13) - body.top,
      arrow: Math.min(width - 20, Math.max(16, middle - left - 2)),
    };
  });
</script>

<div
  id="pens" role="group" aria-label={label} hidden={!picked} bind:this={pens}
  class={{ below: place.below }} style:left="{place.left}px" style:top="{place.top}px" style:--ax="{place.arrow}px"
>
  <button class="yes" disabled={!game.canMark(true)} onclick={() => game.mark(true)}>{mark === true ? 'Clear' : '✓ Has it'}</button>
  <button class="no" disabled={!game.canMark(false)} onclick={() => game.mark(false)}>{mark === false ? 'Clear' : "✗ Hasn't"}</button>
</div>
