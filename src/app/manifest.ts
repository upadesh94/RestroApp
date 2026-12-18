import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DineLoop — Your table. Your way.",
    short_name: "DineLoop",
    description:
      "Multi-tenant cafe discovery, QR/NFC digital menus, shared table ordering, KDS, and loyalty platform.",
    start_url: "/",
    display: "standalone",
    background_color: "#0E0C0B",
    theme_color: "#F58220",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
