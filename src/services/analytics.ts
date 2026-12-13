import PostHog from 'posthog-react-native';
import { config } from './config';

/**
 * Product analytics (PostHog, EU cloud). Answers: how many people install, finish onboarding,
 * start a trial, pay, cancel, and where they drop off. No names, no notes, nothing typed by the person.
 * Off when no key is set, and when the person turns it off in Ajustes.
 */
const client = config.posthogKey ? new PostHog(config.posthogKey, { host: config.posthogHost, captureAppLifecycleEvents: true }) : null;

export type Event =
  | 'app_open'
  | 'onboarding_step'
  | 'onboarding_done'
  | 'paywall_view'
  | 'paywall_plan'
  | 'trial_start'
  | 'purchase'
  | 'purchase_restored'
  | 'paywall_skip'
  | 'lesson_start'
  | 'lesson_done'
  | 'lesson_quit'
  | 'mission_done'
  | 'dare_done'
  | 'chest_open'
  | 'outfit_buy'
  | 'decor_buy'
  | 'practice_done'
  | 'talk_open'
  | 'talk_choice'
  | 'practice_pick'
  | 'signed_in'
  | 'people_waitlist'
  | 'okio_care'
  | 'account_deleted';

export function track(event: Event, props?: Record<string, string | number | boolean>) {
  try {
    client?.capture(event, props);
  } catch {}
}

export function identify(userId: string) {
  try {
    client?.identify(userId);
  } catch {}
}

export function setAnalyticsEnabled(on: boolean) {
  try {
    if (on) client?.optIn();
    else client?.optOut();
  } catch {}
}
