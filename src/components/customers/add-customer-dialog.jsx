import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { SelectField, TextField } from "@/components/shared/form-field";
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
import { ACCOUNT_TYPES } from "@/data/constants";
import { validateCustomer } from "@/lib/validation";

const EMPTY = { name: "", email: "", phone: "", accountType: "", branch: "Mumbai" };
const BRANCHES = [
  "Mumbai",
  "Bengaluru",
  "Delhi",
  "Pune",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Ahmedabad",
];

function CustomerForm({ onClose }) {
  const { customers, addCustomer } = useFinora();
  const navigate = useNavigate();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const field = (key) => ({
    id: `customer-${key}`,
    value: values[key],
    error: errors[key],
    onChange: (value) => {
      setValues((previous) => ({ ...previous, [key]: value }));
      setErrors((previous) => ({ ...previous, [key]: undefined }));
    },
  });

  function handleSubmit(event) {
    event.preventDefault();
    const found = validateCustomer(values, customers);
    setErrors(found);
    if (Object.keys(found).length) return;
    const customer = addCustomer(values);
    onClose();
    toast.success(`${customer.name} added`, {
      description: `${customer.id}, ${customer.accountType.toLowerCase()} account`,
      action: {
        label: "View profile",
        onClick: () =>
          navigate({ to: "/customers/$customerId", params: { customerId: customer.id } }),
      },
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <TextField label="Full name" autoComplete="off" {...field("name")} />
      <TextField label="Email" type="email" autoComplete="off" {...field("email")} />
      <TextField
        label="Phone (10 digits)"
        type="tel"
        inputMode="numeric"
        autoComplete="off"
        {...field("phone")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Account type" options={ACCOUNT_TYPES} {...field("accountType")} />
        <SelectField label="Branch" options={BRANCHES} {...field("branch")} />
      </div>
      <DialogFooter className="pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Add customer</Button>
      </DialogFooter>
    </form>
  );
}

export function AddCustomerDialog({ open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add customer</DialogTitle>
          <DialogDescription>Saved in this browser only. Use made-up details.</DialogDescription>
        </DialogHeader>
        <CustomerForm onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
