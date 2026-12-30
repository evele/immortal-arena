export const STARTING_GOLD = 750;
export const SEASON_DAYS = 90;
export const RESET_HOURS = 12;
export const BANK_RESETS = 6;

// Cap each resource independently, including the current reset's grant.
export function replenish(balance: number, allowance: number, extra = 0) {
  const available = balance + allowance + extra;
  const bank = Math.min(available, allowance * BANK_RESETS);
  return { bank, expired: available - bank };
}
