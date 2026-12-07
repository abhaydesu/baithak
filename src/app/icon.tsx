import { ImageResponse } from "next/og";

import { MARK_DATA_URL, markWidth } from "@/lib/og/mark";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Favicon: the "b" on its own, as big as it goes, so it reads in a light or dark tab. */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <img src={MARK_DATA_URL} width={markWidth(62)} height={62} alt="" />
      </div>
    ),
    size,
  );
}
