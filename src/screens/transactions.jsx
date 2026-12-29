import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Panel } from "@/components/shared/panel";
import { CreateTransactionDialog } from "@/components/transactions/create-transaction-dialog";
import { TransactionsTable } from "@/components/transactions/transactions-table";
import { Button } from "@/components/ui/button";
import { useFinora } from "@/context/finora-store";
import { useUrlFilters } from "@/hooks/use-table-filters";
import { filterByRange } from "@/lib/finance";

export function TransactionsScreen() {
  const { transactions, range } = useFinora();
  const [filters, setFilters] = useUrlFilters();
  const [creating, setCreating] = useState(false);
  const rows = useMemo(() => filterByRange(transactions, range), [transactions, range]);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="Every deposit, withdrawal, transfer and payment."
        dates
      >
        <Button className="h-10" onClick={() => setCreating(true)}>
          <Plus /> Create transaction
        </Button>
      </PageHeader>
      <Panel>
        <TransactionsTable
          rows={rows}
          filters={filters}
          setFilters={setFilters}
          pageSize={12}
          exportable
        />
      </Panel>
      <CreateTransactionDialog open={creating} onOpenChange={setCreating} />
    </div>
  );
}
