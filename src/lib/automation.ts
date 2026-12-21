import { BUILD_USD, MAINTENANCE_USD } from "@/data/offer";
import { dollars, number } from "@/data/workflows";

// The example assumes one month of development. Both savings and optional support
// start at handover. Only the display rounds dollars and hours.
export const MONTHS_IN_USE = 11;

export function firstYearCost(maintenance: boolean) {
  return BUILD_USD + (maintenance ? MONTHS_IN_USE * MAINTENANCE_USD : 0);
}

export function automationReturn(monthlyValue: number, maintenance = false) {
  const monthlyFee = maintenance ? MAINTENANCE_USD : 0;
  const yearCost = firstYearCost(maintenance);
  // A cash target, independent of the estimated value of staff time.
  const cashTarget = Math.ceil(yearCost / MONTHS_IN_USE);
  const yearValue = monthlyValue * MONTHS_IN_USE;
  const monthlySavings = monthlyValue - monthlyFee;
  const months = monthlySavings > 0 ? BUILD_USD / monthlySavings : Infinity;
  // Avoid reporting an extra month at an exact boundary after converting minutes to hours.
  const roundedMonths = Math.ceil(months - 1e-9);
  const balance = Math.round((yearValue - yearCost) * 100) / 100;
  const amount = Math.abs(balance) < 1 ? "less than $1" : dollars.format(Math.abs(balance));
  const payback =
    !Number.isFinite(months) ? "No payback from staff time alone." :
    months > 120 ? "Payback takes over 10 years." :
    roundedMonths === 1 ? "Pays off in the first month of use." :
    "Payback in " + number.format(roundedMonths) + " months of use.";
  const summary =
    balance > 0 && roundedMonths === MONTHS_IN_USE
      ? "Only " + amount + " of staff time remains after fees in year one. Software costing " +
        dollars.format(Math.ceil(balance / MONTHS_IN_USE)) + " a month would use up that margin." :
    balance > 0 ? "That leaves " + amount + " in staff time after fees in year one." :
    balance === 0 ? "The time saved exactly covers the first year’s fees." :
    monthlyValue < 0 ? "This would take more time than it does today." :
    "The time saved falls " + amount + " short of the first year’s fees.";
  return { monthlyFee, monthlySavings, yearCost, cashTarget, yearValue, balance, months, roundedMonths, payback, summary };
}
