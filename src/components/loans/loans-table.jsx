import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { FilterBar } from "@/components/shared/filter-bar";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useFinora } from "@/context/finora-store";
import { LOAN_STATUSES, LOAN_TYPES } from "@/data/constants";
import { formatDate, inr } from "@/lib/format";
import { queryRecords } from "@/lib/records";
import { DecisionDialog, LoanDialog } from "./loan-dialogs";

const SEARCH = { searchKeys: ["id", "customerName", "type"] };
const COLUMNS = [
  { key: "id", label: "Loan ID", render: (row) => <span className="font-medium">{row.id}</span> },
  { key: "customerName", label: "Customer" },
  { key: "type", label: "Loan type" },
  {
    key: "amount",
    label: "Amount",
    align: "right",
    sortable: true,
    render: (row) => inr(row.amount),
  },
  { key: "date", label: "Applied", sortable: true, render: (row) => formatDate(row.date) },
  { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
];

export function LoansTable({ rows, filters, setFilters, pageSize = 10 }) {
  const { loans } = useFinora();
  const [decision, setDecision] = useState(null);
  const results = useMemo(() => queryRecords(rows, filters, SEARCH), [rows, filters]);
  const selected = filters.view ? loans.find((row) => row.id === filters.view) : null;

  return (
    <>
      <FilterBar
        filters={filters}
        setFilters={setFilters}
        placeholder="Search loans"
        selects={[
          { key: "status", label: "All statuses", options: LOAN_STATUSES },
          { key: "type", label: "All loan types", options: LOAN_TYPES },
        ]}
      />
      <DataTable
        rows={results}
        columns={COLUMNS}
        filters={filters}
        setFilters={setFilters}
        pageSize={pageSize}
        onOpen={(row) => setFilters({ view: row.id })}
        rowActions={(row) =>
          row.status === "Pending" ? (
            <span className="inline-flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="text-success-text"
                aria-label={`Approve ${row.id}`}
                onClick={() => setDecision({ loan: row, status: "Approved" })}
              >
                <Check /> Approve
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive-text"
                aria-label={`Reject ${row.id}`}
                onClick={() => setDecision({ loan: row, status: "Rejected" })}
              >
                <X /> Reject
              </Button>
            </span>
          ) : null
        }
        mobile={(row) => ({
          title: row.customerName,
          subtitle: `${row.type}, ${formatDate(row.date)}`,
          value: inr(row.amount),
          badge: <StatusBadge status={row.status} />,
        })}
      />
      <LoanDialog
        loan={selected}
        onClose={() => setFilters({ view: undefined })}
        onDecide={(status) => setDecision({ loan: selected, status })}
      />
      <DecisionDialog
        key={decision?.loan.id}
        decision={decision}
        onClose={() => setDecision(null)}
      />
    </>
  );
}
