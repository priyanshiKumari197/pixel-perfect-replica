import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { percent } from "@/lib/format";
import { cn } from "@/lib/utils";

function Sparkline({ values }) {
  const min = Math.min(...values);
  const spread = Math.max(...values) - min || 1;
  const points = values
    .map(
      (value, index) =>
        `${(index / (values.length - 1)) * 96},${30 - ((value - min) / spread) * 26}`,
    )
    .join(" ");
  return (
    <svg viewBox="-2 0 100 32" className="h-8 w-24 shrink-0" aria-hidden="true">
      <polyline
        points={points}
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-primary"
      />
    </svg>
  );
}

// goodWhen says which direction is good news, so a falling loan queue reads as positive.
export function StatCard({ label, value, icon: Icon, change, goodWhen = "up", note, trend }) {
  const hasChange = typeof change === "number";
  const isUp = hasChange && change >= 0;
  const TrendIcon = isUp ? ArrowUpRight : ArrowDownRight;
  const isGood = goodWhen === "up" ? isUp : !isUp;
  const tone =
    goodWhen === "neutral"
      ? "text-muted-foreground"
      : isGood
        ? "text-success-text"
        : "text-destructive-text";
  return (
    <div className="flex min-w-0 flex-col rounded-xl border bg-card p-4 shadow-card transition-colors hover:border-input md:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {Icon && <Icon className="size-5 shrink-0 text-primary-text" />}
      </div>
      <p className="tabular mt-2 text-2xl font-semibold tracking-tight">{value}</p>
      <div className="mt-auto flex items-end justify-between gap-3 pt-3">
        <p className="text-xs text-muted-foreground">
          {hasChange && (
            <span className={cn("mr-1 inline-flex items-center gap-0.5 font-semibold", tone)}>
              <TrendIcon className="size-3.5" />
              {percent(change)}
            </span>
          )}
          {note}
        </p>
        {trend && <Sparkline values={trend} />}
      </div>
    </div>
  );
}
