import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FACTURO",
    short_name: "FACTURO",
    start_url: "/connexion",
    display: "standalone",
    background_color: "#020618",
    theme_color: "#020618",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
