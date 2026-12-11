import { ImageResponse } from "next/og";
import { BRAND_NAVY, brandDataUrl } from "../lib/brand-image.ts";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon: the mark on the brand navy, so it reads on any wallpaper. */
export default async function AppleIcon() {
  const mark = await brandDataUrl("aryon-mark-on-dark.svg");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: BRAND_NAVY }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mark} width={124} height={93} alt="" />
      </div>
    ),
    size,
  );
}
