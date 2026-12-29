import { createFileRoute } from "@tanstack/react-router";

import { tableSearchSchema } from "@/lib/table-search";
import { AccountsScreen } from "@/screens/accounts";

export const Route = createFileRoute("/accounts")({
  validateSearch: tableSearchSchema,
  head: () => ({
    meta: [
      { title: "Accounts | FINORA" },
      { name: "description", content: "Balances and access for every customer account." },
      { property: "og:title", content: "Accounts | FINORA" },
      { property: "og:description", content: "Balances and access for every customer account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AccountsScreen,
});
