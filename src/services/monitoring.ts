import * as Sentry from '@sentry/react-native';
import { config } from './config';

/** Crash and error reports (Sentry). Off when no DSN is set. No personal data is sent. */
export function initMonitoring() {
  if (!config.sentryDsn) return;
  try {
    Sentry.init({ dsn: config.sentryDsn, sendDefaultPii: false, tracesSampleRate: 0.1 });
  } catch {}
}

export function report(error: unknown) {
  if (!config.sentryDsn) return;
  try {
    Sentry.captureException(error);
  } catch {}
}
