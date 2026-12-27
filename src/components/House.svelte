<!-- The mansion on the setup screen: a different one for each edition, with a lit window for each player -->
<script lang="ts">
  import { game } from '../lib/game.svelte.ts';

  // middle of the house first, so all the lit ones stay in view
  const SQUARE = [[312, 184], [462, 240], [462, 184], [312, 240], [530, 224], [246, 172], [530, 172], [246, 224]]
    .map(([x, y]) => ({ pane: `M${x} ${y}h26v33h-26z`, bars: `M${x + 13} ${y}v33M${x} ${y + 16}h26` }));
  const ARCHED = { pane: 'M388 146q12-18 24 0v28h-24z', bars: 'M400 134v40' };
  const WINDOWS = [...SQUARE.slice(0, 2), ARCHED, ...SQUARE.slice(2)];
</script>

<svg viewBox="0 0 800 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sky1)"/><stop offset="1" stop-color="var(--sky2)"/></linearGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></linearGradient></defs>
    <path fill="url(#sky)" d="M0 0h800v330H0z"/>
    <circle cx="560" cy="132" r="44" fill="#f4e6bd"/><circle cx="574" cy="124" r="38" fill="#e8d5a0" opacity=".5"/>
    <path fill="#fff" opacity=".13" d="M470 150q30-14 60-4 40-14 80 2 30-6 50 8H460zM150 120q30-14 60-4 30-10 60 6H140z"/>
    <path fill="var(--sky1)" opacity=".75" d="M0 262q90-52 190-26t210-14 210 8 190-14v114H0z"/>
    <g fill="#160509"><path d="M262 160h276v140H262z"/><path d="M246 166l42-46h224l42 46z"/><path d="M226 150h64v150h-64zM510 150h64v150h-64z"/><path d="M364 132h72v168h-72z"/><path d="M318 88h18v44h-18zM464 88h18v44h-18z"/></g>
    <g class="b uk" fill="#160509"><path d="M216 152l42-56 42 56zM500 152l42-56 42 56zM364 134v-6l36-42 36 42v6zM256 82h4v20h-4zM540 82h4v20h-4z"/><path fill="#33101a" opacity=".65" d="M364 132v-4l36-42v46z"/></g>
    <g class="b uk16" fill="#160509"><path d="M220 152q0-44 38-54 38 10 38 54zM504 152q0-44 38-54 38 10 38 54zM364 134q-2-12 8-18 6-30 28-34 22 4 28 34 10 6 8 18zM256 80h4v22h-4zM540 80h4v22h-4z"/><circle cx="258" cy="80" r="4"/><circle cx="542" cy="80" r="4"/><path fill="#33101a" opacity=".65" d="M364 132q-2-10 8-16 6-30 28-34v50z"/></g>
    <g class="b us" fill="#160509"><path d="M220 152v-38h14v10h16v-10h16v10h16v-10h14v38zM504 152v-38h14v10h16v-10h16v10h16v-10h14v38zM388 104V84h24v20zM384 85q16-22 32 0zM344 134l56-38 56 38v9H344z"/></g>
    <path fill="#33101a" d="M510 150h14v150h-14zM364 132h36v168h-36z" opacity=".65"/>
    <g class="b us"><path fill="#7d8fa3" d="M344 134h112v4H344zM366 143h7v157h-7zM427 143h7v157h-7zM363 143h13v4h-13zM424 143h13v4h-13zM363 295h13v5h-13zM424 295h13v5h-13z"/></g>
    <path fill="#ffcf70" d="M384 300v-46q16-24 32 0v46z"/>
    <g id="win">
      {#each WINDOWS as { pane, bars }, i}
        <path class={{ on: i < game.draft.n }} d={pane} /><path class="bar" d={bars} />
      {/each}
    </g>
    <path fill="#160509" d="M397 300v-20q-5-5-2-10 5-5 10 0 3 5-2 10v20z"/>
    <path fill="url(#beam)" d="M384 300h32l54 30H330z"/>
    <path fill="#0a0305" d="M0 300q60-10 120-2h264l-40 32H0zM416 298h264q60-8 120 2v30H456z"/>
    <g fill="#0a0305"><path d="M70 330q-6-110 26-190 32 80 26 190zM132 330q-4-70 18-124 22 54 18 124zM676 330q-6-110 26-196 32 86 26 196zM632 330q-4-64 16-112 20 48 16 112z"/></g>
</svg>
