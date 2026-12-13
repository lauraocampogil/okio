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
export type PlanId = 'year' | 'month';
/** RevenueCat package identifiers for each plan (set the same ones in the RevenueCat dashboard). */
const PACKAGE: Record<PlanId, string> = { year: '$rc_annual', month: '$rc_monthly' };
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

export type StorePrice = { total: string; perWeek: string };

/** Formats an amount in the store's currency, e.g. 0,96 €. */
function money(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

/** Store prices as the person will pay them (local currency), plus the price per week, to show on the paywall. */
export async function storePrices(): Promise<Partial<Record<PlanId, StorePrice>>> {
  if (!ready) return {};
  try {
    const offerings = await Purchases.getOfferings();
    const out: Partial<Record<PlanId, StorePrice>> = {};
    for (const plan of Object.keys(PACKAGE) as PlanId[]) {
      const p = offerings.current?.availablePackages.find((x) => x.identifier === PACKAGE[plan]);
      if (p) out[plan] = { total: p.product.priceString, perWeek: money(p.product.price / (plan === 'year' ? 52 : 4.33), p.product.currencyCode) };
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
    if (active) track(plan === 'year' ? 'trial_start' : 'purchase', { plan });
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
