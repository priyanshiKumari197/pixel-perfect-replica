import { useMemo } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { DataTable } from "@/components/shared/data-table";
import { FilterBar } from "@/components/shared/filter-bar";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useFinora } from "@/context/finora-store";
import { TRANSACTION_STATUSES, TRANSACTION_TYPES } from "@/data/constants";
import { CSV_COLUMNS, downloadCsv } from "@/lib/csv";
import { formatDate, inr, number } from "@/lib/format";
import { queryRecords } from "@/lib/records";
import { TransactionDialog } from "./transaction-dialog";

const id = (key) => (row) => <span className="font-medium">{row[key]}</span>;
const muted = (key) => (row) => <span className="text-muted-foreground">{row[key]}</span>;
const date = { key: "date", label: "Date", sortable: true, render: (row) => formatDate(row.date) };
const amount = {
  key: "amount",
  label: "Amount",
  align: "right",
  sortable: true,
  render: (row) => inr(row.amount),
};
const status = {
  key: "status",
  label: "Status",
  render: (row) => <StatusBadge status={row.status} />,
};

const VARIANTS = {
  transactions: {
    typeKey: "type",
    typeOptions: TRANSACTION_TYPES,
    searchKeys: ["id", "customerName", "method"],
    columns: [
      { key: "id", label: "Transaction ID", render: id("id") },
      { key: "customerName", label: "Customer" },
      { key: "type", label: "Type" },
      date,
      amount,
      { key: "method", label: "Method", render: muted("method") },
      status,
    ],
  },
  payments: {
    typeKey: "paymentType",
    searchKeys: ["paymentId", "customerName", "paymentType"],
    columns: [
      { key: "paymentId", label: "Payment ID", render: id("paymentId") },
      { key: "customerName", label: "Customer" },
      { key: "paymentType", label: "Payment type" },
      amount,
      date,
      status,
    ],
  },
};

export function TransactionsTable({
  rows,
  filters,
  setFilters,
  variant = "transactions",
  typeOptions,
  pageSize = 10,
  exportable = false,
  emptyText,
}) {
  const { transactions } = useFinora();
  const { columns, typeKey, searchKeys, typeOptions: defaultTypes } = VARIANTS[variant];
  const results = useMemo(
    () => queryRecords(rows, filters, { searchKeys, typeKey }),
    [rows, filters, searchKeys, typeKey],
  );
  const selected = filters.view ? transactions.find((row) => row.id === filters.view) : null;

  function handleExport() {
    downloadCsv(`finora-${variant}.csv`, results, CSV_COLUMNS[variant]);
    toast.success(`${number(results.length)} ${variant} exported`, {
      description: `finora-${variant}.csv`,
    });
  }

  return (
    <>
      <FilterBar
        filters={filters}
        setFilters={setFilters}
        placeholder={`Search ${variant}`}
        selects={[
          { key: "status", label: "All statuses", options: TRANSACTION_STATUSES },
          { key: "type", label: "All types", options: typeOptions ?? defaultTypes },
        ]}
      >
        {exportable && (
          <Button
            variant="outline"
            className="h-10"
            disabled={!results.length}
            onClick={handleExport}
          >
            <Download /> Export CSV
          </Button>
        )}
      </FilterBar>
      <DataTable
        rows={results}
        columns={columns}
        filters={filters}
        setFilters={setFilters}
        pageSize={pageSize}
        emptyText={emptyText}
        onOpen={(row) => setFilters({ view: row.id })}
        mobile={(row) => ({
          title: row.customerName,
          subtitle: `${row[typeKey]}, ${formatDate(row.date)}`,
          value: inr(row.amount),
          badge: <StatusBadge status={row.status} />,
        })}
      />
      <TransactionDialog transaction={selected} onClose={() => setFilters({ view: undefined })} />
    </>
  );
}
