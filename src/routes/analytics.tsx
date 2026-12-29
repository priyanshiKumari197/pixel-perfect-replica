import { createFileRoute } from "@tanstack/react-router";

import { AnalyticsScreen } from "@/screens/analytics";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics | FINORA" },
      { name: "description", content: "Income, customer growth, loans and transaction volume." },
      { property: "og:title", content: "Analytics | FINORA" },
      {
        property: "og:description",
        content: "Income, customer growth, loans and transaction volume.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AnalyticsScreen,
});
