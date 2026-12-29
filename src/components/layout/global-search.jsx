import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeftRight, HandCoins, Search, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useFinora } from "@/context/finora-store";
import { inr } from "@/lib/format";

const LIMIT = 5;

function findMatches(rows, query, keys) {
  const matches = [];
  for (const row of rows) {
    if (keys.some((key) => row[key].toLowerCase().includes(query))) matches.push(row);
    if (matches.length === LIMIT) break;
  }
  return matches;
}

export function GlobalSearch() {
  const { customers, transactions, loans } = useFinora();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const groups = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return [];
    return [
      {
        label: "Customers",
        icon: UserRound,
        items: findMatches(customers, text, ["name", "id", "email"]).map((row) => ({
          id: row.id,
          title: row.name,
          detail: row.id,
          target: { to: "/customers/$customerId", params: { customerId: row.id } },
        })),
      },
      {
        label: "Transactions",
        icon: ArrowLeftRight,
        items: findMatches(transactions, text, ["id", "customerName"]).map((row) => ({
          id: row.id,
          title: `${row.customerName}, ${inr(row.amount)}`,
          detail: row.id,
          target: { to: "/transactions", search: { view: row.id } },
        })),
      },
      {
        label: "Loans",
        icon: HandCoins,
        items: findMatches(loans, text, ["id", "customerName"]).map((row) => ({
          id: row.id,
          title: `${row.customerName}, ${row.type}`,
          detail: row.id,
          target: { to: "/loans", search: { view: row.id } },
        })),
      },
    ].filter((group) => group.items.length > 0);
  }, [query, customers, transactions, loans]);

  function select(target) {
    setOpen(false);
    setQuery("");
    navigate(target);
  }

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        aria-label="Search the bank"
        className="size-10 bg-background px-0 font-normal text-muted-foreground lg:w-60 lg:justify-start lg:px-3"
      >
        <Search />
        <span className="hidden lg:inline">Search the bank</span>
        <kbd className="ml-auto hidden rounded border bg-card px-1.5 font-sans text-xs lg:inline">
          Ctrl K
        </kbd>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="top-[12%] translate-y-0 gap-0 overflow-hidden p-0 sm:p-0">
          <DialogTitle className="sr-only">Search the bank</DialogTitle>
          <DialogDescription className="sr-only">
            Find customers, transactions and loans
          </DialogDescription>
          <Command shouldFilter={false} className="bg-card">
            <CommandInput
              value={query}
              onValueChange={setQuery}
              placeholder="Name, email or ID"
              className="h-14 pr-8 text-base"
            />
            <CommandList className="max-h-[55dvh]">
              {!query.trim() && (
                <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                  Find a customer, transaction or loan.
                </p>
              )}
              {query.trim() && <CommandEmpty>Nothing matches "{query}".</CommandEmpty>}
              {groups.map(({ label, icon: Icon, items }) => (
                <CommandGroup key={label} heading={label} className="p-2">
                  {items.map((item) => (
                    <CommandItem
                      key={item.id}
                      value={item.id}
                      onSelect={() => select(item.target)}
                      className="h-11 cursor-pointer gap-3"
                    >
                      <Icon className="text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate">{item.title}</span>
                      <span className="tabular text-xs text-muted-foreground">{item.detail}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
