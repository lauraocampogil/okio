<script lang="ts">
  import { joinWaitlist, type JoinResult } from './waitlist';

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
</script>

<form class="form" class:dark onsubmit={submit} novalidate>
  {#if done}
    <p class="done" role="status">
      <img src="okio/icon.png" alt="" width="40" height="40" />
      <span>{MESSAGES[result!]}</span>
    </p>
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
    animation: in 0.4s cubic-bezier(0.3, 1.4, 0.5, 1);
  }
  .dark .row, .dark .done { background: #fff; }
  .dark .msg { color: #b9b6c0; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  @keyframes in { from { transform: scale(0.9); opacity: 0; } }
  @media (max-width: 420px) {
    .row { flex-direction: column; border-radius: 28px; }
    input { height: 48px; }
    button { width: 100%; }
  }
</style>
