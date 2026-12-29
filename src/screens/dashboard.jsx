import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  Banknote,
  ClipboardCheck,
  FileDown,
  HandCoins,
  Landmark,
  UserPlus,
  Users,
} from "lucide-react";
import { DonutChart, FINANCE_SERIES, MonthlyBars } from "@/components/charts/charts";
import { AddCustomerDialog } from "@/components/customers/add-customer-dialog";
import { RangeTabs } from "@/components/layout/date-range-picker";
import { PageHeader } from "@/components/layout/page-header";
import { LoansTable } from "@/components/loans/loans-table";
import { Panel } from "@/components/shared/panel";
import { ReportDialog } from "@/components/shared/report-dialog";
import { StatCard } from "@/components/shared/stat-card";
import { CreateTransactionDialog } from "@/components/transactions/create-transaction-dialog";
import { TransactionsTable } from "@/components/transactions/transactions-table";
import { Button } from "@/components/ui/button";
import { useFinora } from "@/context/finora-store";
import { ACCOUNT_TYPES } from "@/data/constants";
import { useLocalFilters } from "@/hooks/use-table-filters";
import { countBy, filterByRange, financeInRange, getKpis, loanStats } from "@/lib/finance";
import { inr, inrCompact, number, percent } from "@/lib/format";

function QuickActions() {
  const { t } = useFinora();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState(null);
  const dialogProps = (name) => ({
    open: dialog === name,
    onOpenChange: (open) => setDialog(open ? name : null),
  });
  const actions = [
    { label: "Add Customer", icon: UserPlus, onClick: () => setDialog("customer") },
    { label: "Create Transaction", icon: ArrowLeftRight, onClick: () => setDialog("transaction") },
    {
      label: "Review Loans",
      icon: ClipboardCheck,
      onClick: () => navigate({ to: "/loans", search: { status: "Pending" } }),
    },
    { label: "Generate Report", icon: FileDown, onClick: () => setDialog("report") },
  ];
  return (
    <section
      aria-label={t("Quick actions")}
      className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-4"
    >
      {actions.map(({ label, icon: Icon, onClick }) => (
        <Button
          key={label}
          variant="outline"
          onClick={onClick}
          className="h-12 justify-start gap-2.5 rounded-xl bg-card px-3 whitespace-normal text-left leading-tight shadow-card lg:px-4"
        >
          <Icon className="size-5! text-primary-text" />
          {t(label)}
        </Button>
      ))}
      <AddCustomerDialog {...dialogProps("customer")} />
      <CreateTransactionDialog {...dialogProps("transaction")} />
      <ReportDialog {...dialogProps("report")} />
    </section>
  );
}

function CustomerAnalytics({ kpi }) {
  const { t, customers, range } = useFinora();
  const added = filterByRange(customers, range, "registered").length;
  const known = useMemo(
    () => customers.filter((row) => row.registered <= range.to),
    [customers, range.to],
  );
  const facts = [
    ["Active", number(kpi.value)],
    ["New", number(added)],
    ["Growth", percent(kpi.change)],
  ];
  return (
    <Panel title={t("Customer analytics")} description="Customers by account type">
      <DonutChart data={countBy(known, "accountType", ACCOUNT_TYPES)} centerLabel="customers" />
      <dl className="grid grid-cols-3 divide-x border-t">
        {facts.map(([label, value]) => (
          <div key={label} className="px-4 py-3 text-center">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="tabular mt-0.5 text-base font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

function ViewAll({ to }) {
  return (
    <Button variant="link" className="h-auto p-0" asChild>
      <Link to={to}>View all</Link>
    </Button>
  );
}

export function DashboardScreen() {
  const { t, settings, range, transactions, customers, loans } = useFinora();
  const [transactionFilters, setTransactionFilters] = useLocalFilters();
  const [loanFilters, setLoanFilters] = useLocalFilters();
  const kpis = useMemo(
    () => getKpis({ transactions, customers, loans }, range),
    [transactions, customers, loans, range],
  );
  const finance = useMemo(() => financeInRange(range), [range]);
  const rangeTransactions = useMemo(
    () => filterByRange(transactions, range),
    [transactions, range],
  );
  const rangeLoans = useMemo(() => filterByRange(loans, range), [loans, range]);
  const stats = loanStats(rangeLoans);
  const income = finance.reduce((sum, row) => sum + row.income, 0);
  const expenses = finance.reduce((sum, row) => sum + row.expenses, 0);
  const lastYear = "vs last year";

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${t("Good morning")}, ${settings.name}`}
        description="Here's what's happening with your banking operations today."
        dates
      >
        <RangeTabs />
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t("Total Deposits")}
          value={inr(kpis.deposits.value)}
          change={kpis.deposits.change}
          trend={kpis.deposits.trend}
          note={lastYear}
          icon={Landmark}
        />
        <StatCard
          label={t("Total Withdrawals")}
          value={inr(kpis.withdrawals.value)}
          change={kpis.withdrawals.change}
          trend={kpis.withdrawals.trend}
          goodWhen="neutral"
          note={lastYear}
          icon={Banknote}
        />
        <StatCard
          label={t("Active Customers")}
          value={number(kpis.customers.value)}
          change={kpis.customers.change}
          trend={kpis.customers.trend}
          note={lastYear}
          icon={Users}
        />
        <StatCard
          label={t("Pending Loans")}
          value={number(kpis.pendingLoans.value)}
          change={kpis.pendingLoans.change}
          goodWhen="down"
          note={`${lastYear}, current queue`}
          icon={HandCoins}
        />
      </div>

      <QuickActions />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel
          title={t("Income vs expenses")}
          description={`${inrCompact(income)} in, ${inrCompact(expenses)} out`}
          className="flex flex-col"
        >
          <div className="my-auto">
            <MonthlyBars data={finance} series={FINANCE_SERIES} money height={320} />
          </div>
        </Panel>
        <CustomerAnalytics kpi={kpis.customers} />
      </div>

      <Panel title={t("Recent transactions")} action={<ViewAll to="/transactions" />}>
        <TransactionsTable
          rows={rangeTransactions}
          filters={transactionFilters}
          setFilters={setTransactionFilters}
          pageSize={6}
        />
      </Panel>

      <Panel
        title={t("Loan overview")}
        description="Applications in the selected period"
        action={<ViewAll to="/loans" />}
      >
        <dl className="mx-4 mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border md:mx-5 md:grid-cols-4">
          {[
            ["Applications", stats.total],
            ["Approved", stats.approved],
            ["Pending", stats.pending],
            ["Rejected", stats.rejected],
          ].map(([label, value]) => (
            <div key={label} className="bg-card px-4 py-3">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="tabular mt-0.5 text-lg font-semibold">{number(value)}</dd>
            </div>
          ))}
        </dl>
        <LoansTable
          rows={rangeLoans}
          filters={loanFilters}
          setFilters={setLoanFilters}
          pageSize={5}
        />
      </Panel>
    </div>
  );
}
