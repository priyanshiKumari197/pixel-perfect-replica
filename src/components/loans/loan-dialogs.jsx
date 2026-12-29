import { useState } from "react";
import { Check, Circle, X } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DetailList } from "@/components/shared/panel";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useFinora } from "@/context/finora-store";
import { monthlyInstalment } from "@/lib/finance";
import { formatDate, inr } from "@/lib/format";
import { cn } from "@/lib/utils";

function ApprovalSteps({ loan }) {
  const isPending = loan.status === "Pending";
  const isRejected = loan.status === "Rejected";
  const steps = [
    {
      label: "Application received",
      detail: formatDate(loan.date),
      icon: Check,
      tone: "text-success-text",
    },
    {
      label: "Credit check complete",
      detail: `Score ${loan.creditScore}`,
      icon: Check,
      tone: "text-success-text",
    },
    {
      label: isPending ? "Decision needed" : loan.status,
      detail: isPending
        ? "Approve or reject below"
        : (loan.note ?? (loan.decidedOn ? formatDate(loan.decidedOn) : "Decision recorded")),
      icon: isPending ? Circle : isRejected ? X : Check,
      tone: isPending
        ? "text-warning-text"
        : isRejected
          ? "text-destructive-text"
          : "text-success-text",
    },
  ];
  return (
    <ol className="space-y-3 border-t pt-4">
      {steps.map(({ label, detail, icon: Icon, tone }) => (
        <li key={label} className="grid grid-cols-[1.25rem_1fr] gap-2 text-sm">
          <Icon className={cn("mt-0.5 size-4", tone)} />
          <span>
            <span className="font-medium">{label}</span>
            <span className="block text-xs break-words text-muted-foreground">{detail}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

export function LoanDialog({ loan, onClose, onDecide }) {
  return (
    <Dialog open={Boolean(loan)} onOpenChange={(open) => !open && onClose()}>
      {loan && (
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{loan.type}</DialogTitle>
            <DialogDescription>
              {loan.id}, {loan.customerName}
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-between gap-4 rounded-lg bg-muted p-4">
            <p className="tabular text-2xl font-semibold">{inr(loan.amount)}</p>
            <StatusBadge status={loan.status} />
          </div>
          <DetailList
            items={[
              ["Interest rate", `${loan.rate}% a year`],
              ["Term", `${loan.months} months`],
              [
                "Estimated monthly payment",
                inr(monthlyInstalment(loan.amount, loan.rate, loan.months)),
              ],
              ["Credit score", loan.creditScore],
            ]}
          />
          <ApprovalSteps loan={loan} />
          <DialogFooter>
            {loan.status === "Pending" ? (
              <>
                <Button variant="outline" onClick={() => onDecide("Rejected")}>
                  Reject
                </Button>
                <Button onClick={() => onDecide("Approved")}>Approve loan</Button>
              </>
            ) : (
              <Button onClick={onClose}>Done</Button>
            )}
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}

export function DecisionDialog({ decision, onClose }) {
  const { decideLoan, undoLoanDecision } = useFinora();
  const [reason, setReason] = useState("");
  if (!decision) return null;
  const { loan, status } = decision;
  const isReject = status === "Rejected";

  function handleConfirm() {
    decideLoan(loan.id, status, isReject ? reason.trim() : null);
    toast.success(`${loan.id} ${status.toLowerCase()}`, {
      description: `${loan.customerName}, ${inr(loan.amount)}`,
      action: { label: "Undo", onClick: () => undoLoanDecision(loan.id) },
    });
  }

  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={`${isReject ? "Reject" : "Approve"} ${loan.id}?`}
      description={`${loan.type} of ${inr(loan.amount)} for ${loan.customerName}.`}
      confirmLabel={isReject ? "Reject loan" : "Approve loan"}
      destructive={isReject}
      confirmDisabled={isReject && !reason.trim()}
      onConfirm={handleConfirm}
    >
      {isReject && (
        <div className="space-y-1.5">
          <Label htmlFor="reject-reason">Reason (required)</Label>
          <Textarea
            id="reject-reason"
            value={reason}
            maxLength={200}
            placeholder="For example, income could not be verified"
            onChange={(event) => setReason(event.target.value)}
          />
        </div>
      )}
    </ConfirmDialog>
  );
}
