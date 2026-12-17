<script lang="ts">
  import '@fontsource/gabarito/700.css';
  import '@fontsource/gabarito/800.css';
  import '@fontsource/inter/500.css';
  import '@fontsource/inter/600.css';
  import '@fontsource/gochi-hand/400.css';
  import '../app.css';
  import { onMount } from 'svelte';
  import { base } from '$app/paths';
  import Okio from '$lib/Okio.svelte';
  import WaitlistForm from '$lib/WaitlistForm.svelte';
  import Logo from '$lib/Logo.svelte';
  import { copy, type Lang } from '$lib/copy';

  let { lang }: { lang: Lang } = $props();
  let langOpen = $state(false);
  let langMenu: HTMLDivElement | undefined = $state();
  onMount(() => {
    const close = (e: MouseEvent) => { if (langMenu && !langMenu.contains(e.target as Node)) langOpen = false; };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') langOpen = false; };
    document.addEventListener('click', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', esc); };
  });
  const t = $derived(copy[lang]);
  onMount(() => { document.documentElement.lang = t.htmlLang; });
  function focusJoin() {
    const wrap = document.querySelector('#join');
    const input = wrap?.querySelector('input');
    input?.focus({ preventScroll: true });
    wrap?.classList.remove('focus-glow');
    void (wrap as HTMLElement | null)?.offsetWidth;
    wrap?.classList.add('focus-glow');
  }

  /* the scroll story: a value from 0 (before Okio) to 1 (after), driven by the scroll */
  let story = $state(0);
  const after = $derived(story > 0.5);
  const battery = $derived(Math.round(12 + Math.min(1, Math.max(0, (story - 0.15) / 0.7)) * 88));

  onMount(() => {
    let cleanup = () => {};
    (async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('lenis')
      ]);
      gsap.registerPlugin(ScrollTrigger);
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

      // smooth, weighted scrolling
      let lenis: InstanceType<typeof Lenis> | null = null;
      if (!reduce) {
        lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((t) => lenis!.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
        document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
          a.addEventListener('click', (e) => {
            const href = a.getAttribute('href')!;
            const el = document.querySelector(href);
            if (!el) return;
            e.preventDefault();
            if (href === '#join') {
              // the whole hero in view (title, text and form), then the email box lights up
              lenis!.scrollTo(0, { duration: 1.1, onComplete: () => focusJoin() });
            } else lenis!.scrollTo(el as HTMLElement, { offset: -90 });
          })
        );
      }

      const ctx = gsap.context(() => {
        if (reduce) { story = 1; return; }

        // hero: words rise in, then the scene card grows from below
        gsap.from('.hero h1 .w', { yPercent: 110, opacity: 0, duration: 0.9, ease: 'power4.out', stagger: 0.06 });
        gsap.from('.hero .lead, .hero .form-wrap', { y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', delay: 0.45, stagger: 0.1 });
        gsap.from('.scene', { y: 80, opacity: 0, duration: 1.2, ease: 'power3.out', delay: 0.3 });
        gsap.from('.float-card', { y: 24, opacity: 0, duration: 0.8, ease: 'power2.out', delay: 1.1, stagger: 0.2 });

        // hero parallax: hills at different depths, Okio and the cards drift
        const heroST = () => ({ trigger: '.scene', start: 'top 80%', end: 'bottom top', scrub: true });
        gsap.to('.hill-back', { yPercent: -10, scrollTrigger: heroST() });
        gsap.to('.hill-front', { yPercent: 12, scrollTrigger: heroST() });
        gsap.to('.scene .okio-big', { yPercent: -14, scrollTrigger: heroST() });
        gsap.to('.fc-left', { y: -90, scrollTrigger: heroST() });
        gsap.to('.fc-right', { y: -140, scrollTrigger: heroST() });
        gsap.to('.sun', { y: 80, scrollTrigger: heroST() });

        // the pinned story: before Okio, then after
        ScrollTrigger.create({
          trigger: '.story', start: 'top top', end: '+=180%', pin: '.story-pin', scrub: true,
          onUpdate: (s) => (story = s.progress)
        });

        // feature rows: the visual slides and tilts in, the copy follows, Okio peeks out
        gsap.utils.toArray<HTMLElement>('.feature').forEach((row) => {
          const left = row.classList.contains('flip');
          gsap.from(row.querySelector('.phone'), {
            x: left ? -80 : 80, opacity: 0, ease: 'power3.out', duration: 1.1,
            scrollTrigger: { trigger: row, start: 'top 75%' }
          });
          gsap.from(row.querySelectorAll('.f-copy > *'), {
            y: 40, opacity: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out',
            scrollTrigger: { trigger: row, start: 'top 70%' }
          });
          gsap.to(row.querySelector('.f-visual'), { y: -60, ease: 'none', scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: true } });
          gsap.fromTo(row.querySelector('.peek-in'), { yPercent: 105 }, { yPercent: 0, ease: 'power2.out', duration: 0.9, delay: 0.45, scrollTrigger: { trigger: row.querySelector('.phone'), start: 'top 70%' } });
        });

        // the row of Okios slides sideways as you scroll
        gsap.fromTo('.pose-track', { xPercent: 4 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.meet', start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.from('.meet h2 .w', { yPercent: 100, opacity: 0, stagger: 0.04, duration: 0.8, ease: 'power4.out', scrollTrigger: { trigger: '.meet', start: 'top 70%' } });

        // worlds: a pinned horizontal ride
        const track = document.querySelector<HTMLElement>('.world-track')!;
        const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 48);
        gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: '.worlds', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true }
        });

        // titles and blocks everywhere rise in
        gsap.utils.toArray<HTMLElement>('.rise').forEach((el) =>
          gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
        );

        // final: Okio jumps in
        gsap.from('.okio-final', { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.final', start: 'top 70%' } });
      });

      cleanup = () => { ctx.revert(); lenis?.destroy(); };
    })();
    return () => cleanup();
  });

</script>

<svelte:head>
  <title>{t.title}</title>
  <meta name="description" content={t.description} />
  <meta property="og:title" content={t.title} />
  <meta property="og:description" content={t.ogDescription} />
  <meta property="og:image" content="{base}/okio/wow.webp" />
  <link rel="alternate" hreflang="es" href="{base}/" />
  <link rel="alternate" hreflang="en" href="{base}/en" />
</svelte:head>

<header class="nav">
  <a class="brand" href="#top" aria-label={t.home}><img class="app-icon" src="{base}/okio/icon.png" alt="" width="36" height="36" /><Logo size={30} /></a>
  <div class="nav-right">
    <div class="lang-menu" bind:this={langMenu}>
      <button type="button" class="lang-btn" aria-haspopup="listbox" aria-expanded={langOpen} onclick={() => (langOpen = !langOpen)} aria-label={lang === 'es' ? 'Idioma' : 'Language'}>
        {lang === 'es' ? 'ES' : 'EN'}
        <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </button>
      <ul class="lang-list" class:open={langOpen} role="listbox">
        <li><a href="{base}/" hreflang="es" aria-current={lang === 'es'}>Español</a></li>
        <li><a href="{base}/en" hreflang="en" aria-current={lang === 'en'}>English</a></li>
      </ul>
    </div>
    <a class="nav-cta" href="#join">{t.join}</a>
  </div>
</header>

<main id="top">
  <!-- HERO -->
  <section class="hero">
    <div class="wrap hero-copy">
      <p class="kicker hero-kicker">{t.heroKicker}</p>
      <h1>{#each t.heroWords as w, i}<span class="mask"><span class="w" class:accent={i >= t.accentFrom}>{w}</span></span>{' '}{/each}</h1>
      <p class="lead">{t.lead}</p>
      <div class="form-wrap" id="join"><WaitlistForm id="email-top" {lang} /></div>
      <ul class="outcomes">{#each t.outcomes as o}<li>{o}</li>{/each}</ul>
    </div>

    <div class="wrap">
      <div class="scene">
        <span class="sun"></span>
        <svg class="hill hill-back" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 170 C 180 60 360 60 560 150 S 960 230 1200 110 V300 H0Z" /></svg>
        <svg class="hill hill-front" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 210 C 240 130 420 150 640 200 S 1000 250 1200 170 V300 H0Z" /></svg>
        <div class="okio-big"><Okio pose="bored" size={420} /></div>
        <div class="float-card fc-left">
          <p class="fc-from"><span class="dot"></span>{t.fcFrom}</p>
          <p class="fc-msg">{t.fcMsg}</p>
          <div class="fc-actions"><span class="yes">{t.fcYes}</span><span class="no">{t.fcNo}</span></div>
        </div>
        <div class="float-card fc-right">
          <img class="app-icon" src="{base}/okio/icon.png" alt="" width="34" height="34" />
          <p><b>Okio</b><br />{t.fcOkio}</p>
        </div>
        <p class="note n-pet">{t.pet}</p>
      </div>
    </div>
  </section>

  <!-- PINNED STORY -->
  <section class="story">
    <div class="story-pin">
      <div class="story-card" class:after>
        <div class="story-head">
          <h2>{after ? t.storyAfter : t.storyBefore}</h2>
          <p>{after ? t.storyAfterSub : t.storyBeforeSub}</p>
        </div>
        <div class="story-stage">
          <div class="bubble-stack">
            <p class="sb them">{t.storyThem}</p>
            {#key after}
              <p class="sb me">{after ? t.storyMeAfter : t.storyMeBefore}</p>
            {/key}
          </div>
          {#key after}
            <div class="story-okio"><Okio pose={after ? 'happy' : 'scared'} size={300} pettable={false} /></div>
          {/key}
        </div>
        <div class="battery" aria-label={t.batteryAria(battery)}>
          <span class="b-label">{t.battery}</span>
          <span class="b-bar"><span style="width:{battery}%"></span></span>
          <span class="b-num">{battery}%</span>
        </div>
      </div>
    </div>
  </section>

  <!-- FEATURES -->
  <section class="features wrap">
    <article class="feature">
      <div class="f-copy">
        <p class="kicker">{t.f1.kicker}</p>
        <h2>{t.f1.title}</h2>
        <p>{t.f1.body}</p>
      </div>
      <div class="f-visual">
        <div class="peek" aria-hidden="true"><div class="peek-in"><Okio pose="wow" size={150} pettable={false} /></div></div>
        <div class="phone">
          <p class="ph-q">{t.f1.q}</p>
          <p class="ph-opt">{t.f1.opts[0]}</p>
          <p class="ph-opt right">{t.f1.opts[1]}</p>
          <p class="ph-opt">{t.f1.opts[2]}</p>
          <p class="ph-note">{t.f1.note}</p>
        </div>
      </div>
    </article>

    <article class="feature flip">
      <div class="f-copy">
        <p class="kicker">{t.f2.kicker}</p>
        <h2>{t.f2.title}</h2>
        <p>{t.f2.body}</p>
      </div>
      <div class="f-visual">
        <div class="peek" aria-hidden="true"><div class="peek-in"><Okio pose="sarcastic" size={150} pettable={false} /></div></div>
        <div class="phone chat">
          <p class="c-them"><b>Marta</b>{t.f2.them1}</p>
          <p class="c-me">{t.f2.me}</p>
          <p class="c-them">{t.f2.them2}</p>
          <p class="c-tip"><img src="{base}/okio/wow.webp" alt="" width="30" height="30" />{t.f2.tip}</p>
        </div>
      </div>
    </article>

    <article class="feature">
      <div class="f-copy">
        <p class="kicker">{t.f3.kicker}</p>
        <h2>{t.f3.title}</h2>
        <p>{t.f3.body}</p>
      </div>
      <div class="f-visual">
        <div class="peek" aria-hidden="true"><div class="peek-in"><Okio pose="happy" size={150} pettable={false} /></div></div>
        <div class="phone mission">
          <p class="m-tag">{t.f3.tag}</p>
          <p class="m-title">{t.f3.mission}</p>
          <p class="m-rule">{t.f3.rule}</p>
          <span class="m-btn">{t.f3.btn}</span>
        </div>
      </div>
    </article>
  </section>

  <!-- MEET OKIO -->
  <section class="meet">
    <div class="wrap">
      <p class="kicker rise">{t.meetKicker}</p>
      <h2>{#each t.meetTitle.split(' ') as w}<span class="mask"><span class="w">{w}</span></span>{' '}{/each}<br /><span class="soft">{t.meetSoft}</span></h2>
    </div>
    <div class="pose-track">
      {#each t.poses as p}
        <figure class="pose">
          <Okio pose={p.pose} size={200} label="Okio, {p.name.toLowerCase()}" />
          <figcaption><b>{p.name}</b><span>{p.line}</span></figcaption>
        </figure>
      {/each}
    </div>
  </section>

  <!-- WORLDS: pinned horizontal ride -->
  <section class="worlds">
    <div class="worlds-head wrap">
      <p class="kicker">{t.worldsKicker}</p>
      <h2>{t.worldsTitle}</h2>
    </div>
    <div class="world-track">
      {#each t.worlds as wd}
        <article class="world" style="--bg:{wd.bg}; --fg:{wd.fg}">
          <h3>{wd.name}</h3>
          <p>{wd.what}</p>
          <div class="w-okio"><Okio pose={wd.pose} size={190} pettable={false} /></div>
        </article>
      {/each}
    </div>
  </section>

  <!-- FAQ -->
  <section class="faq wrap narrow">
    <h2 class="rise">{t.faqTitle}</h2>
    {#each t.faq as [q, a]}
      <details class="rise"><summary>{q}</summary><p>{a}</p></details>
    {/each}
  </section>

  <!-- FINAL CTA -->
  <section class="final">
    <div class="wrap final-in">
      <div class="final-copy">
        <h2 class="rise">{t.finalTitle}</h2>
        <p class="rise">{t.finalSub}</p>
        <WaitlistForm id="email-bottom" dark {lang} />
      </div>
      <div class="okio-final"><Okio pose="happy" size={320} /></div>
    </div>
  </section>
</main>

<footer class="foot wrap">
  <span class="brand small"><Logo size={22} /></span>
  <span>{t.foot}</span>
  <span>© 2026 Okio</span>
</footer>
