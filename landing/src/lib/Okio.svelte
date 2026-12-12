<script lang="ts">
  /**
   * Okio, alive: he breathes, blinks on his own, and when you tap or stroke him he pops,
   * switches to his happy pose and lets out a few hearts.
   */
  import { onMount } from 'svelte';

  type Pose = 'bored' | 'happy' | 'sad' | 'sarcastic' | 'scared' | 'wow';

  let {
    pose = 'bored',
    size = 320,
    pettable = true,
    label = 'Okio, the pangolin'
  }: { pose?: Pose; size?: number; pettable?: boolean; label?: string } = $props();

  let blinking = $state(false);
  let fidget = $state('');
  let happy = $state(false);
  let popKey = $state(0);
  let hearts: { id: number; x: number; d: number }[] = $state([]);
  let heartId = 0;
  let happyTimer: ReturnType<typeof setTimeout>;

  const shown = $derived<Pose>(happy ? 'happy' : pose);
  const canBlink = $derived(shown !== 'happy');

  onMount(() => {
    let t: ReturnType<typeof setTimeout>;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const loop = () => {
      t = setTimeout(() => {
        blinking = true;
        setTimeout(() => (blinking = false), 130);
        // now and then a double blink, like a real face
        if (Math.random() < 0.25) setTimeout(() => { blinking = true; setTimeout(() => (blinking = false), 110); }, 260);
        loop();
      }, 2400 + Math.random() * 3200);
    };
    if (!reduce) loop();
    // now and then a little hop or a head tilt, so he never looks frozen
    let f: ReturnType<typeof setTimeout>;
    const fid = () => {
      f = setTimeout(() => {
        fidget = Math.random() < 0.5 ? 'hop' : 'tilt';
        setTimeout(() => (fidget = ''), 900);
        fid();
      }, 3800 + Math.random() * 4200);
    };
    if (!reduce) fid();
    // load every frame up front so the first blink doesn't flash
    for (const p of ['bored', 'happy', 'sad', 'sarcastic', 'scared', 'wow']) {
      new Image().src = `okio/${p}.webp`;
      if (p !== 'happy') new Image().src = `okio/${p}-blink.webp`;
    }
    return () => { clearTimeout(t); clearTimeout(f); clearTimeout(happyTimer); };
  });

  function cheer() {
    if (!pettable) return;
    happy = true;
    popKey++;
    for (let i = 0; i < 3; i++) {
      const id = ++heartId;
      hearts = [...hearts, { id, x: 30 + Math.random() * 40, d: i * 90 }];
      setTimeout(() => (hearts = hearts.filter((h) => h.id !== id)), 1300 + i * 90);
    }
    clearTimeout(happyTimer);
    happyTimer = setTimeout(() => (happy = false), 1400);
  }

  // a stroke across him counts as petting too
  let startX = 0;
  function down(e: PointerEvent) { startX = e.clientX; }
  function move(e: PointerEvent) {
    if (e.buttons && Math.abs(e.clientX - startX) > 40) { startX = e.clientX; cheer(); }
  }
</script>

<button
  class="okio"
  class:pettable
  style="--s: {size}px"
  aria-label={pettable ? `${label}. Tap to pet him.` : label}
  onclick={cheer}
  onpointerdown={down}
  onpointermove={move}
  tabindex={pettable ? 0 : -1}
>
  <span class="breath"><span class="fidget {fidget}">
    {#key popKey}
      <span class="pop" class:go={popKey > 0}>
        <img src="okio/{shown}.webp" alt="" draggable="false" width={size} height={size} />
        {#if canBlink}
          <img class="blink" class:on={blinking} src="okio/{shown}-blink.webp" alt="" draggable="false" width={size} height={size} />
        {/if}
      </span>
    {/key}
  </span></span>
  {#each hearts as h (h.id)}
    <svg class="heart" style="left:{h.x}%; animation-delay:{h.d}ms" viewBox="0 0 24 22" aria-hidden="true">
      <path d="M12 21s-8.5-5.4-10.6-10.2C-.3 6.6 2.4 1.5 7 1.5c2.3 0 3.9 1.2 5 2.9 1.1-1.7 2.7-2.9 5-2.9 4.6 0 7.3 5.1 5.6 9.3C20.5 15.6 12 21 12 21z" />
    </svg>
  {/each}
</button>

<style>
  .okio {
    all: unset;
    position: relative;
    display: block;
    width: var(--s);
    height: var(--s);
    max-width: 100%;
    aspect-ratio: 1;
    -webkit-tap-highlight-color: transparent;
    touch-action: pan-y;
  }
  .pettable { cursor: grab; }
  .okio:focus-visible { outline: 3px solid var(--orange); outline-offset: 6px; border-radius: 32px; }
  .breath, .pop, .fidget { position: absolute; inset: 0; display: block; transform-origin: 50% 97%; }
  .breath { animation: breathe 3.2s ease-in-out infinite; }
  .fidget.hop { animation: hop 0.85s cubic-bezier(0.3, 1.2, 0.5, 1); }
  .fidget.tilt { animation: tilt 0.9s ease-in-out; }
  @keyframes hop {
    0% { transform: scale(1, 1); }
    18% { transform: scale(1.06, 0.92); }
    40% { transform: scale(0.96, 1.05) translateY(-7%); }
    62% { transform: scale(1.04, 0.95) translateY(0); }
    80% { transform: scale(0.99, 1.01); }
    100% { transform: scale(1, 1); }
  }
  @keyframes tilt {
    0%, 100% { transform: rotate(0); }
    35% { transform: rotate(-4deg); }
    70% { transform: rotate(2deg); }
  }
  .pop.go { animation: pop 0.55s cubic-bezier(0.3, 1.5, 0.5, 1); }
  img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; user-select: none; pointer-events: none; }
  .blink { opacity: 0; }
  .blink.on { opacity: 1; }
  .heart {
    position: absolute; top: 22%; width: 13%; fill: #ff5a3c; stroke: #fff; stroke-width: 2;
    opacity: 0; animation: float 1.2s ease-out forwards; pointer-events: none;
  }
  @keyframes breathe {
    0%, 100% { transform: scale(1, 1); }
    50% { transform: scale(0.992, 1.018); }
  }
  @keyframes pop {
    0% { transform: scale(1.08, 0.9); }
    45% { transform: scale(0.96, 1.06) translateY(-4%); }
    100% { transform: scale(1, 1); }
  }
  @keyframes float {
    0% { opacity: 0; transform: translateY(0) scale(0.5); }
    20% { opacity: 1; transform: translateY(-20%) scale(1); }
    100% { opacity: 0; transform: translateY(-160%) scale(0.9) rotate(-12deg); }
  }
  @media (prefers-reduced-motion: reduce) {
    .breath, .pop.go, .heart, .fidget { animation: none; }
  }
</style>
