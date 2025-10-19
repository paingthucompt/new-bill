import { endOfMonth, parseISO, startOfMonth } from "date-fns";

export function getPeriodRange(period: string) {
  const date = parseISO(`${period}-01`);
  return {
    start: startOfMonth(date),
    end: endOfMonth(date),
  };
}

export function getCurrentPeriod() {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  return `${now.getFullYear()}-${month}`;
}
