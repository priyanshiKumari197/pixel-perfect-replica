import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ALL = "all";

function SearchField({ value, onChange, placeholder }) {
  const [text, setText] = useState(value);
  const sent = useRef(value);

  // Follow outside changes (cleared filters, browser back) without undoing what is being typed.
  useEffect(() => {
    if (value !== sent.current) {
      sent.current = value;
      setText(value);
    }
  }, [value]);

  useEffect(() => {
    if (text === sent.current) return undefined;
    const timer = setTimeout(() => {
      sent.current = text;
      onChange(text);
    }, 200);
    return () => clearTimeout(timer);
  }, [text, onChange]);

  return (
    <div className="relative min-w-0 grow basis-full sm:max-w-72 sm:basis-52">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10 pl-9"
      />
    </div>
  );
}

// selects: [{ key: "status", label: "All statuses", options: [...] }]
export function FilterBar({ filters, setFilters, placeholder, selects = [], children }) {
  const isFiltered = Boolean(filters.q || selects.some(({ key }) => filters[key]));
  const searchRef = useRef(setFilters);
  searchRef.current = setFilters;
  const [handleSearch] = useState(() => (q) => searchRef.current({ q }));
  return (
    <div className="flex flex-wrap items-center gap-2 p-4 md:px-5">
      <SearchField value={filters.q ?? ""} onChange={handleSearch} placeholder={placeholder} />
      {selects.map(({ key, label, options }) => (
        <Select
          key={key}
          value={filters[key] ?? ALL}
          onValueChange={(value) => setFilters({ [key]: value === ALL ? "" : value })}
        >
          <SelectTrigger className="h-10 min-w-0 flex-1 basis-36 sm:max-w-44" aria-label={label}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{label}</SelectItem>
            {options.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}
      {isFiltered && (
        <Button
          variant="ghost"
          className="h-10"
          onClick={() =>
            setFilters({ q: "", ...Object.fromEntries(selects.map(({ key }) => [key, ""])) })
          }
        >
          Clear
        </Button>
      )}
      {children && <div className="flex gap-2 sm:ml-auto">{children}</div>}
    </div>
  );
}
