import { useMemo } from "react";
import { CircleCheck, CircleX, Clock, CreditCard } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Panel } from "@/components/shared/panel";
import { StatCard } from "@/components/shared/stat-card";
import { TransactionsTable } from "@/components/transactions/transactions-table";
import { useFinora } from "@/context/finora-store";
import { PAYMENT_TYPES } from "@/data/constants";
import { useUrlFilters } from "@/hooks/use-table-filters";
import { filterByRange, sumBy } from "@/lib/finance";
import { inrCompact, number } from "@/lib/format";

export function PaymentsScreen() {
  const { transactions, range } = useFinora();
  const [filters, setFilters] = useUrlFilters();
  const payments = useMemo(
    () => filterByRange(transactions, range).filter((row) => row.type === "Payment"),
    [transactions, range],
  );
  const summary = (label, icon, rows) => (
    <StatCard
      label={label}
      icon={icon}
      value={number(rows.length)}
      note={`${inrCompact(sumBy(rows, "amount"))} in value`}
    />
  );
  const withStatus = (status) => payments.filter((row) => row.status === status);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Track what settled, what is waiting and what failed."
        dates
      />
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {summary("Total payments", CreditCard, payments)}
        {summary("Successful", CircleCheck, withStatus("Success"))}
        {summary("Pending", Clock, withStatus("Pending"))}
        {summary("Failed", CircleX, withStatus("Failed"))}
      </div>
      <Panel>
        <TransactionsTable
          variant="payments"
          typeOptions={PAYMENT_TYPES}
          rows={payments}
          filters={filters}
          setFilters={setFilters}
          exportable
        />
      </Panel>
    </div>
  );
}
