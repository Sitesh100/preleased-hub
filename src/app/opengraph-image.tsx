// Default social share image for every page that doesn't set its own (property pages use the listing photo).
import { ImageResponse } from "next/og";

export const alt = "PreleaseHub – hospitality real estate in India";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#0A1A2E", color: "white" }}>
        <div style={{ fontSize: 34, letterSpacing: 6, color: "#C5A028" }}>PRELEASEHUB</div>
        <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.1, marginTop: 24, maxWidth: 1000 }}>
          Where hospitality properties meet the right investors and operators.
        </div>
        <div style={{ fontSize: 30, marginTop: 32, color: "rgba(255,255,255,0.7)" }}>
          Hotels · Resorts · Pre-leased assets · Across India
        </div>
      </div>
    ),
    size,
  );
}
