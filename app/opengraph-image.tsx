import { ImageResponse } from "next/og";
import { BRAND_PAPER, brandDataUrl } from "../lib/brand-image.ts";

export const alt = "Aryon: what to do next, from your Canvas deadlines";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The share preview: the full logo and the one-line promise, on the light paper. */
export default async function OpenGraphImage() {
  const logo = await brandDataUrl("aryon-logo.svg");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36, background: BRAND_PAPER }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={300} height={264} alt="" />
        <div style={{ fontSize: 40, color: "#1B2A4E", letterSpacing: -0.5 }}>Your study command center, built on your Canvas deadlines.</div>
      </div>
    ),
    size,
  );
}
