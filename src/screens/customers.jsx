import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { UserCheck, UserPlus, UserX, Users } from "lucide-react";
import { AddCustomerDialog } from "@/components/customers/add-customer-dialog";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/shared/data-table";
import { FilterBar } from "@/components/shared/filter-bar";
import { Panel } from "@/components/shared/panel";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useFinora } from "@/context/finora-store";
import { ACCOUNT_TYPES, CUSTOMER_STATUSES } from "@/data/constants";
import { useUrlFilters } from "@/hooks/use-table-filters";
import { filterByRange } from "@/lib/finance";
import { formatDate, number } from "@/lib/format";
import { queryRecords } from "@/lib/records";

const QUERY = {
  searchKeys: ["id", "name", "email", "phone"],
  typeKey: "accountType",
  defaultSort: "registered",
};
const COLUMNS = [
  {
    key: "id",
    label: "Customer ID",
    render: (row) => <span className="text-muted-foreground">{row.id}</span>,
  },
  {
    key: "name",
    label: "Name",
    sortable: true,
    render: (row) => <span className="font-medium">{row.name}</span>,
  },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "accountType", label: "Account" },
  {
    key: "registered",
    label: "Registered",
    sortable: true,
    render: (row) => formatDate(row.registered),
  },
  { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
];

export function CustomersScreen() {
  const { customers, range } = useFinora();
  const navigate = useNavigate();
  const [filters, setFilters] = useUrlFilters();
  const [adding, setAdding] = useState(false);
  const results = useMemo(() => queryRecords(customers, filters, QUERY), [customers, filters]);
  const active = customers.filter((row) => row.status === "Active").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Everyone who banks with FINORA, and the accounts they hold."
        dates
      >
        <Button className="h-10" onClick={() => setAdding(true)}>
          <UserPlus /> Add customer
        </Button>
      </PageHeader>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Total customers" value={number(customers.length)} icon={Users} />
        <StatCard label="Active customers" value={number(active)} icon={UserCheck} />
        <StatCard
          label="Inactive customers"
          value={number(customers.length - active)}
          icon={UserX}
        />
        <StatCard
          label="New registrations"
          value={number(filterByRange(customers, range, "registered").length)}
          note="In the selected period"
          icon={UserPlus}
        />
      </div>
      <Panel>
        <FilterBar
          filters={filters}
          setFilters={setFilters}
          placeholder="Search customers"
          selects={[
            { key: "type", label: "All account types", options: ACCOUNT_TYPES },
            { key: "status", label: "All statuses", options: CUSTOMER_STATUSES },
          ]}
        />
        <DataTable
          rows={results}
          columns={COLUMNS}
          filters={filters}
          setFilters={setFilters}
          defaultSort="registered"
          emptyText="Try a different name, email or filter."
          onOpen={(row) =>
            navigate({ to: "/customers/$customerId", params: { customerId: row.id } })
          }
          mobile={(row) => ({
            title: row.name,
            subtitle: `${row.id}, ${row.accountType}`,
            badge: <StatusBadge status={row.status} />,
          })}
        />
      </Panel>
      <AddCustomerDialog open={adding} onOpenChange={setAdding} />
    </div>
  );
}
