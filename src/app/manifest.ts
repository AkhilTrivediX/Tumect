import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tumect - AI Tumor Detection App",
    short_name: "Tumect",
    description: "Scan upload and AI-assisted tumor classification prototype.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#0891b2",
    orientation: "portrait",
    icons: [
      {
        src: "/tumect-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/tumect-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
    categories: ["education", "medical", "productivity"],
  };
}
