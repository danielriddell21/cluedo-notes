<!-- The line icons on the buttons -->
<script lang="ts">
  const ICONS = {
    search: { width: 2.6, path: 'M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0M15.5 15.5L22 22' },
    undo: { width: 2.4, path: 'M8 4L3 9l5 5M3 9h11a6 6 0 0 1 0 12h-4' },
    menu: { width: 2.6, path: 'M4 6h16M4 12h16M4 18h16' },
    info: { width: 2.2, path: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M12 11v6M12 7v.1' },
  };
  let { name }: { name: keyof typeof ICONS } = $props();
  const { width, path } = $derived(ICONS[name]);
</script>

<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={width} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={path} /></svg>
