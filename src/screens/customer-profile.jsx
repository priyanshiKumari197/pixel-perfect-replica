import { useMemo, useState } from "react";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, ArrowLeftRight } from "lucide-react";
import { AccountStatusButton } from "@/components/customers/account-status-button";
import { DetailList, Panel } from "@/components/shared/panel";
import { EmptyState } from "@/components/shared/states";
import { StatusBadge } from "@/components/shared/status-badge";
import { CreateTransactionDialog } from "@/components/transactions/create-transaction-dialog";
import { TransactionsTable } from "@/components/transactions/transactions-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useFinora } from "@/context/finora-store";
import { useLocalFilters } from "@/hooks/use-table-filters";
import { formatDate, initials, inr } from "@/lib/format";

export function CustomerProfileScreen() {
  const { customerId } = useParams({ strict: false });
  const { customers, accounts, transactions } = useFinora();
  const [filters, setFilters] = useLocalFilters();
  const [creating, setCreating] = useState(false);
  const customer = customers.find((row) => row.id === customerId);
  const account = accounts.find((row) => row.customerId === customerId);
  const history = useMemo(
    () => transactions.filter((row) => row.customerId === customerId),
    [transactions, customerId],
  );

  if (!customer || !account) {
    return (
      <Panel>
        <EmptyState
          title="Customer not found"
          description={`No customer has the ID ${customerId}. Customers added in another browser don't appear here.`}
          action={
            <Button asChild>
              <Link to="/customers">Back to customers</Link>
            </Button>
          }
        />
      </Panel>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="link" className="h-auto p-0 text-muted-foreground" asChild>
        <Link to="/customers">
          <ArrowLeft /> All customers
        </Link>
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar className="size-14">
            <AvatarFallback className="bg-primary/12 text-lg font-semibold text-primary-text">
              {initials(customer.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-tight md:text-2xl">
              {customer.name}
            </h1>
            <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
              {customer.id} <StatusBadge status={customer.status} />
            </div>
          </div>
        </div>
        <Button className="h-10" onClick={() => setCreating(true)}>
          <ArrowLeftRight /> Create transaction
        </Button>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Customer information">
          <DetailList
            className="p-4 md:p-5"
            items={[
              ["Email", customer.email],
              ["Phone", customer.phone],
              ["Customer since", formatDate(customer.registered)],
              ["Branch", customer.branch],
            ]}
          />
        </Panel>
        <Panel title="Account summary" action={<AccountStatusButton account={account} />}>
          <div className="p-4 md:p-5">
            <p className="text-xs text-muted-foreground">Available balance</p>
            <p className="tabular mt-0.5 mb-4 text-2xl font-semibold tracking-tight">
              {inr(account.balance)}
            </p>
            <DetailList
              items={[
                ["Account", `${account.type} ${account.number}`],
                ["Account status", <StatusBadge key="status" status={account.status} />],
              ]}
            />
          </div>
        </Panel>
      </div>
      <Panel title="Transaction history">
        <TransactionsTable
          rows={history}
          filters={filters}
          setFilters={setFilters}
          emptyText={
            history.length
              ? "Try a different search or filter."
              : "This customer has no transactions in 2026 yet."
          }
        />
      </Panel>
      <CreateTransactionDialog
        open={creating}
        onOpenChange={setCreating}
        customerId={customer.id}
      />
    </div>
  );
}
