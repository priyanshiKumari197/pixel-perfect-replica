import {
  DEPOSITS_2025,
  DEMO_YEAR,
  LOAN_STATUSES,
  MONTHLY_FINANCE,
  PENDING_LOANS_LAST_YEAR,
  TRANSACTION_TYPES,
  WITHDRAWALS_2025,
} from "@/data/constants";
import { monthLabel } from "./format";

export const RANGE_PRESETS = [
  { id: "month", label: "This month", short: "1M", from: "2026-12-01", to: "2026-12-31" },
  { id: "quarter", label: "Last 3 months", short: "3M", from: "2026-10-01", to: "2026-12-31" },
  { id: "half", label: "Last 6 months", short: "6M", from: "2026-07-01", to: "2026-12-31" },
  { id: "year", label: "This year", short: "1Y", from: "2026-01-01", to: "2026-12-31" },
];
export const DEFAULT_RANGE = RANGE_PRESETS[3];

export const inRange = (date, range) => {
  const day = date.slice(0, 10);
  return day >= range.from && day <= range.to;
};
export const filterByRange = (rows, range, key = "date") =>
  rows.filter((row) => inRange(row[key], range));
export const sumBy = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
export const growth = (current, previous) =>
  previous ? ((current - previous) / previous) * 100 : 0;

export const financeInRange = (range) =>
  MONTHLY_FINANCE.filter(
    (row) => row.month >= range.from.slice(0, 7) && row.month <= range.to.slice(0, 7),
  ).map((row) => ({ ...row, label: monthLabel(row.month) }));

// Last year's total for the same calendar days, pro-rating partly covered months.
export function sameDaysLastYear(monthly, range) {
  return monthly.reduce((total, value, index) => {
    const days = new Date(Date.UTC(DEMO_YEAR, index + 1, 0)).getUTCDate();
    let covered = 0;
    for (let day = 1; day <= days; day += 1) {
      const date = `${DEMO_YEAR}-${String(index + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      if (inRange(date, range)) covered += 1;
    }
    return total + (value * covered) / days;
  }, 0);
}

const settledTotal = (transactions, type) =>
  sumBy(
    transactions.filter((row) => row.type === type && row.status === "Success"),
    "amount",
  );

const monthlyTotals = (transactions, type) =>
  MONTHLY_FINANCE.map(({ month }) =>
    settledTotal(
      transactions.filter((row) => row.date.startsWith(month)),
      type,
    ),
  );

export function countActive(customers, date) {
  return customers.filter((row) => row.status === "Active" && row.registered <= date).length;
}

export function getKpis({ transactions, customers, loans }, range) {
  const rows = filterByRange(transactions, range);
  const deposits = settledTotal(rows, "Deposit");
  const withdrawals = settledTotal(rows, "Withdrawal");
  const active = countActive(customers, range.to);
  const pending = loans.filter((row) => row.status === "Pending").length;
  const yearEarlier = `${Number(range.to.slice(0, 4)) - 1}${range.to.slice(4)}`;
  return {
    deposits: {
      value: deposits,
      change: growth(deposits, sameDaysLastYear(DEPOSITS_2025, range)),
      trend: monthlyTotals(transactions, "Deposit"),
    },
    withdrawals: {
      value: withdrawals,
      change: growth(withdrawals, sameDaysLastYear(WITHDRAWALS_2025, range)),
      trend: monthlyTotals(transactions, "Withdrawal"),
    },
    customers: {
      value: active,
      change: growth(active, countActive(customers, yearEarlier)),
      trend: MONTHLY_FINANCE.map(({ month }) => countActive(customers, `${month}-31`)),
    },
    pendingLoans: { value: pending, change: growth(pending, PENDING_LOANS_LAST_YEAR) },
  };
}

export function countBy(rows, key, values) {
  return values.map((name) => ({ name, value: rows.filter((row) => row[key] === name).length }));
}

export function loanStats(loans) {
  const [pending, approved, rejected] = countBy(loans, "status", LOAN_STATUSES);
  return {
    total: loans.length,
    pending: pending.value,
    approved: approved.value,
    rejected: rejected.value,
  };
}

export function customerGrowth(customers, range) {
  return financeInRange(range).map(({ month, label }) => ({
    label,
    customers: customers.filter((row) => row.registered <= `${month}-31`).length,
  }));
}

export function transactionVolume(transactions, range) {
  return financeInRange(range).map(({ month, label }) => {
    const rows = transactions.filter(
      (row) => row.date.startsWith(month) && inRange(row.date, range),
    );
    const counts = countBy(rows, "type", TRANSACTION_TYPES);
    return { label, ...Object.fromEntries(counts.map((item) => [item.name, item.value])) };
  });
}

export function monthlyInstalment(amount, yearlyRate, months) {
  const rate = yearlyRate / 1200;
  return (amount * rate) / (1 - Math.pow(1 + rate, -months));
}
