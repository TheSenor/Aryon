import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { Shell } from "./ui/shell.tsx";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Aryon",
  description: "Your Canvas deadlines in one calm list.",
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: [
  { media: "(prefers-color-scheme: light)", color: "#eff5f7" },
  { media: "(prefers-color-scheme: dark)", color: "#172b3b" },
] };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
