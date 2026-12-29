import { useState } from "react";
import { CalendarDays, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useFinora } from "@/context/finora-store";
import { RANGE_PRESETS } from "@/lib/finance";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const MIN = "2026-01-01";
const MAX = "2026-12-31";

export function DateRangePicker({ className }) {
  const { range, setRange } = useFinora();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ from: range.from, to: range.to });
  const isValid = draft.from >= MIN && draft.to <= MAX && draft.from <= draft.to;

  function handleOpenChange(next) {
    if (next) setDraft({ from: range.from, to: range.to });
    setOpen(next);
  }

  function choose(next) {
    setRange(next);
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn("h-10 bg-card font-medium", className)}
          aria-label="Date range"
        >
          <CalendarDays className="text-muted-foreground" />
          <span className="tabular">
            {range.id === "custom"
              ? `${formatDate(range.from)} – ${formatDate(range.to)}`
              : range.label}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-2">
        <div className="space-y-0.5">
          {RANGE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => choose(preset)}
              className="flex h-10 w-full cursor-pointer items-center justify-between rounded-md px-2.5 text-sm hover:bg-accent"
            >
              {preset.label}
              {preset.id === range.id && <Check className="size-4 text-primary-text" />}
            </button>
          ))}
        </div>
        <form
          className="mt-2 space-y-3 border-t p-2.5 pt-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (isValid) choose({ id: "custom", label: "Custom", ...draft });
          }}
        >
          {["from", "to"].map((key) => (
            <div key={key} className="grid grid-cols-[3rem_1fr] items-center gap-2">
              <Label htmlFor={`range-${key}`}>{key === "from" ? "From" : "To"}</Label>
              <Input
                id={`range-${key}`}
                type="date"
                min={MIN}
                max={MAX}
                value={draft[key]}
                onChange={(event) =>
                  setDraft((previous) => ({ ...previous, [key]: event.target.value }))
                }
              />
            </div>
          ))}
          {!isValid && (
            <p role="alert" className="text-xs text-destructive-text">
              Pick two dates in 2026, earliest first.
            </p>
          )}
          <Button type="submit" className="w-full" disabled={!isValid}>
            Apply dates
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

export function RangeTabs() {
  const { range, setRange } = useFinora();
  return (
    <div role="group" aria-label="Quick date range" className="flex rounded-lg border bg-card p-1">
      {RANGE_PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          aria-pressed={preset.id === range.id}
          aria-label={preset.label}
          title={preset.label}
          onClick={() => setRange(preset)}
          className={cn(
            "h-8 min-w-10 cursor-pointer rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
            preset.id === range.id && "bg-primary/10 text-primary-text hover:text-primary-text",
          )}
        >
          {preset.short}
        </button>
      ))}
    </div>
  );
}
