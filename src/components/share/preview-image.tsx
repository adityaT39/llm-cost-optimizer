import { ImageResponse } from "next/og";
import type { ReactNode } from "react";

export const PREVIEW_SIZE = { width: 1200, height: 630 };

/** globals.css can't reach images, so these repeat its light colours. */
const COLORS = {
  background: "#0b7a4b",
  text: "#ffffff",
  soft: "#e2f3ea",
};

/** The picture platforms show with a link. Only flexbox works in here. */
export function createPreviewImage({
  lead,
  headline,
  footer,
}: {
  lead: string;
  headline: string;
  footer: ReactNode;
}): ImageResponse {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: COLORS.background,
        color: COLORS.text,
      }}
    >
      <div style={{ display: "flex", fontSize: 36 }}>Overtoken</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 44, color: COLORS.soft }}>
          {lead}
        </div>
        <div
          style={{
            display: "flex",
            // Shrinks long figures so they stay on one line.
            fontSize: Math.min(150, 1700 / headline.length),
            letterSpacing: "-0.03em",
          }}
        >
          {headline}
        </div>
      </div>
      <div style={{ display: "flex", fontSize: 34, color: COLORS.soft }}>
        {footer}
      </div>
    </div>,
    PREVIEW_SIZE,
  );
}
