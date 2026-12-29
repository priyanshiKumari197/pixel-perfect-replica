import { useState } from "react";
import { Snowflake, Sun } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useFinora } from "@/context/finora-store";

export function AccountStatusButton({ account, size = "sm" }) {
  const { setAccountStatus } = useFinora();
  const [open, setOpen] = useState(false);
  const isFrozen = account.status === "Frozen";
  const label = isFrozen ? "Unfreeze" : "Freeze";
  const Icon = isFrozen ? Sun : Snowflake;

  function handleConfirm() {
    setAccountStatus(account.id, isFrozen ? "Active" : "Frozen");
    toast.success(`${account.id} ${isFrozen ? "unfrozen" : "frozen"}`, {
      description: account.customerName,
    });
  }

  return (
    <>
      <Button
        variant="outline"
        size={size}
        onClick={() => setOpen(true)}
        aria-label={`${label} ${account.id}`}
      >
        <Icon /> {label}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`${label} ${account.id}?`}
        description={
          isFrozen
            ? `${account.customerName} will be able to move money again.`
            : `${account.customerName} won't be able to deposit, withdraw or pay until it is unfrozen.`
        }
        confirmLabel={`${label} account`}
        destructive={!isFrozen}
        onConfirm={handleConfirm}
      />
    </>
  );
}
