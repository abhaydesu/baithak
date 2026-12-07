import { describe, expect, it } from "vitest";

import { SCENES } from "@/app/components/landing/scenes";
import { crowdUrl, sceneUrl, toSvg } from "./art";

const decode = (url: string) => Buffer.from(url.split(",")[1], "base64").toString();

describe("share card art", () => {
  it("writes React's attribute names the way SVG spells them", () => {
    expect(toSvg(<path d="M0 0" strokeWidth={4} className="x" />)).toBe('<path d="M0 0" stroke-width="4"></path>');
    expect(toSvg([null, false, <text key="t">{"<3"}</text>])).toBe("<text>&lt;3</text>");
  });
  it("draws every game's picture as well-formed SVG", () => {
    for (const url of [...Object.keys(SCENES).map(sceneUrl), crowdUrl()]) {
      const doc = new DOMParser().parseFromString(decode(url), "image/svg+xml");
      expect(doc.querySelector("parsererror")).toBeNull();
      expect(decode(url)).not.toMatch(/undefined|NaN|\[object/);
    }
  });
});
