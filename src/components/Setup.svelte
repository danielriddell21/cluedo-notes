<!-- The setup screen: the edition and players, then the names and cards held, which slide in over the house -->
<script lang="ts">
  import { DEALT, EDITIONS, type EditionId } from '../lib/editions.ts';
  import { game } from '../lib/game.svelte.ts';
  import { swipe } from '../lib/gestures.ts';
  import House from './House.svelte';

  const editions = Object.entries(EDITIONS) as [EditionId, (typeof EDITIONS)[EditionId]][];
  const { draft, dealt, step } = $derived(game);
  const dealtNote = $derived.by(() => {
    if (dealt !== DEALT) return `${dealt} cards dealt. It must total ${DEALT}.`;
    return DEALT % draft.n ? `${DEALT} cards dealt. Hands are uneven, so check who got an extra card.` : `${DEALT} cards dealt.`;
  });
  const goTo = (to: number) => { game.step = Math.min(2, Math.max(1, to)); };
</script>

<main id="setup" hidden={game.view !== 'setup'} {@attach swipe(by => goTo(game.step + by))}>
  <div class="hero">
    <House />
    <h1>Cluedo Notes</h1>
  </div>
  <div class="form">
    <div id="steps">
      <section id="st1" class={{ off: step !== 1 }} inert={step !== 1}>
        <h2>Edition</h2>
        <div class="eds">
          {#each editions as [id, edition] (id)}
            <button aria-pressed={draft.ed === id} onclick={() => game.pickEdition(id)}>{edition.name}<small>{edition.sub}</small></button>
          {/each}
        </div>
        <h2>Players</h2>
        <div class="num">
          {#each [2, 3, 4, 5, 6] as n (n)}
            <button aria-pressed={draft.n === n} aria-label="{n} players" onclick={() => game.pickPlayers(n)}>{n}</button>
          {/each}
        </div>
        <div class="go">
          <button class="btn" hidden={!game.started} onclick={() => { game.view = 'game'; }}>Back to game</button>
          <button class="btn main" onclick={() => goTo(2)}>Next</button>
        </div>
      </section>
      <section id="st2" class={{ off: step !== 2 }} inert={step !== 2}>
        <h2>Names and cards held</h2>
        <div>
          {#each draft.hands as hand, i}
            <div class="who">
              <input maxlength="14" autocomplete="off" aria-label="Player {i + 1} name" bind:value={draft.names[i]}>
              <button aria-label="Fewer cards for player {i + 1}" onclick={() => game.changeHand(i, -1)}>−</button>
              <b>{hand}</b>
              <button aria-label="More cards for player {i + 1}" onclick={() => game.changeHand(i, 1)}>+</button>
            </div>
          {/each}
        </div>
        <div id="deal" class={{ bad: dealt !== DEALT }} role="status">{dealtNote}</div>
        <div class="go">
          <button class="btn" onclick={() => goTo(1)}>Back</button>
          <button class="btn main" disabled={dealt !== DEALT} onclick={() => game.start()}>{game.sameTable ? 'Save changes' : 'Start game'}</button>
        </div>
      </section>
    </div>
  </div>
</main>
