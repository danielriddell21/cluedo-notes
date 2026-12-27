// Starts the app.
import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';
import { startPage } from './lib/page.ts';

mount(App, { target: document.getElementById('app')! });
startPage();
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {}); // without it the app still works online
  });
}
