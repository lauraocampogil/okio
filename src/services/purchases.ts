import { Platform } from 'react-native';
import Purchases, { type PurchasesPackage } from 'react-native-purchases';
import { config } from './config';
import { track } from './analytics';

/**
 * In-app subscriptions with RevenueCat (App Store and Google Play). RevenueCat checks receipts,
 * handles trials, renewals and cancellations, and tells our server through a webhook
 * (supabase/functions/revenuecat-webhook). Off on the web and when no key is set:
 * the paywall then shows its prototype note.
 */
export type PlanId = 'week' | 'month' | 'life';
/** RevenueCat package identifiers for each plan (set the same ones in the RevenueCat dashboard). */
const PACKAGE: Record<PlanId, string> = { week: '$rc_weekly', month: '$rc_monthly', life: '$rc_lifetime' };
const ENTITLEMENT = 'plus';

const key = Platform.OS === 'ios' ? config.revenuecatIos : Platform.OS === 'android' ? config.revenuecatAndroid : '';
let ready = false;

export const purchasesAvailable = () => Boolean(key);

export function initPurchases(userId: string | null) {
  if (!key || ready) return;
  try {
    Purchases.configure({ apiKey: key, appUserID: userId ?? undefined });
    ready = true;
  } catch {}
}

async function findPackage(plan: PlanId): Promise<PurchasesPackage | null> {
  const offerings = await Purchases.getOfferings();
  return offerings.current?.availablePackages.find((p) => p.identifier === PACKAGE[plan]) ?? null;
}

/** Store prices as the person will pay them (local currency), to show on the paywall. */
export async function storePrices(): Promise<Partial<Record<PlanId, string>>> {
  if (!ready) return {};
  try {
    const offerings = await Purchases.getOfferings();
    const out: Partial<Record<PlanId, string>> = {};
    for (const plan of Object.keys(PACKAGE) as PlanId[]) {
      const p = offerings.current?.availablePackages.find((x) => x.identifier === PACKAGE[plan]);
      if (p) out[plan] = p.product.priceString;
    }
    return out;
  } catch {
    return {};
  }
}

/** Buy a plan. Returns 'ok', 'cancelled', or 'error' (never throws). */
export async function buy(plan: PlanId): Promise<'ok' | 'cancelled' | 'error'> {
  if (!ready) return 'error';
  try {
    const pkg = await findPackage(plan);
    if (!pkg) return 'error';
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    const active = Boolean(customerInfo.entitlements.active[ENTITLEMENT]);
    if (active) track(plan === 'week' ? 'trial_start' : 'purchase', { plan });
    return active ? 'ok' : 'error';
  } catch (e) {
    return (e as { userCancelled?: boolean })?.userCancelled ? 'cancelled' : 'error';
  }
}

export async function restore(): Promise<boolean> {
  if (!ready) return false;
  try {
    const info = await Purchases.restorePurchases();
    const active = Boolean(info.entitlements.active[ENTITLEMENT]);
    if (active) track('purchase_restored');
    return active;
  } catch {
    return false;
  }
}

export async function hasPlus(): Promise<boolean> {
  if (!ready) return false;
  try {
    const info = await Purchases.getCustomerInfo();
    return Boolean(info.entitlements.active[ENTITLEMENT]);
  } catch {
    return false;
  }
}
