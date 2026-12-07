/**
 * The logo: a "b" that's one of the cast, a flat tomato cut-out with a face,
 * sitting on the line. It's the first letter of the word "baithak" in the
 * header and share cards, and stands alone in the footer, the favicon and the
 * home-screen icon. The same colours in both themes.
 */
export const MARK = {
  width: 140,
  height: 190,
  color: "#ff5a36",
  ink: "#1c1917",
  /** A round-topped stem running into a round belly, flat along the bottom */
  body: "M0 22A22 22 0 0 1 44 22V65.2A66 66 0 1 1 74 190H20A20 20 0 0 1 0 170Z",
  eyes: [
    { cx: 56, cy: 115 },
    { cx: 96, cy: 115 },
  ],
  eye: { rx: 8.5, ry: 12 },
  smile: "M60 140C68 153 84 153 92 140",
  smileWidth: 9,
} as const;

/** The mark's width at a given height. */
export const markWidth = (height: number) => Math.round((height * MARK.width) / MARK.height);

export const MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MARK.width} ${MARK.height}"><path d="${MARK.body}" fill="${MARK.color}"/>${MARK.eyes
  .map((e) => `<ellipse cx="${e.cx}" cy="${e.cy}" rx="${MARK.eye.rx}" ry="${MARK.eye.ry}" fill="${MARK.ink}"/>`)
  .join("")}<path d="${MARK.smile}" fill="none" stroke="${MARK.ink}" stroke-width="${MARK.smileWidth}" stroke-linecap="round"/></svg>`;

export const MARK_DATA_URL = `data:image/svg+xml;base64,${btoa(MARK_SVG)}`;
