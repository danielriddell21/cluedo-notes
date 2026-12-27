<!-- A panel that slides up from the bottom. It is always on the page, waiting just below the screen -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { dragDown, letGo } from '../lib/gestures.ts';
  import { panels, type PanelId } from '../lib/panels.svelte.ts';

  let { id, title, children }: { id: PanelId; title: string; children: Snippet } = $props();
  let panel: HTMLElement;
  const open = $derived(panels.isOpen(id));

  // a drag leaves its own position on the panel: opening and closing start from the stylesheet's
  $effect(() => {
    if (open) panel.focus({ preventScroll: true });
    letGo(panel);
  });
</script>

<dialog id="{id}-panel" tabindex="-1" aria-labelledby="{id}-title" {open} bind:this={panel} {@attach dragDown(() => panels.close(id))}>
  <div class="grab"><h2 id="{id}-title">{title}</h2></div>
  {@render children()}
</dialog>
