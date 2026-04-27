export const FREE_TIER_MONTHLY_LIMIT = 10;

export const DEFAULT_FOLLOW_UP_DELAY_DAYS = 2;

export function isPaidSubscription(status: string | null | undefined): boolean {
  return status === "PAID";
}
