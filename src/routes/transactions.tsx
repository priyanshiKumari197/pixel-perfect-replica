import { createFileRoute } from "@tanstack/react-router";

import { tableSearchSchema } from "@/lib/table-search";
import { TransactionsScreen } from "@/screens/transactions";

export const Route = createFileRoute("/transactions")({
  validateSearch: tableSearchSchema,
  head: () => ({
    meta: [
      { title: "Transactions | FINORA" },
      { name: "description", content: "Search, filter and export the transaction ledger." },
      { property: "og:title", content: "Transactions | FINORA" },
      { property: "og:description", content: "Search, filter and export the transaction ledger." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TransactionsScreen,
});
