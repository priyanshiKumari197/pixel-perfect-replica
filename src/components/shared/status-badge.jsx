import { cn } from "@/lib/utils";

const TONES = {
  success: ["bg-success/12 text-success-text", "bg-success"],
  warning: ["bg-warning/18 text-warning-text", "bg-warning"],
  danger: ["bg-destructive/12 text-destructive-text", "bg-destructive"],
  neutral: ["bg-muted text-muted-foreground", "bg-muted-foreground"],
};
const STATUS_TONES = {
  Success: "success",
  Approved: "success",
  Active: "success",
  Pending: "warning",
  Failed: "danger",
  Rejected: "danger",
  Frozen: "danger",
  Inactive: "neutral",
  Dormant: "neutral",
};

export function StatusBadge({ status }) {
  const [badge, dot] = TONES[STATUS_TONES[status] ?? "neutral"];
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap",
        badge,
      )}
    >
      <span className={cn("size-1.5 rounded-full", dot)} />
      {status}
    </span>
  );
}
