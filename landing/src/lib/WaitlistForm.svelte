<script lang="ts">
  import { answerPrice, joinWaitlist, type JoinResult } from './waitlist';

  let { id, dark = false }: { id: string; dark?: boolean } = $props();

  let email = $state('');
  let busy = $state(false);
  let result: JoinResult | null = $state(null);

  const MESSAGES: Record<JoinResult, string> = {
    joined: "You're in. Okio is pretending to be calm about it.",
    already: "You're already on the list. Okio remembers you (he's flattered).",
    preview: 'Preview mode: the waitlist isn’t connected yet, so nothing was saved.',
    invalid: 'That email looks a bit off. Try again?',
    error: 'Something went wrong on our side. Try again in a minute.'
  };

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (busy) return;
    busy = true;
    const params = new URLSearchParams(location.search);
    result = await joinWaitlist(email, {
      source: params.get('utm_source') ?? params.get('ref') ?? undefined,
      ref: document.referrer || undefined
    });
    busy = false;
    if (result === 'joined' || result === 'already') email = '';
  }

  const done = $derived(result === 'joined' || result === 'already');
  let answered = $state(false);
  async function pay(a: 'yes' | 'maybe' | 'free') {
    answered = true;
    const params = new URLSearchParams(location.search);
    await answerPrice(a, params.get('utm_source') ?? params.get('ref') ?? undefined);
  }
</script>

<form class="form" class:dark onsubmit={submit} novalidate>
  {#if done}
    <p class="done" role="status">
      <img src="okio/icon.png" alt="" width="40" height="40" style="border-radius: 10px" />
      <span>{MESSAGES[result!]}</span>
    </p>
    {#if result === 'joined'}
      <div class="ask">
        {#if answered}
          <p class="ask-q">Thanks. That helps more than you think.</p>
        {:else}
          <p class="ask-q">One quick question: Okio Plus will cost <b>€0.96 a week</b> (€49.99 a year). Would you pay that?</p>
          <div class="ask-row">
            <button type="button" class="chip" onclick={() => pay('yes')}>Yes, I would</button>
            <button type="button" class="chip" onclick={() => pay('maybe')}>Maybe, if it works</button>
            <button type="button" class="chip" onclick={() => pay('free')}>Only if it’s free</button>
          </div>
        {/if}
      </div>
    {/if}
  {:else}
    <label class="sr" for={id}>Email</label>
    <div class="row">
      <input
        {id}
        type="email"
        inputmode="email"
        autocomplete="email"
        placeholder="you@email.com"
        bind:value={email}
        required
        aria-invalid={result === 'invalid'}
        aria-describedby="{id}-msg"
      />
      <button type="submit" disabled={busy}>{busy ? 'Joining…' : 'Join the waitlist'}</button>
    </div>
    <p id="{id}-msg" class="msg" class:bad={result === 'invalid' || result === 'error'} role="status">
      {#if result}{MESSAGES[result]}{:else}Free early access. No spam: Okio is too shy to email you twice.{/if}
    </p>
  {/if}
</form>

<style>
  .form { width: 100%; max-width: 480px; }
  .ask { margin-top: 14px; padding: 16px; border-radius: 20px; background: var(--card); text-align: left; }
  .ask-q { margin: 0 0 10px; font-size: 15px; color: var(--ink); line-height: 1.4; }
  .ask-row { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip { height: 40px; padding: 0 16px; font: 600 14px/1 var(--body); background: #fff; color: var(--ink); border: 1px solid #e9e8e6; }
  .row {
    display: flex; gap: 6px; padding: 6px; background: var(--card); border-radius: 999px;
  }
  input {
    flex: 1; min-width: 0; border: 0; background: transparent; font: 500 16px/1 var(--body);
    color: var(--ink); padding: 0 14px 0 18px; outline: none;
  }
  input::placeholder { color: var(--muted); }
  .row:focus-within { box-shadow: 0 0 0 2px var(--ink) inset; }
  button {
    border: 0; border-radius: 999px; background: var(--orange); color: #fff; height: 52px; padding: 0 24px;
    font: 800 17px/1 var(--display); cursor: pointer; white-space: nowrap; transition: transform 0.15s;
  }
  button:active { transform: scale(0.97); }
  button:disabled { opacity: 0.7; cursor: progress; }
  .msg { margin: 12px 4px 0; font-size: 14px; color: var(--muted); }
  .msg.bad { color: #c2410c; }
  .done {
    display: flex; align-items: center; gap: 12px; margin: 0; padding: 14px 18px 14px 12px;
    background: var(--card); border-radius: 24px 24px 24px 6px; font: 600 16px/1.4 var(--body); color: var(--ink);
    animation: in 0.4s ease;
  }
  .dark .row, .dark .done { background: #fff; }
  .dark .msg { color: #b9b6c0; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  @keyframes in { from { opacity: 0; } }
  @media (max-width: 420px) {
    .row { flex-direction: column; border-radius: 28px; }
    input { height: 48px; }
    button { width: 100%; }
  }
</style>
