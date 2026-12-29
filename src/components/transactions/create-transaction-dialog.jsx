import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { SelectField, TextField } from "@/components/shared/form-field";
import { StatusBadge } from "@/components/shared/status-badge";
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
import { PAYMENT_METHODS, PAYMENT_TYPES, TRANSACTION_TYPES } from "@/data/constants";
import { inr } from "@/lib/format";
import { validateTransaction } from "@/lib/validation";

function CustomerPicker({ account, onSelect, error }) {
  const { accounts } = useFinora();
  const [query, setQuery] = useState("");
  const matches = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return [];
    return accounts
      .filter(
        (row) =>
          row.customerName.toLowerCase().includes(text) ||
          row.customerId.toLowerCase().includes(text),
      )
      .slice(0, 5);
  }, [accounts, query]);

  if (account) {
    return (
      <div className="space-y-1.5">
        <p className="text-sm font-medium">Customer</p>
        <div className="flex items-center gap-3 rounded-lg border p-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{account.customerName}</p>
            <p className="tabular text-xs text-muted-foreground">
              {account.type} {account.number}, {inr(account.balance)} available
            </p>
          </div>
          <StatusBadge status={account.status} />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Change customer"
            onClick={() => onSelect(null)}
          >
            <X />
          </Button>
        </div>
        {error && (
          <p role="alert" className="text-xs text-destructive-text">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <TextField
        id="transaction-customer"
        label="Customer"
        placeholder="Type a name or customer ID"
        autoComplete="off"
        value={query}
        error={error}
        onChange={setQuery}
      />
      {query.trim() && (
        <ul className="mt-1.5 rounded-lg border p-1">
          {matches.map((row) => (
            <li key={row.id}>
              <button
                type="button"
                onClick={() => onSelect(row.customerId)}
                className="flex min-h-10 w-full cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 text-left text-sm hover:bg-accent"
              >
                <span className="truncate">{row.customerName}</span>
                <span className="tabular text-xs text-muted-foreground">{row.customerId}</span>
              </button>
            </li>
          ))}
          {!matches.length && (
            <li className="p-3 text-sm text-muted-foreground">No customer matches.</li>
          )}
        </ul>
      )}
    </div>
  );
}

function TransactionForm({ initialCustomerId, onClose }) {
  const { accounts, addTransaction } = useFinora();
  const [values, setValues] = useState({
    customerId: initialCustomerId ?? null,
    type: "Deposit",
    amount: "",
    method: "UPI",
    paymentType: PAYMENT_TYPES[0],
  });
  const [errors, setErrors] = useState({});
  const account = accounts.find((row) => row.customerId === values.customerId) ?? null;

  const change = (patch) => {
    setValues((previous) => ({ ...previous, ...patch }));
    setErrors({});
  };

  function handleSubmit(event) {
    event.preventDefault();
    const found = validateTransaction(values, account);
    setErrors(found);
    if (Object.keys(found).length) return;
    const transaction = addTransaction(values, {
      id: account.customerId,
      name: account.customerName,
    });
    onClose();
    toast.success(`${transaction.type} of ${inr(transaction.amount)} recorded`, {
      description: `${transaction.id}, ${transaction.customerName}`,
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <CustomerPicker
        account={account}
        error={errors.customerId}
        onSelect={(customerId) => change({ customerId })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          id="transaction-type"
          label="Type"
          value={values.type}
          options={TRANSACTION_TYPES}
          onChange={(type) => change({ type, method: PAYMENT_METHODS[type][0] })}
        />
        <TextField
          id="transaction-amount"
          label="Amount (₹)"
          type="number"
          inputMode="decimal"
          min="1"
          value={values.amount}
          error={errors.amount}
          onChange={(amount) => change({ amount })}
        />
        <SelectField
          id="transaction-method"
          label="Payment method"
          value={values.method}
          options={PAYMENT_METHODS[values.type]}
          error={errors.method}
          onChange={(method) => change({ method })}
        />
        {values.type === "Payment" && (
          <SelectField
            id="transaction-payment-type"
            label="Payment for"
            value={values.paymentType}
            options={PAYMENT_TYPES}
            onChange={(paymentType) => change({ paymentType })}
          />
        )}
      </div>
      <DialogFooter className="pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Create transaction</Button>
      </DialogFooter>
    </form>
  );
}

export function CreateTransactionDialog({ open, onOpenChange, customerId }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create transaction</DialogTitle>
          <DialogDescription>Recorded in the demo ledger. No real money moves.</DialogDescription>
        </DialogHeader>
        <TransactionForm initialCustomerId={customerId} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
