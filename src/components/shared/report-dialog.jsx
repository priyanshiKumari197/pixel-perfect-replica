import { useState } from "react";
import { toast } from "sonner";
import { SelectField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useFinora } from "@/context/finora-store";
import { CSV_COLUMNS, downloadCsv } from "@/lib/csv";
import { filterByRange, financeInRange } from "@/lib/finance";
import { formatDate, number } from "@/lib/format";

const REPORTS = [
  { id: "finance", label: "Income and expenses" },
  { id: "transactions", label: "Transactions" },
  { id: "loans", label: "Loan applications" },
  { id: "customers", label: "New customers" },
];

export function ReportDialog({ open, onOpenChange }) {
  const { range, transactions, loans, customers } = useFinora();
  const [report, setReport] = useState("finance");

  function getRows() {
    if (report === "finance") return financeInRange(range);
    if (report === "transactions") return filterByRange(transactions, range);
    if (report === "loans") return filterByRange(loans, range);
    return filterByRange(customers, range, "registered");
  }
  const rows = open ? getRows() : [];

  function handleDownload() {
    const filename = `finora-${report}-${range.from}-to-${range.to}.csv`;
    downloadCsv(filename, rows, CSV_COLUMNS[report]);
    onOpenChange(false);
    toast.success("Report generated", { description: filename });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Generate report</DialogTitle>
          <DialogDescription>
            {formatDate(range.from)} to {formatDate(range.to)}, as a CSV file.
          </DialogDescription>
        </DialogHeader>
        <SelectField
          id="report-type"
          label="Report"
          value={report}
          onChange={setReport}
          options={REPORTS}
        />
        <p className="tabular text-sm text-muted-foreground">{number(rows.length)} rows</p>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleDownload} disabled={!rows.length}>
            Download report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
