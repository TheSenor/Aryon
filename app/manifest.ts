import type { MetadataRoute } from "next";

/** Lets a student add Aryon to the home screen with its own name and icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Aryon",
    short_name: "Aryon",
    description: "Your study command center, built on your Canvas deadlines.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F9FC",
    theme_color: "#0B1736",
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/apple-icon", type: "image/png", sizes: "180x180" },
    ],
  };
}
