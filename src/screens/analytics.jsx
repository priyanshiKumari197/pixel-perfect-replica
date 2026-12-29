import { useMemo } from "react";
import {
  DonutChart,
  FINANCE_SERIES,
  GrowthLine,
  MonthlyBars,
  VOLUME_SERIES,
} from "@/components/charts/charts";
import { PageHeader } from "@/components/layout/page-header";
import { Panel } from "@/components/shared/panel";
import { StatCard } from "@/components/shared/stat-card";
import { useFinora } from "@/context/finora-store";
import { ACCOUNT_TYPES, LOAN_TYPES } from "@/data/constants";
import {
  countBy,
  customerGrowth,
  filterByRange,
  financeInRange,
  sumBy,
  transactionVolume,
} from "@/lib/finance";
import { inr, number } from "@/lib/format";

export function AnalyticsScreen() {
  const { range, customers, transactions, loans } = useFinora();
  const finance = useMemo(() => financeInRange(range), [range]);
  const growthData = useMemo(() => customerGrowth(customers, range), [customers, range]);
  const volume = useMemo(() => transactionVolume(transactions, range), [transactions, range]);
  const accountMix = useMemo(
    () =>
      countBy(
        customers.filter((row) => row.registered <= range.to),
        "accountType",
        ACCOUNT_TYPES,
      ),
    [customers, range],
  );
  const loanMix = useMemo(
    () => countBy(filterByRange(loans, range), "type", LOAN_TYPES),
    [loans, range],
  );
  const income = sumBy(finance, "income");
  const expenses = sumBy(finance, "expenses");
  const margin = income ? Math.round(((income - expenses) / income) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Income, growth and activity over the selected period."
        dates
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Income" value={inr(income)} note="Whole months in the period" />
        <StatCard label="Expenses" value={inr(expenses)} note="Whole months in the period" />
        <StatCard
          label="Net income"
          value={inr(income - expenses)}
          note={`${margin}% of income kept`}
        />
        <StatCard
          label="Transactions"
          value={number(filterByRange(transactions, range).length)}
          note="All statuses"
        />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Monthly income">
          <MonthlyBars data={finance} series={FINANCE_SERIES.slice(0, 1)} money />
        </Panel>
        <Panel title="Monthly expenses">
          <MonthlyBars data={finance} series={FINANCE_SERIES.slice(1)} money />
        </Panel>
        <Panel title="Customer growth" description="Registered customers at month end">
          <GrowthLine data={growthData} />
        </Panel>
        <Panel title="Transaction volume" description="Number of transactions by type">
          <MonthlyBars data={volume} series={VOLUME_SERIES} stacked />
        </Panel>
        <Panel title="Account distribution" description="Customers by account type">
          <DonutChart data={accountMix} centerLabel="customers" />
        </Panel>
        <Panel title="Loan distribution" description="Applications by category">
          <DonutChart data={loanMix} centerLabel="applications" />
        </Panel>
      </div>
    </div>
  );
}
