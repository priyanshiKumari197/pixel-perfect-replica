import { createFileRoute } from "@tanstack/react-router";

import { tableSearchSchema } from "@/lib/table-search";
import { CustomersScreen } from "@/screens/customers";

export const Route = createFileRoute("/customers/")({
  validateSearch: tableSearchSchema,
  head: () => ({
    meta: [
      { title: "Customers | FINORA" },
      { name: "description", content: "Find, filter and add bank customers." },
      { property: "og:title", content: "Customers | FINORA" },
      { property: "og:description", content: "Find, filter and add bank customers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CustomersScreen,
});
