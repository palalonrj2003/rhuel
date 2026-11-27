import { createFileRoute } from "@tanstack/react-router";
import { RhuelStorefront } from "@/components/rhuel-storefront";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RHUEL — Fashion That Moves With You" },
      {
        name: "description",
        content: "Discover RHUEL’s new collection: everyday essentials, considered style, and a look that moves with you.",
      },
      { property: "og:title", content: "RHUEL — Fashion That Moves With You" },
      {
        property: "og:description",
        content: "Discover RHUEL’s new collection: everyday essentials, considered style, and a look that moves with you.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RhuelStorefront,
});
