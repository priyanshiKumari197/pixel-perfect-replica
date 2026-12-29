import { useMemo } from "react";
import { CircleCheck, CircleX, Clock, FileText } from "lucide-react";
import { DonutChart } from "@/components/charts/charts";
import { PageHeader } from "@/components/layout/page-header";
import { LoansTable } from "@/components/loans/loans-table";
import { Panel } from "@/components/shared/panel";
import { StatCard } from "@/components/shared/stat-card";
import { useFinora } from "@/context/finora-store";
import { LOAN_TYPES } from "@/data/constants";
import { useUrlFilters } from "@/hooks/use-table-filters";
import { countBy, filterByRange, loanStats, sumBy } from "@/lib/finance";
import { inrCompact, number } from "@/lib/format";

export function LoansScreen() {
  const { loans, range } = useFinora();
  const [filters, setFilters] = useUrlFilters();
  const rows = useMemo(() => filterByRange(loans, range), [loans, range]);
  const stats = loanStats(rows);
  const share = (value) =>
    `${rows.length ? Math.round((value / rows.length) * 100) : 0}% of applications`;
  const categories = LOAN_TYPES.map((name) => {
    const matching = rows.filter((row) => row.type === name);
    return { name, count: matching.length, amount: sumBy(matching, "amount") };
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Loans" description="Review applications and record decisions." dates />
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Applications"
          value={number(stats.total)}
          note="In the selected period"
          icon={FileText}
        />
        <StatCard
          label="Approved"
          value={number(stats.approved)}
          note={share(stats.approved)}
          icon={CircleCheck}
        />
        <StatCard
          label="Pending"
          value={number(stats.pending)}
          note={share(stats.pending)}
          icon={Clock}
        />
        <StatCard
          label="Rejected"
          value={number(stats.rejected)}
          note={share(stats.rejected)}
          icon={CircleX}
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Loan distribution" description="Applications by category">
          <DonutChart data={countBy(rows, "type", LOAN_TYPES)} centerLabel="applications" />
        </Panel>
        <Panel title="Amount requested" description="By loan category">
          <ul className="space-y-5 p-4 md:p-5">
            {categories.map((item) => {
              const largest = Math.max(...categories.map((category) => category.amount)) || 1;
              return (
                <li key={item.name}>
                  <div className="flex justify-between gap-3 text-sm">
                    <span>
                      {item.name}{" "}
                      <span className="tabular text-muted-foreground">({number(item.count)})</span>
                    </span>
                    <span className="tabular font-semibold">{inrCompact(item.amount)}</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${(item.amount / largest) * 100}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
      <Panel>
        <LoansTable rows={rows} filters={filters} setFilters={setFilters} />
      </Panel>
    </div>
  );
}
