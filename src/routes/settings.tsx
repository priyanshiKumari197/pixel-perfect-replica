import { createFileRoute } from "@tanstack/react-router";

import { SettingsScreen } from "@/screens/settings";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings | FINORA" },
      { name: "description", content: "Profile, notification, theme and language preferences." },
      { property: "og:title", content: "Settings | FINORA" },
      {
        property: "og:description",
        content: "Profile, notification, theme and language preferences.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsScreen,
});
