import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
  // relative links, so the app works from /cluedo-notes/ and from any other folder
  base: './',
  plugins: [svelte()],
});
