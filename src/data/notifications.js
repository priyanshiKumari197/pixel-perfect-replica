import { formatDate, inr } from "@/lib/format";

export const NOTIFICATION_CATEGORIES = [
  { id: "transactions", label: "Transaction alerts", hint: "Failed and unsettled transactions" },
  { id: "loans", label: "Loan approvals", hint: "Applications waiting for a decision" },
  { id: "customers", label: "Customer registrations", hint: "New customers added to the bank" },
  { id: "accounts", label: "Account restrictions", hint: "Frozen accounts that need a review" },
];

export function buildNotifications({ transactions, loans, customers, accounts }) {
  const failed = transactions.filter((item) => item.status === "Failed").slice(0, 2);
  const waiting = transactions.filter((item) => item.status === "Pending").length;
  const pendingLoans = loans.filter((item) => item.status === "Pending");
  const frozen = accounts.filter((item) => item.status === "Frozen").length;
  const newest = customers[0];
  return [
    ...failed.map((item) => ({
      id: `failed-${item.id}`,
      category: "transactions",
      title: `${item.type} failed`,
      body: `${item.customerName}, ${inr(item.amount)} by ${item.method}`,
      when: formatDate(item.date),
      to: "/transactions",
      search: { view: item.id },
    })),
    {
      id: "transactions-pending",
      category: "transactions",
      title: `${waiting} transactions unsettled`,
      body: "Still waiting for confirmation",
      when: "Today",
      to: "/transactions",
      search: { status: "Pending" },
    },
    {
      id: "loans-pending",
      category: "loans",
      title: `${pendingLoans.length} loans to review`,
      body: pendingLoans[0]
        ? `Latest: ${pendingLoans[0].customerName}, ${pendingLoans[0].type.toLowerCase()}`
        : "The queue is clear",
      when: "Today",
      to: "/loans",
      search: { status: "Pending" },
    },
    {
      id: `customer-${newest.id}`,
      category: "customers",
      title: "New customer registered",
      body: `${newest.name}, ${newest.accountType.toLowerCase()} account`,
      when: formatDate(newest.registered),
      to: `/customers/${newest.id}`,
      search: {},
    },
    {
      id: "accounts-frozen",
      category: "accounts",
      title: `${frozen} accounts frozen`,
      body: "Money cannot move until they are unfrozen",
      when: "Today",
      to: "/accounts",
      search: { status: "Frozen" },
    },
  ];
}
