import { cn } from "@/lib/utils";

export function Logo({ className, wordmarkClassName }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <svg viewBox="0 0 32 32" className="size-9 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="8" className="fill-primary" />
        <path d="M9 8h14v4.5H13.5V24H9z" className="fill-primary-foreground" />
        <path d="M16 15h7v4.5h-7z" className="fill-primary-foreground opacity-65" />
      </svg>
      <span className={cn("text-lg font-bold tracking-wide", wordmarkClassName)}>FINORA</span>
    </span>
  );
}
