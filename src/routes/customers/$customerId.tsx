import { createFileRoute } from "@tanstack/react-router";

import { CustomerProfileScreen } from "@/screens/customer-profile";

export const Route = createFileRoute("/customers/$customerId")({
  head: () => ({
    meta: [
      { title: "Customer profile | FINORA" },
      { name: "description", content: "Account summary and transaction history for one customer." },
      { property: "og:title", content: "Customer profile | FINORA" },
      {
        property: "og:description",
        content: "Account summary and transaction history for one customer.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CustomerProfileScreen,
});
