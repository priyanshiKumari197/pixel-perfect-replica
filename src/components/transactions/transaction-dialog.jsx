import { Link } from "@tanstack/react-router";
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
import { formatDateTime, inr } from "@/lib/format";

const STATUS_TEXT = {
  Success: "Settled. The money has moved.",
  Pending: "Waiting for confirmation from the payment network.",
  Failed: "Did not complete. No money moved.",
};

export function TransactionDialog({ transaction, onClose }) {
  return (
    <Dialog open={Boolean(transaction)} onOpenChange={(open) => !open && onClose()}>
      {transaction && (
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{transaction.type} details</DialogTitle>
            <DialogDescription>{STATUS_TEXT[transaction.status]}</DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-between gap-4 rounded-lg bg-muted p-4">
            <p className="tabular text-2xl font-semibold">{inr(transaction.amount)}</p>
            <StatusBadge status={transaction.status} />
          </div>
          <DetailList
            items={[
              ["Transaction ID", transaction.id],
              ["Customer", transaction.customerName],
              ["Date and time", formatDateTime(transaction.date)],
              ["Payment method", transaction.method],
              ...(transaction.paymentId
                ? [
                    ["Payment ID", transaction.paymentId],
                    ["Payment for", transaction.paymentType],
                  ]
                : []),
            ]}
          />
          <DialogFooter>
            <Button variant="outline" asChild>
              <Link
                to="/customers/$customerId"
                params={{ customerId: transaction.customerId }}
                onClick={onClose}
              >
                View customer
              </Link>
            </Button>
            <Button onClick={onClose}>Done</Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
