import { createFileRoute } from "@tanstack/react-router";

import { tableSearchSchema } from "@/lib/table-search";
import { PaymentsScreen } from "@/screens/payments";

export const Route = createFileRoute("/payments")({
  validateSearch: tableSearchSchema,
  head: () => ({
    meta: [
      { title: "Payments | FINORA" },
      { name: "description", content: "Monitor settled, pending and failed payments." },
      { property: "og:title", content: "Payments | FINORA" },
      { property: "og:description", content: "Monitor settled, pending and failed payments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PaymentsScreen,
});
