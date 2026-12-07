import type { ReactElement, ReactNode } from "react";

import { Face, LEGS } from "@/app/components/landing/faces";
import { PAINT } from "@/app/components/landing/palette";
import { sceneFor, type Scene, type Spot } from "@/app/components/landing/scenes";
import { BODY } from "@/app/components/landing/shapes";
import GameGlyph from "@/app/components/GameGlyph";
import { artFor } from "@/lib/gameArt";

/* The site's characters and game objects as still SVG pictures, for the share
   cards: the same shapes, with the poses the site does in CSS written out. */

/** Attributes SVG spells in camelCase; React's other names become kebab-case. */
const KEEP = new Set(["viewBox"]);
const escape = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** Writes out plain SVG elements, and components without hooks. */
export function toSvg(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (Array.isArray(node)) return node.map(toSvg).join("");
  if (typeof node !== "object") return escape(String(node));
  const { type, props } = node as ReactElement<Record<string, unknown>>;
  const children = props.children as ReactNode;
  // A game object's own <svg>, without the shadow under it
  if (type === "svg") return toSvg((children as ReactNode[]).slice(1));
  if (typeof type === "function") return toSvg((type as (p: unknown) => ReactNode)(props));
  if (typeof type !== "string") return toSvg(children);
  const attrs = Object.entries(props)
    .filter(([k, v]) => (typeof v === "string" || typeof v === "number") && k !== "className" && k !== "children")
    .map(([k, v]) => ` ${KEEP.has(k) ? k : k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}="${escape(String(v))}"`);
  return `<${type}${attrs.join("")}>${toSvg(children)}</${type}>`;
}

/** One of the regulars, in a box 168 wide and 184 tall. */
function Figure({ kind, pose = "rest", limb = "#1c1917" }: Scene["who"][number] & { limb?: string }) {
  const body = BODY[kind];
  return (
    <g>
      <g fill="none" stroke={limb} strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round">
        {LEGS.stand(body.hip).map((d) => (
          <path key={d} d={d} />
        ))}
        {(["left", "right"] as const).map((side) => {
          const s = side === "left" ? 1 : -1;
          return (
            <g key={side} transform={`translate(${-s * body.shoulder} 12) scale(${s} 1)`}>
              <path d="M10-2C-4 0-14 10-17 27" transform={`rotate(${pose === "cheer" || pose === side ? 108 : 0})`} />
            </g>
          );
        })}
      </g>
      {kind === "chhotu" && <path d="M26-52C22-68 34-78 52-78C54-63 44-51 26-52Z" fill="#0d7a50" />}
      <path d={body.d} fill={PAINT[kind]} stroke={PAINT[kind]} strokeWidth={body.soft} strokeLinejoin="round" />
      <g fill="#1c1917">
        <Face kind={kind} />
      </g>
    </g>
  );
}

const dataUrl = (viewBox: string, children: ReactNode) =>
  `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" font-family="Helvetica, Arial, sans-serif">${toSvg(children)}</svg>`,
  ).toString("base64")}`;

/** Places something `w` by `h`, whose middle is (cx, cy), on a 600-wide square. */
const place = ([x, y, width, turn = 0]: Spot, w: number, cx: number, cy: number) =>
  `translate(${x * 6} ${y * 6}) rotate(${turn}) scale(${(width * 6) / w}) translate(${-cx} ${-cy})`;

/** A game's picture, as on its card. Square. */
export function sceneUrl(slug: string) {
  const s = sceneFor(slug);
  const glyph = (
    <g key="glyph" transform={place(s.glyph, 120, 60, 60)}>
      <GameGlyph kind={artFor(slug).glyph} />
    </g>
  );
  return dataUrl("0 0 600 600", [
    s.behind && glyph,
    ...s.who.map((w) => (
      <g key={w.kind} transform={place(w.at, 168, 0, 16)}>
        <Figure {...w} />
      </g>
    )),
    !s.behind && glyph,
  ]);
}

/** All five regulars in a row, 1040 by 250, cut off at the knees. */
export function crowdUrl() {
  const poses = ["rest", "cheer", "left", "cheer", "right"] as const;
  return dataUrl(
    "0 0 1040 250",
    (["mukhiya", "chupa", "rangu", "dhoom", "chhotu"] as const).map((kind, i) => (
      <g key={kind} transform={`translate(${104 + i * 208} 128) scale(1.42)`}>
        <Figure kind={kind} pose={poses[i]} at={[0, 0, 0]} />
      </g>
    )),
  );
}
