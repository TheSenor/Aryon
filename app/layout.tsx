import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { restoreThemeScript } from "../lib/theme.ts";
import { Shell } from "./ui/shell.tsx";
import { ThemePicker } from "./ui/theme-picker.tsx";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Aryon",
  description: "Your Canvas deadlines in one calm list.",
};

export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: restoreThemeScript }} /></head>
      <body>
        <ThemePicker />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
