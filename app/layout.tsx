import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Literata } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { restoreLangScript } from "../lib/i18n.ts";
import { restoreThemeScript } from "../lib/theme.ts";
import { Shell } from "./ui/shell.tsx";
import { ThemeColor } from "./ui/theme.tsx";

const ui = Geist({ subsets: ["latin"], variable: "--font-geist" });
const numbers = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
const reading = Literata({ subsets: ["latin"], variable: "--font-literata", weight: ["400", "500"] });

export const metadata: Metadata = {
  title: "Aryon",
  description: "Your study command center: Aryon reads your Canvas deadlines, ranks them and turns them into a calm daily plan.",
  applicationName: "Aryon",
  appleWebApp: { title: "Aryon", statusBarStyle: "default" },
};

export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${ui.variable} ${numbers.variable} ${reading.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: restoreThemeScript + restoreLangScript }} />
        <ThemeColor />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
