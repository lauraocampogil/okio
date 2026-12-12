<script lang="ts">
  import '@fontsource/gabarito/700.css';
  import '@fontsource/gabarito/800.css';
  import '@fontsource/inter/500.css';
  import '@fontsource/inter/600.css';
  import '@fontsource/gochi-hand/400.css';
  import '../app.css';
  import Okio from '$lib/Okio.svelte';
  import WaitlistForm from '$lib/WaitlistForm.svelte';

  /** Fades a block up the first time it scrolls into view. */
  function reveal(node: HTMLElement, delay = 0) {
    node.style.setProperty('--d', `${delay}ms`);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    node.classList.add('rv', 'hidden');
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          node.classList.remove('hidden');
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(node);
    return { destroy: () => io.disconnect() };
  }

  const awkward = [
    'Rehearsed “hey” four times in my head. Said “yo”.',
    'The waiter said “enjoy your meal”. I said “you too”.',
    'Faked a phone call to escape a conversation. My phone rang.',
    'Left the party without saying bye. Called it a vibe. It was fear.'
  ];

  const poses = [
    { pose: 'bored', name: 'Unbothered', line: 'Default mode.' },
    { pose: 'sarcastic', name: 'Sarcastic', line: 'Has notes on your small talk.' },
    { pose: 'wow', name: 'Impressed', line: 'You asked a follow-up question.' },
    { pose: 'happy', name: 'Proud', line: 'Mission done in real life.' },
    { pose: 'sad', name: 'Disappointed', line: 'You faked the call again.' },
    { pose: 'scared', name: 'Ball mode', line: 'Someone said “we need to talk”.' }
  ] as const;

  const worlds = [
    ['Small talk savanna', 'Start a conversation with anyone'],
    ['Awkward silence jungle', 'Keep it going without panicking'],
    ['Interview bamboo forest', '“So, tell me about yourself”'],
    ['Presentation volcano', 'Talk in front of people, survive'],
    ['Persuasion mountain', 'Ask for what you want (yes, the raise)'],
    ['Networking city', 'Walk into a room where you know nobody']
  ];

  const faq = [
    ['When does Okio launch?', 'Soon, on iPhone and Android. People on the waitlist get in first, before anyone else.'],
    ['Is it free?', 'You can start for free. Waitlist members get early access and a founding-member perk at launch.'],
    ['Who do I practise conversations with?', 'With AI characters in realistic situations: a coffee queue, a new colleague, a party. Nobody judges you, and Okio gives you tips after every message.'],
    ['Is Okio therapy?', 'No. Okio is a coach for everyday social skills. If anxiety is running your life, please talk to a professional. Okio would curl into a ball too, and that’s okay.']
  ];
</script>

<svelte:head>
  <title>Okio: talk to people without wanting to curl into a ball</title>
  <meta name="description" content="Okio teaches you social skills in 5-minute lessons, then lets you practise real conversations before the real ones. Join the waitlist." />
  <meta property="og:title" content="Okio: social skills, one awkward moment at a time" />
  <meta property="og:description" content="5-minute lessons, practice conversations and real-life missions, with a sarcastic pangolin as your coach." />
  <meta property="og:image" content="okio/wow.webp" />
</svelte:head>

<header class="nav">
  <a class="brand" href="#top" aria-label="Okio home">
    <img src="okio/icon.png" alt="" width="36" height="36" />
    <span>okio</span>
  </a>
  <a class="nav-cta" href="#join">Join the waitlist</a>
</header>

<main id="top">
  <!-- HERO -->
  <section class="hero wrap">
    <div class="hero-copy">
      <p class="kicker">Social skills, the fun way</p>
      <h1>Talk to people without wanting to <span class="ball">curl into a ball.</span></h1>
      <p class="lead">
        Okio teaches you social skills in 5‑minute lessons, then lets you practise real conversations before the real
        ones. Small talk, awkward silences, interviews, all of it.
      </p>
      <div id="join"><WaitlistForm id="email-top" /></div>
    </div>
    <div class="hero-okio">
      <div class="stage">
        <div class="bubble b1">Hi. I’m Okio.</div>
        <div class="bubble b2">I also rehearse “hi” in my head.</div>
        <Okio pose="bored" size={420} />
        <p class="note n-hero">pet me,<br />I won’t bite <svg viewBox="0 0 60 40" aria-hidden="true"><path d="M4 6c14 2 30 10 40 26m0 0-11-3m11 3 2-11" /></svg></p>
      </div>
    </div>
  </section>

  <!-- PROBLEM -->
  <section class="problem">
    <div class="wrap narrow">
      <h2 use:reveal>Sound familiar?</h2>
      <div class="chat">
        {#each awkward as line, i}
          <p class="msg-me" use:reveal={i * 90}>{line}</p>
        {/each}
        <div class="okio-reply" use:reveal={420}>
          <img src="okio/sarcastic.webp" alt="Okio, unimpressed" width="64" height="64" />
          <p class="msg-okio">Same. That’s why I made an app about it.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- HOW IT WORKS -->
  <section class="how wrap">
    <p class="kicker" use:reveal>How it works</p>
    <h2 use:reveal>Theory in the app. Practice where it counts.</h2>
    <div class="steps">
      <article class="step" use:reveal>
        <span class="num"><svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2C9 8 3 18 3 29c0 9 7 15 17 15s17-6 17-15C37 18 31 8 20 2z" /></svg><b>1</b></span>
        <h3>Learn the move</h3>
        <p>One technique per lesson, explained like a friend would. 5 minutes, then you answer real situations.</p>
        <div class="mock">
          <p class="q">Someone in the queue says “long wait, huh?”. You…</p>
          <p class="opt">Nod and stare at your phone</p>
          <p class="opt right">“Right? Are you getting the usual?” <span>+ question</span></p>
          <p class="opt">“Yes.”</p>
        </div>
      </article>
      <article class="step" use:reveal={120}>
        <span class="num"><svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2C9 8 3 18 3 29c0 9 7 15 17 15s17-6 17-15C37 18 31 8 20 2z" /></svg><b>2</b></span>
        <h3>Practise the conversation</h3>
        <p>Chat with realistic characters before the real thing. Okio tells you what worked and what to try next.</p>
        <div class="mock chatmock">
          <p class="them"><b>Marta</b> This queue is taking forever.</p>
          <p class="me">Honestly. What are you getting?</p>
          <p class="tip"><img src="okio/wow.webp" alt="" width="28" height="28" />Open question. Look at you.</p>
        </div>
      </article>
      <article class="step" use:reveal={240}>
        <span class="num"><svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2C9 8 3 18 3 29c0 9 7 15 17 15s17-6 17-15C37 18 31 8 20 2z" /></svg><b>3</b></span>
        <h3>Do it for real</h3>
        <p>Small missions in real life, with a follow‑up from Okio afterwards. Yes, outside your phone.</p>
        <div class="mock mission">
          <p class="tag">Today’s mission</p>
          <p class="m-title">Ask a barista how their day is going.</p>
          <p class="m-rule">Hiding in the bathroom doesn’t count.</p>
          <span class="done-btn">I did it</span>
        </div>
      </article>
    </div>
  </section>

  <!-- MEET OKIO -->
  <section class="meet">
    <div class="wrap">
      <p class="kicker" use:reveal>Meet your coach</p>
      <h2 use:reveal>Pangolins curl into a ball when they’re scared.<br /><span class="soft">Okio does it before every phone call.</span></h2>
      <div class="poses">
        {#each poses as p, i}
          <figure class="pose" use:reveal={i * 70}>
            <Okio pose={p.pose} size={170} label="Okio, {p.name.toLowerCase()}" />
            <figcaption><b>{p.name}</b><span>{p.line}</span></figcaption>
          </figure>
        {/each}
      </div>
      <p class="note n-meet">tap them. they like it.</p>
    </div>
  </section>

  <!-- WORLDS -->
  <section class="worlds wrap">
    <p class="kicker" use:reveal>What you’ll learn</p>
    <h2 use:reveal>Six worlds. One very nervous pangolin.</h2>
    <ol class="world-list">
      {#each worlds as [name, what], i}
        <li use:reveal={i * 60}>
          <span class="scale"><svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2C9 8 3 18 3 29c0 9 7 15 17 15s17-6 17-15C37 18 31 8 20 2z" /></svg><b>{i + 1}</b></span>
          <span class="w-text"><b>{name}</b><span>{what}</span></span>
        </li>
      {/each}
    </ol>
  </section>

  <!-- FAQ -->
  <section class="faq wrap narrow">
    <h2 use:reveal>Questions</h2>
    {#each faq as [q, a]}
      <details use:reveal>
        <summary>{q}</summary>
        <p>{a}</p>
      </details>
    {/each}
  </section>

  <!-- FINAL CTA -->
  <section class="final">
    <div class="wrap final-in">
      <div class="final-copy">
        <h2>Your social battery is about to last longer.</h2>
        <p>Join the waitlist and get Okio before everyone else.</p>
        <WaitlistForm id="email-bottom" dark />
      </div>
      <div class="final-okio"><Okio pose="wow" size={300} /></div>
    </div>
  </section>
</main>

<footer class="foot wrap">
  <span class="brand small"><img src="okio/icon.png" alt="" width="24" height="24" />okio</span>
  <span>Made in Brussels by humans who also fake phone calls.</span>
  <span>© 2026 Okio</span>
</footer>
