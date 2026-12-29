import { createFileRoute } from "@tanstack/react-router";

import { tableSearchSchema } from "@/lib/table-search";
import { LoansScreen } from "@/screens/loans";

export const Route = createFileRoute("/loans")({
  validateSearch: tableSearchSchema,
  head: () => ({
    meta: [
      { title: "Loans | FINORA" },
      { name: "description", content: "Review loan applications and record decisions." },
      { property: "og:title", content: "Loans | FINORA" },
      { property: "og:description", content: "Review loan applications and record decisions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoansScreen,
});
