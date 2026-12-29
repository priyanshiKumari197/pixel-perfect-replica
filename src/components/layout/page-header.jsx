import { useFinora } from "@/context/finora-store";
import { cn } from "@/lib/utils";
import { DateRangePicker } from "./date-range-picker";

// Below xl the date filter moves out of the top bar and into the page.
export function PageHeader({ title, description, dates = false, children }) {
  const { t } = useFinora();
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight md:text-2xl">{t(title)}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t(description)}</p>
      </div>
      <div className={cn("flex flex-wrap items-center gap-2", !children && "xl:hidden")}>
        {children}
        {dates && <DateRangePicker className="xl:hidden" />}
      </div>
    </div>
  );
}
