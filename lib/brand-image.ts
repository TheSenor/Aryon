import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** A logo file from public/brand as a data URL, for images drawn at build time. */
export async function brandDataUrl(name: "aryon-mark.svg" | "aryon-mark-on-dark.svg" | "aryon-logo.svg") {
  const svg = await readFile(join(process.cwd(), "public", "brand", name));
  return `data:image/svg+xml;base64,${svg.toString("base64")}`;
}

/** The brand navy from the logo's wordmark. */
export const BRAND_NAVY = "#0B1736";
export const BRAND_PAPER = "#F7F9FC";
