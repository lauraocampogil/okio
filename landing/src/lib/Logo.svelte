<script lang="ts">
  /** The Okio wordmark: "okio" with the dot of the i made of three of his scales. */
  let { size = 28, color = '#23212A', scales = '#FF7A3D' }: { size?: number; color?: string; scales?: string } = $props();
  const k = $derived(size / 150);
</script>

<span class="logo" style="font-size:{size}px; color:{color}; padding-top:{24 * k}px" aria-label="Okio" role="img">
  <span aria-hidden="true">ok<span class="i">ı<svg viewBox="0 0 92 54" style="top:{20 * k}px; width:{62 * k}px; margin-left:{-31 * k}px; fill:{scales}">
        <g transform="translate(6,10) rotate(-34 20 46) scale(0.78)"><path d="M20 2C9 8 3 18 3 29c0 9 7 15 17 15s17-6 17-15C37 18 31 8 20 2z" /></g>
        <g transform="translate(30,0) scale(0.82)"><path d="M20 2C9 8 3 18 3 29c0 9 7 15 17 15s17-6 17-15C37 18 31 8 20 2z" /></g>
        <g transform="translate(55,10) rotate(34 20 46) scale(0.78)"><path d="M20 2C9 8 3 18 3 29c0 9 7 15 17 15s17-6 17-15C37 18 31 8 20 2z" /></g>
      </svg></span>o</span>
</span>

<style>
  .logo { display: inline-block; position: relative; font-family: var(--display); font-weight: 800; line-height: 1; letter-spacing: -0.035em; }
  .i { position: relative; }
  svg { position: absolute; left: 50%; overflow: visible; }
</style>
