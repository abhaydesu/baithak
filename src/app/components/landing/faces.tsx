import type { RegularKind } from "@/lib/regulars";

/* The regulars' legs and faces, apart from Buddy.tsx so the share cards
   (lib/og) can draw them on the server. */

/* Standing, or caught mid-hop */
export const LEGS = {
  stand: (hip: number) => [`M-15 ${hip - 8}V92H-24`, `M15 ${hip - 8}V92H24`],
  hop: (hip: number) => [`M-15 ${hip - 8}L-32 ${hip + 14}L-20 ${hip + 34}L-29 ${hip + 40}`, `M15 ${hip - 8}L30 ${hip + 16}L48 ${hip + 7}L53 ${hip + 16}`],
};

const line = { fill: "none", stroke: "#1c1917", strokeWidth: 4.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function Face({ kind }: { kind: RegularKind }) {
  switch (kind) {
    case "mukhiya": // a proper moustache: runs the show
      return (
        <>
          <g className="buddy-blink">
            <ellipse cx="-15" cy="-2" rx="4.8" ry="6.8" />
            <ellipse cx="15" cy="-2" rx="4.8" ry="6.8" />
          </g>
          <path d="M0 15C-6 10-14 11-18 17C-22 22-27 22-30 18C-28 29-10 31 0 22C10 31 28 29 30 18C27 22 22 22 18 17C14 11 6 10 0 15Z" />
        </>
      );
    case "chupa": // sunglasses, always on
      return (
        <>
          <path d="M-33-12H33L31-3C29 7 24 11 17 11C9 11 5 5 3-3H-3C-5 5-9 11-17 11C-24 11-29 7-31-3Z" />
          <path d="M-25-6L-19-6M9-6L15-6" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
          <path d="M-8 25C-2 28 6 27 11 21" {...line} />
        </>
      );
    case "rangu": // eyes shut, thoroughly pleased
      return (
        <>
          <path d="M-25-1C-23-10-11-10-9-1M9-1C11-10 23-10 25-1" {...line} />
          <path d="M-9 13C-5 21 5 21 9 13" {...line} />
        </>
      );
    case "dhoom": // mid-shout
      return (
        <>
          <g className="buddy-blink">
            <ellipse cx="-16" cy="-9" rx="4.8" ry="6.4" />
            <ellipse cx="16" cy="-9" rx="4.8" ry="6.4" />
          </g>
          <path d="M-16 8H16C16 20 9 27 0 27C-9 27-16 20-16 8Z" />
          <path d="M-9 21C-5 16 5 16 9 21C5 27-5 27-9 21Z" fill="#ff9db8" />
        </>
      );
    case "chhotu": // wide-eyed: first game night
      return (
        <>
          <g className="buddy-blink">
            <circle cx="-15" cy="-2" r="10" fill="#fff" />
            <circle cx="15" cy="-2" r="10" fill="#fff" />
            <circle cx="-13" cy="-1" r="5.4" />
            <circle cx="17" cy="-1" r="5.4" />
          </g>
          <ellipse cx="1" cy="19" rx="4.6" ry="5.4" />
        </>
      );
  }
}
