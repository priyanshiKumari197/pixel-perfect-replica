import { createFileRoute } from "@tanstack/react-router";

import { DashboardScreen } from "@/screens/dashboard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard | FINORA" },
      {
        name: "description",
        content: "Deposits, withdrawals, customers and loans across the bank at a glance.",
      },
      { property: "og:title", content: "Dashboard | FINORA" },
      {
        property: "og:description",
        content: "Deposits, withdrawals, customers and loans across the bank at a glance.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DashboardScreen,
});
