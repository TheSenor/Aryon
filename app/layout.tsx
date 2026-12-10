import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Literata } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { restoreThemeScript } from "../lib/theme.ts";
import { Shell } from "./ui/shell.tsx";
import { ThemeColor } from "./ui/theme.tsx";

const ui = Geist({ subsets: ["latin"], variable: "--font-geist" });
const numbers = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
const reading = Literata({ subsets: ["latin"], variable: "--font-literata", weight: ["400", "500"] });

export const metadata: Metadata = {
  title: "Aryon",
  description: "Your Canvas deadlines, ranked and planned, in one calm place.",
};

export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${ui.variable} ${numbers.variable} ${reading.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: restoreThemeScript }} />
        <ThemeColor />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
