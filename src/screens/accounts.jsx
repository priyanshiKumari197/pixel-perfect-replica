import { useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Moon, Snowflake, WalletCards, Wallet } from "lucide-react";
import { AccountStatusButton } from "@/components/customers/account-status-button";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/shared/data-table";
import { FilterBar } from "@/components/shared/filter-bar";
import { Panel } from "@/components/shared/panel";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { useFinora } from "@/context/finora-store";
import { ACCOUNT_STATUSES, ACCOUNT_TYPES } from "@/data/constants";
import { useUrlFilters } from "@/hooks/use-table-filters";
import { countBy, sumBy } from "@/lib/finance";
import { formatDate, inr, inrCompact, number } from "@/lib/format";
import { queryRecords } from "@/lib/records";

const QUERY = { searchKeys: ["id", "number", "customerName", "branch"], defaultSort: "opened" };
const COLUMNS = [
  {
    key: "id",
    label: "Account ID",
    render: (row) => <span className="font-medium">{row.id}</span>,
  },
  { key: "customerName", label: "Customer" },
  { key: "number", label: "Number" },
  { key: "type", label: "Type" },
  { key: "branch", label: "Branch" },
  { key: "opened", label: "Opened", sortable: true, render: (row) => formatDate(row.opened) },
  {
    key: "balance",
    label: "Balance",
    align: "right",
    sortable: true,
    render: (row) => inr(row.balance),
  },
  { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
];

export function AccountsScreen() {
  const { accounts } = useFinora();
  const navigate = useNavigate();
  const [filters, setFilters] = useUrlFilters();
  const results = useMemo(() => queryRecords(accounts, filters, QUERY), [accounts, filters]);
  const [, dormant, frozen] = countBy(accounts, "status", ACCOUNT_STATUSES);

  return (
    <div className="space-y-6">
      <PageHeader title="Accounts" description="Balances and access for every customer account." />
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Total accounts" value={number(accounts.length)} icon={WalletCards} />
        <StatCard
          label="Total balance"
          value={inrCompact(sumBy(accounts, "balance"))}
          icon={Wallet}
        />
        <StatCard label="Dormant accounts" value={number(dormant.value)} icon={Moon} />
        <StatCard label="Frozen accounts" value={number(frozen.value)} icon={Snowflake} />
      </div>
      <Panel>
        <FilterBar
          filters={filters}
          setFilters={setFilters}
          placeholder="Search accounts"
          selects={[
            { key: "type", label: "All account types", options: ACCOUNT_TYPES },
            { key: "status", label: "All statuses", options: ACCOUNT_STATUSES },
          ]}
        />
        <DataTable
          rows={results}
          columns={COLUMNS}
          filters={filters}
          setFilters={setFilters}
          defaultSort="opened"
          emptyText="Try a different name, branch or filter."
          onOpen={(row) =>
            navigate({ to: "/customers/$customerId", params: { customerId: row.customerId } })
          }
          rowActions={(row) => <AccountStatusButton account={row} />}
          mobile={(row) => ({
            title: row.customerName,
            subtitle: `${row.type} ${row.number}`,
            value: inr(row.balance),
            badge: <StatusBadge status={row.status} />,
          })}
        />
      </Panel>
    </div>
  );
}
