// The demo is frozen on this day so figures, ranges and screenshots stay consistent.
export const DEMO_TODAY = "2026-12-29";
export const DEMO_YEAR = 2026;

export const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export const ACCOUNT_TYPES = ["Savings", "Current", "Business"];
export const CUSTOMER_STATUSES = ["Active", "Inactive"];
export const ACCOUNT_STATUSES = ["Active", "Dormant", "Frozen"];
export const TRANSACTION_TYPES = ["Deposit", "Withdrawal", "Transfer", "Payment"];
export const TRANSACTION_STATUSES = ["Success", "Pending", "Failed"];
export const LOAN_TYPES = ["Personal Loan", "Home Loan", "Business Loan", "Education Loan"];
export const LOAN_STATUSES = ["Pending", "Approved", "Rejected"];
export const PAYMENT_TYPES = [
  "Loan EMI",
  "Utility Bill",
  "Merchant Payment",
  "Insurance Premium",
  "Tax Payment",
  "Credit Card Bill",
];
export const PAYMENT_METHODS = {
  Deposit: ["UPI", "NEFT", "Cash", "Cheque"],
  Withdrawal: ["ATM", "Cash", "Cheque"],
  Transfer: ["IMPS", "NEFT", "UPI"],
  Payment: ["UPI", "Debit Card", "Net Banking", "Auto-debit"],
};

export const MONTHLY_FINANCE = [
  { month: "2026-01", income: 500000, expenses: 200000 },
  { month: "2026-02", income: 600000, expenses: 300000 },
  { month: "2026-03", income: 800000, expenses: 400000 },
  { month: "2026-04", income: 700000, expenses: 300000 },
  { month: "2026-05", income: 900000, expenses: 500000 },
  { month: "2026-06", income: 850000, expenses: 400000 },
  { month: "2026-07", income: 1000000, expenses: 600000 },
  { month: "2026-08", income: 950000, expenses: 450000 },
  { month: "2026-09", income: 1100000, expenses: 550000 },
  { month: "2026-10", income: 1050000, expenses: 500000 },
  { month: "2026-11", income: 1200000, expenses: 650000 },
  { month: "2026-12", income: 1300000, expenses: 700000 },
];

// Settled totals per month. 2026 drives the generated ledger; 2025 is the comparison year.
export const DEPOSITS_2026 = [
  560000, 590000, 680000, 640000, 720000, 700000, 760000, 740000, 790000, 770000, 800000, 790000,
];
export const WITHDRAWALS_2026 = [
  150000, 165000, 190000, 180000, 210000, 200000, 220000, 205000, 225000, 215000, 240000, 250000,
];
export const DEPOSITS_2025 = [
  505000, 530000, 610000, 560000, 650000, 615000, 670000, 655000, 705000, 690000, 690000, 711111,
];
export const WITHDRAWALS_2025 = [
  140000, 160000, 178000, 172000, 205000, 188000, 212000, 196000, 214000, 202000, 228000, 233900,
];
export const PENDING_LOANS_LAST_YEAR = 129;
