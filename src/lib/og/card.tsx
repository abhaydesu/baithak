import { ImageResponse } from "next/og";

import { fieldFor } from "@/app/components/landing/scenes";
import { crowdUrl, sceneUrl } from "./art";
import { MARK_DATA_URL, markWidth } from "./mark";

/** Share cards are 1200×630, the size WhatsApp, X and LinkedIn expect. */
export const OG_SIZE = { width: 1200, height: 630 };

/**
 * Plus Jakarta Sans, to match the site's headings. Fetched from Google Fonts
 * when the card renders (usually once, at build time); if that fails the card
 * falls back to the default font rather than breaking.
 */
async function loadDisplayFont() {
  try {
    const css = await (
      await fetch("https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600")
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    return await (await fetch(url)).arrayBuffer();
  } catch {
    return null;
  }
}

/**
 * A share card: the logo, a big title and one line underneath. A game's card
 * is in its own colour with its picture on the right; without a `slug` it's
 * the plain page with everyone along the bottom. Used by every
 * opengraph-image route.
 */
export async function shareCard({
  slug,
  title,
  subtitle,
}: {
  slug?: string;
  title: string;
  subtitle: string;
}) {
  const field = slug ? fieldFor(slug) : { color: "#fbfaf8", on: "#1c1917", deep: false };
  const display = await loadDisplayFont();
  const longestWord = Math.max(...title.split(" ").map((w) => w.length));
  const titleSize = !slug ? 104 : longestWord > 10 ? 84 : title.length > 16 ? 92 : 112;

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: slug ? "space-between" : "flex-start",
          padding: "64px 72px",
          background: field.color,
          color: field.on,
          fontFamily: display ? "Jakarta" : undefined,
          fontWeight: 600,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-end", gap: 2 }}>
          {/* next/og renders plain <img>; next/image doesn't apply here. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MARK_DATA_URL} width={markWidth(45)} height={45} alt="" style={{ marginBottom: 9 }} />
          <div style={{ fontSize: 58, letterSpacing: -2.6, lineHeight: 1 }}>aithak</div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: slug ? 560 : 1056,
            marginTop: slug ? 0 : 52,
          }}
        >
          <div style={{ fontSize: titleSize, letterSpacing: titleSize * -0.035, lineHeight: 1.02 }}>{title}</div>
          <div style={{ fontSize: 32, lineHeight: 1.35, marginTop: 24, opacity: 0.75 }}>
            {subtitle}
          </div>
        </div>
        {slug ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={sceneUrl(slug)} width={600} height={600} alt="" style={{ position: "absolute", right: 0, top: 30 }} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={crowdUrl()} width={1040} height={250} alt="" style={{ position: "absolute", left: 80, bottom: 0 }} />
        )}
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: display ? [{ name: "Jakarta", data: display, weight: 600, style: "normal" }] : undefined,
    },
  );
}
