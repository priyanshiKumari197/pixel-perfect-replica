import { describe, expect, it } from "vitest";
import { seedAccounts, seedCustomers, seedLoans, seedTransactions } from "@/data/seed";
import { toCsv } from "@/lib/csv";
import { countBy, DEFAULT_RANGE, getKpis, loanStats, RANGE_PRESETS } from "@/lib/finance";
import { percent } from "@/lib/format";
import { queryRecords } from "@/lib/records";
import { validateCustomer, validateTransaction } from "@/lib/validation";

const data = { transactions: seedTransactions, customers: seedCustomers, loans: seedLoans };

describe("dashboard figures", () => {
  it("match the brief for the full year", () => {
    const kpis = getKpis(data, DEFAULT_RANGE);
    expect(kpis.deposits.value).toBe(8540000);
    expect(percent(kpis.deposits.change)).toBe("+12.5%");
    expect(kpis.withdrawals.value).toBe(2450000);
    expect(percent(kpis.withdrawals.change)).toBe("+5.2%");
    expect(kpis.customers.value).toBe(2450);
    expect(percent(kpis.customers.change)).toBe("+8.4%");
    expect(kpis.pendingLoans.value).toBe(125);
    expect(percent(kpis.pendingLoans.change)).toBe("-3.1%");
  });

  it("follow the date range", () => {
    expect(getKpis(data, RANGE_PRESETS[0]).deposits.value).toBe(790000);
  });

  it("split accounts 50/30/20", () => {
    const shares = countBy(seedCustomers, "accountType", ["Savings", "Current", "Business"]);
    expect(shares.map((item) => item.value / seedCustomers.length)).toEqual([0.5, 0.3, 0.2]);
  });

  it("loan outcomes add up to all applications", () => {
    const { total, approved, pending, rejected } = loanStats(seedLoans);
    expect(approved + pending + rejected).toBe(total);
  });

  it("only contains positive amounts and unique customer emails", () => {
    expect(seedTransactions.every((row) => row.amount > 0)).toBe(true);
    expect(new Set(seedCustomers.map((row) => row.email)).size).toBe(seedCustomers.length);
  });
});

describe("transaction rules", () => {
  const account = { ...seedAccounts[0], status: "Active", balance: 1000 };
  const values = { type: "Withdrawal", amount: "1001", method: "ATM" };

  it("blocks spending more than the balance", () => {
    expect(validateTransaction(values, account).amount).toBeTruthy();
    expect(validateTransaction({ ...values, amount: "1000" }, account)).toEqual({});
  });

  it("allows a deposit above the balance", () => {
    expect(validateTransaction({ ...values, type: "Deposit", method: "UPI" }, account)).toEqual({});
  });

  it("blocks frozen accounts and missing amounts", () => {
    expect(
      validateTransaction({ ...values, amount: "5" }, { ...account, status: "Frozen" }).customerId,
    ).toBeTruthy();
    expect(validateTransaction({ ...values, amount: "" }, account).amount).toBeTruthy();
  });
});

describe("customer form", () => {
  it("requires every field and rejects a used email", () => {
    const empty = { name: "", email: "", phone: "", accountType: "" };
    expect(Object.keys(validateCustomer(empty, []))).toEqual([
      "name",
      "email",
      "phone",
      "accountType",
    ]);
    const used = {
      name: "Asha Rao",
      email: seedCustomers[0].email,
      phone: "0000012345",
      accountType: "Savings",
    };
    expect(Object.keys(validateCustomer(used, seedCustomers))).toEqual(["email"]);
  });
});

describe("tables and export", () => {
  it("combine search, filters and amount sorting", () => {
    const rows = queryRecords(
      seedTransactions,
      { type: "Payment", status: "Success", sort: "amount", dir: "asc" },
      { searchKeys: ["id"] },
    );
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.type === "Payment" && row.status === "Success")).toBe(true);
    expect(rows[0].amount).toBeLessThanOrEqual(rows.at(-1).amount);
  });

  it("escapes CSV cells and disarms formulas", () => {
    const csv = toCsv([{ name: '=SUM(1), "x"' }], [{ key: "name", label: "Name" }]);
    expect(csv).toBe('Name\r\n"\'=SUM(1), ""x"""');
  });
});
