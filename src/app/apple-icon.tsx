import { ImageResponse } from "next/og";

import { MARK_DATA_URL, markWidth } from "@/lib/og/mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** The "b" on a lemon tile, for home screens. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f7ec8b",
        }}
      >
        <img src={MARK_DATA_URL} width={markWidth(116)} height={116} alt="" />
      </div>
    ),
    size,
  );
}
