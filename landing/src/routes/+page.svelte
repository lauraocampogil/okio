<script lang="ts">
  import '@fontsource/gabarito/700.css';
  import '@fontsource/gabarito/800.css';
  import '@fontsource/inter/500.css';
  import '@fontsource/inter/600.css';
  import '@fontsource/gochi-hand/400.css';
  import '../app.css';
  import { onMount } from 'svelte';
  import Okio from '$lib/Okio.svelte';
  import WaitlistForm from '$lib/WaitlistForm.svelte';
  import Logo from '$lib/Logo.svelte';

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
            const el = document.querySelector(a.getAttribute('href')!);
            if (el) { e.preventDefault(); lenis!.scrollTo(el as HTMLElement, { offset: -90 }); }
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
          gsap.fromTo(row.querySelector('.peek'), { yPercent: 80 }, { yPercent: 0, ease: 'power3.out', duration: 1, scrollTrigger: { trigger: row, start: 'top 55%' } });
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

  const heroWords = ['Practise', 'the', 'conversation', 'before', 'you', 'have', 'it.'];
  const poses = [
    { pose: 'bored', name: 'Unbothered', line: 'Default mode.' },
    { pose: 'sarcastic', name: 'Sarcastic', line: 'Has notes on your small talk.' },
    { pose: 'wow', name: 'Impressed', line: 'You asked a follow-up question.' },
    { pose: 'happy', name: 'Proud', line: 'Mission done in real life.' },
    { pose: 'sad', name: 'Disappointed', line: 'You faked the call again.' },
    { pose: 'scared', name: 'Ball mode', line: 'Someone said “we need to talk”.' },
    { pose: 'bored', name: 'Unbothered again', line: 'Back to default.' }
  ] as const;
  const worlds = [
    { name: 'Small talk savanna', what: 'Start a conversation with anyone.', bg: '#FFE3D3', fg: '#9A3412', pose: 'bored' },
    { name: 'Awkward silence jungle', what: 'Keep it going without panicking.', bg: '#DDF3D8', fg: '#2F6B2B', pose: 'sad' },
    { name: 'Interview bamboo forest', what: '“So, tell me about yourself.”', bg: '#E4EEFF', fg: '#2A4EA8', pose: 'sarcastic' },
    { name: 'Presentation volcano', what: 'Talk in front of people. Survive.', bg: '#FFE0E6', fg: '#A3264A', pose: 'scared' },
    { name: 'Persuasion mountain', what: 'Ask for what you want. Yes, the raise.', bg: '#FFF2C7', fg: '#7A5600', pose: 'wow' },
    { name: 'Networking city', what: 'Walk into a room where you know nobody.', bg: '#EDE6FF', fg: '#5434B3', pose: 'happy' }
  ] as const;
  const faq = [
    ['When does Okio launch?', 'Soon, on iPhone and Android. People on the waitlist get in first.'],
    ['Is it free?', 'You can start for free. Waitlist members get early access and a founding-member perk at launch.'],
    ['Who do I practise conversations with?', 'With AI characters in realistic situations: a first date, a job interview, a new colleague, a party. Nobody judges you, and at the end Okio reviews every message you sent.'],
    ['Is Okio therapy?', 'No. Okio is a coach for everyday social skills. If anxiety is running your life, please talk to a professional. Okio would curl into a ball too, and that’s okay.']
  ];
</script>

<svelte:head>
  <title>Okio: practise the conversation before you have it</title>
  <meta name="description" content="Rehearse real conversations with people who feel real, then get a message-by-message review from Okio, a very shy pangolin. Join the waitlist." />
  <meta property="og:title" content="Okio: practise the conversation before you have it" />
  <meta property="og:description" content="Daily practice conversations, a chess-style review of every message, and real-life missions, with a shy pangolin as your coach." />
  <meta property="og:image" content="okio/wow.webp" />
</svelte:head>

<header class="nav">
  <a class="brand" href="#top" aria-label="Okio home"><img class="app-icon" src="okio/icon.png" alt="" width="36" height="36" /><Logo size={30} /></a>
  <a class="nav-cta" href="#join">Join the waitlist</a>
</header>

<main id="top">
  <!-- HERO -->
  <section class="hero">
    <div class="wrap hero-copy">
      <h1>{#each heroWords as w, i}<span class="mask"><span class="w" class:accent={i >= 4}>{w}</span></span>{' '}{/each}</h1>
      <p class="lead">A date, an interview, a party where you know nobody. Rehearse it with people who feel real, and Okio shows you, message by message, what worked and how to say it better.</p>
      <div class="form-wrap" id="join"><WaitlistForm id="email-top" /></div>
    </div>

    <div class="wrap">
      <div class="scene">
        <span class="sun"></span>
        <svg class="hill hill-back" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 170 C 180 60 360 60 560 150 S 960 230 1200 110 V300 H0Z" /></svg>
        <svg class="hill hill-front" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 210 C 240 130 420 150 640 200 S 1000 250 1200 170 V300 H0Z" /></svg>
        <div class="okio-big"><Okio pose="bored" size={420} /></div>
        <div class="float-card fc-left">
          <p class="fc-from"><span class="dot"></span>Marta · now</p>
          <p class="fc-msg">Are you coming tonight? Everyone’s asking.</p>
          <div class="fc-actions"><span class="yes">Yes, I’ll be there</span><span class="no">Fake a cold</span></div>
        </div>
        <div class="float-card fc-right">
          <img class="app-icon" src="okio/icon.png" alt="" width="34" height="34" />
          <p><b>Okio</b><br />You started 3 conversations this week. Who even are you?</p>
        </div>
        <p class="note n-pet">pet him, he likes it</p>
      </div>
    </div>
  </section>

  <!-- PINNED STORY -->
  <section class="story">
    <div class="story-pin">
      <div class="story-card" class:after>
        <div class="story-head">
          <h2>{after ? 'This is you after a week with Okio' : 'This is you before the party'}</h2>
          <p>{after ? 'Same party. Same people. Different pangolin.' : 'Three rehearsed openers. None used.'}</p>
        </div>
        <div class="story-stage">
          <div class="bubble-stack">
            <p class="sb them">So… what do you do?</p>
            {#key after}
              <p class="sb me">{after ? 'I design apps. You look like you just got back from a trip, where was it?' : 'Yeah.'}</p>
            {/key}
          </div>
          {#key after}
            <div class="story-okio"><Okio pose={after ? 'happy' : 'scared'} size={300} pettable={false} /></div>
          {/key}
        </div>
        <div class="battery" aria-label="Social battery {battery} percent">
          <span class="b-label">Social battery</span>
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
        <p class="kicker">Two-minute techniques</p>
        <h2>Learn the move right before you use it.</h2>
        <p>Short lessons on one thing socially smooth people do without thinking. Then you try it straight away in a conversation.</p>
      </div>
      <div class="f-visual">
        <div class="peek"><Okio pose="wow" size={150} pettable={false} /></div>
        <div class="phone">
          <p class="ph-q">Someone in the queue says “long wait, huh?”. You…</p>
          <p class="ph-opt">Nod and stare at your phone</p>
          <p class="ph-opt right">“Right? Are you getting the usual?”</p>
          <p class="ph-opt">“Yes.”</p>
          <p class="ph-note">asking back = instant conversation</p>
        </div>
      </div>
    </article>

    <article class="feature flip">
      <div class="f-copy">
        <p class="kicker">Your daily conversation</p>
        <h2>Rehearse with people who feel real.</h2>
        <p>Every conversation has a start and an end. Then Okio reviews it like a chess game: brilliant, good or could be better, with the line that would have worked. What you miss comes back until it sticks.</p>
      </div>
      <div class="f-visual">
        <div class="peek"><Okio pose="sarcastic" size={150} pettable={false} /></div>
        <div class="phone chat">
          <p class="c-them"><b>Marta</b>This queue is taking forever.</p>
          <p class="c-me">Honestly. What are you getting?</p>
          <p class="c-them">Flat white. I need it to survive this meeting.</p>
          <p class="c-tip"><img src="okio/wow.webp" alt="" width="30" height="30" />✦ Brilliant. Open question, and you picked up her words.</p>
        </div>
      </div>
    </article>

    <article class="feature">
      <div class="f-copy">
        <p class="kicker">Do it for real</p>
        <h2>Tiny missions. In real life. Outside your phone.</h2>
        <p>Okio gives you a small real-world challenge and checks in afterwards. It stops feeling scary faster than you think.</p>
      </div>
      <div class="f-visual">
        <div class="peek"><Okio pose="happy" size={150} pettable={false} /></div>
        <div class="phone mission">
          <p class="m-tag">Today’s mission</p>
          <p class="m-title">Ask a barista how their day is going.</p>
          <p class="m-rule">Hiding in the bathroom doesn’t count.</p>
          <span class="m-btn">I did it</span>
        </div>
      </div>
    </article>
  </section>

  <!-- MEET OKIO -->
  <section class="meet">
    <div class="wrap">
      <p class="kicker rise">Meet your coach</p>
      <h2>{#each 'Pangolins curl into a ball when they’re scared.'.split(' ') as w}<span class="mask"><span class="w">{w}</span></span>{' '}{/each}<br /><span class="soft">Okio does it before every phone call.</span></h2>
    </div>
    <div class="pose-track">
      {#each poses as p}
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
      <p class="kicker">What you’ll learn</p>
      <h2>Six worlds. One very nervous pangolin.</h2>
    </div>
    <div class="world-track">
      {#each worlds as wd}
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
    <h2 class="rise">Questions</h2>
    {#each faq as [q, a]}
      <details class="rise"><summary>{q}</summary><p>{a}</p></details>
    {/each}
  </section>

  <!-- FINAL CTA -->
  <section class="final">
    <div class="wrap final-in">
      <div class="final-copy">
        <h2 class="rise">Your social battery is about to last longer.</h2>
        <p class="rise">Join the waitlist and get Okio before everyone else.</p>
        <WaitlistForm id="email-bottom" dark />
      </div>
      <div class="okio-final"><Okio pose="happy" size={320} /></div>
    </div>
  </section>
</main>

<footer class="foot wrap">
  <span class="brand small"><Logo size={22} /></span>
  <span>Made in Brussels by humans who also fake phone calls.</span>
  <span>© 2026 Okio</span>
</footer>
