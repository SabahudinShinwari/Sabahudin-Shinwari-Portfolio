import { ImageResponse } from "next/og";
import { getContent } from "@/lib/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Portfolio";

/** The picture shown when the link is shared on LinkedIn, WhatsApp and similar apps. */
export default async function Image() {
  const { profile } = await getContent();
  const dots = ["#f5b83d", "#59c9b5", "#ff8b7a", "#86acff", "#d7a1f2"];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#0f1c30", color: "#ecf2fa" }}>
        <div style={{ display: "flex", gap: 22 }}>{dots.map((d) => <div key={d} style={{ width: 40, height: 40, borderRadius: 40, background: d }} />)}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, letterSpacing: -2, lineHeight: 1.05 }}>{profile.name}</div>
          <div style={{ fontSize: 40, color: "#adbdd2", marginTop: 26, lineHeight: 1.3 }}>{profile.headline}</div>
        </div>
      </div>
    ),
    size,
  );
}
