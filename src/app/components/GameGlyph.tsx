import type { GlyphKind } from "@/lib/gameArt";

/** Cream object, ink details: the same flat style as the mascots, minus faces. */
const C = "#fff7ea";
const SHADE = "#eadcc3";
const K = "#1c1917";
const GOLD = "#f5b82e";
const RANI = "#e2457e";

function Tiles() {
  const tiles = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x = 25 + c * 25;
      const y = 22 + r * 25;
      const i = r * 3 + c;
      const open = i === 0 || i === 4;
      tiles.push(
        <g key={i}>
          <rect x={x} y={y + 2.5} width="20" height="20" rx="5" fill={open ? "#000" : SHADE} opacity={open ? 0.35 : 1} />
          <rect x={x} y={y} width="20" height="20" rx="5" fill={open ? K : C} />
          {open && (
            <text
              x={x + 10}
              y={y + 15}
              textAnchor="middle"
              fontSize="14"
              fontWeight="700"
              fill={C}
              style={{ fontFamily: "var(--font-display)" }}
            >
              {i === 0 ? 1 : 2}
            </text>
          )}
        </g>,
      );
    }
  }
  return <g transform="rotate(-6 60 58)">{tiles}</g>;
}

function Bomb() {
  return (
    <g>
      <path d="M80 42c2-9 6-15 12-19" stroke={C} strokeWidth="4" strokeLinecap="round" fill="none" />
      <rect x="69" y="38" width="18" height="13" rx="3.5" fill={K} transform="rotate(45 78 44.5)" />
      <circle cx="56" cy="68" r="29" fill={K} />
      <ellipse cx="45" cy="55" rx="9" ry="5" fill="#fff" opacity=".22" transform="rotate(-35 45 55)" />
      <path d="M94 12l2.4 5.6 6 .6-4.6 4 1.4 6-5.2-3.2-5.2 3.2 1.4-6-4.6-4 6-.6z" fill={GOLD} />
    </g>
  );
}

function Fedora() {
  return (
    <g>
      <ellipse cx="60" cy="76" rx="44" ry="12" fill={SHADE} />
      <ellipse cx="60" cy="73" rx="44" ry="11" fill={C} />
      <path d="M34 72c0-22 6-38 26-38s26 16 26 38z" fill={C} />
      <path d="M48 38q12 10 24 0" stroke={SHADE} strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M35 60h50l1 12H34z" fill={K} />
      <ellipse cx="45" cy="47" rx="4" ry="7" fill="#fff" opacity=".6" transform="rotate(15 45 47)" />
    </g>
  );
}

function Mask() {
  return (
    <g transform="rotate(-8 60 60)">
      <path d="M28 32q32-10 64 0 4 40-32 62-36-22-32-62z" fill={C} />
      <path d="M60 94q36-22 32-62" stroke={SHADE} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M38 52q7-9 14 0" stroke={K} strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <path d="M68 52q7-9 14 0" stroke={K} strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <path d="M43 66q17 20 34 0-17 8-34 0z" fill={K} stroke={K} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="37" cy="64" r="4.5" fill="#f5917a" opacity=".55" />
      <circle cx="83" cy="64" r="4.5" fill="#f5917a" opacity=".55" />
    </g>
  );
}

function Clapper() {
  const stripes = (y: number) =>
    [0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${33 + i * 17} ${y}h9l-7 10h-9z`} fill={K} />
    ));
  return (
    <g>
      <rect x="24" y="52" width="72" height="46" rx="6" fill={K} />
      <rect x="24" y="52" width="72" height="11" fill={C} />
      {stripes(52)}
      <rect x="33" y="72" width="34" height="4.5" rx="2.25" fill={C} opacity=".55" />
      <rect x="33" y="82" width="22" height="4.5" rx="2.25" fill={C} opacity=".35" />
      <g transform="rotate(-20 25 48)">
        <rect x="24" y="37" width="72" height="11" rx="2" fill={C} />
        {stripes(37)}
      </g>
      <circle cx="26" cy="49" r="4" fill={GOLD} />
    </g>
  );
}

function Pencil() {
  return (
    <g>
      <path d="M22 98q9-8 18 0t18 0" stroke={C} strokeWidth="3.5" strokeLinecap="round" fill="none" opacity=".75" />
      <g transform="rotate(-38 60 58)">
        <rect x="14" y="49" width="14" height="18" rx="4" fill="#f59ab9" />
        <rect x="26" y="49" width="9" height="18" fill={K} />
        <rect x="35" y="49" width="50" height="18" fill={C} />
        <rect x="35" y="61" width="50" height="6" fill={SHADE} />
        <path d="M85 49l20 9-20 9z" fill="#f1d09a" />
        <path d="M98 55l7 3-7 3z" fill={K} />
      </g>
    </g>
  );
}

function Card() {
  return (
    <g>
      <rect x="44" y="24" width="46" height="64" rx="8" fill="#000" opacity=".22" transform="rotate(14 67 56)" />
      <g transform="rotate(-8 58 62)">
        <rect x="34" y="30" width="48" height="66" rx="8" fill={C} />
        <rect x="34" y="88" width="48" height="8" rx="4" fill={SHADE} />
        <text
          x="58"
          y="77"
          textAnchor="middle"
          fontSize="44"
          fontWeight="700"
          fill={K}
          style={{ fontFamily: "var(--font-display)" }}
        >
          ?
        </text>
        <circle cx="42" cy="38" r="2.5" fill={K} />
        <circle cx="74" cy="88" r="2.5" fill={K} opacity="0" />
      </g>
    </g>
  );
}

function Bubbles() {
  const bubble = (x: number, y: number, fill: string, tailLeft: boolean) => (
    <>
      <rect x={x} y={y} width="54" height="24" rx="12" fill={fill} />
      <path
        d={tailLeft ? `M${x + 10} ${y + 20}l-4 10 12-7z` : `M${x + 44} ${y + 20}l4 10-12-7z`}
        fill={fill}
      />
    </>
  );
  return (
    <g>
      {bubble(20, 18, C, true)}
      <path d="M38 30l5 5 9-10" stroke={K} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {bubble(46, 48, K, false)}
      <path d="M68 55l10 10M78 55l-10 10" stroke={C} strokeWidth="4" strokeLinecap="round" />
      {bubble(24, 78, C, true)}
      <path d="M42 90l5 5 9-10" stroke={K} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  );
}

function Chair() {
  return (
    <g>
      {[46, 60, 74].map((x) => (
        <path key={x} d={`M${x} 26q-5-4 0-8t0-8`} stroke={C} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      ))}
      <rect x="37" y="76" width="7" height="26" rx="3.5" fill={K} />
      <rect x="76" y="76" width="7" height="26" rx="3.5" fill={K} />
      <rect x="38" y="32" width="44" height="44" rx="11" fill={C} />
      <rect x="45" y="40" width="30" height="5" rx="2.5" fill={SHADE} />
      <rect x="31" y="68" width="58" height="14" rx="6" fill={SHADE} />
      <rect x="31" y="66" width="58" height="12" rx="6" fill={C} />
    </g>
  );
}

function Bolt() {
  return (
    <g>
      <path
        d="M68 14L34 64h22l-8 42 40-54H66l10-38z"
        fill={SHADE}
        stroke={SHADE}
        strokeWidth="5"
        strokeLinejoin="round"
        transform="translate(3 3)"
      />
      <path d="M68 14L34 64h22l-8 42 40-54H66l10-38z" fill={C} stroke={C} strokeWidth="5" strokeLinejoin="round" />
    </g>
  );
}

function Stopwatch() {
  return (
    <g>
      <rect x="53" y="18" width="14" height="9" rx="3" fill={K} />
      <rect x="57" y="25" width="6" height="8" fill={K} />
      <rect x="84" y="31" width="10" height="7" rx="2.5" fill={K} transform="rotate(45 89 34)" />
      <circle cx="60" cy="68" r="33" fill={SHADE} />
      <circle cx="60" cy="66" r="33" fill={C} />
      <path d="M60 66V38a28 28 0 0 1 14 3.75z" fill={RANI} />
      {[0, 90, 180, 270].map((a) => (
        <rect key={a} x="58.5" y="40" width="3" height="6" rx="1.5" fill={K} transform={`rotate(${a} 60 66)`} />
      ))}
      <path d="M60 66V44" stroke={K} strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="60" cy="66" r="4.5" fill={K} />
    </g>
  );
}

function Podium() {
  const num = (x: number, y: number, n: number) => (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize="18"
      fontWeight="700"
      fill={K}
      style={{ fontFamily: "var(--font-display)" }}
    >
      {n}
    </text>
  );
  return (
    <g>
      <path d="M60 22l3 6.4 7 .8-5.2 4.8 1.4 7L60 37.6 53.8 41l1.4-7-5.2-4.8 7-.8z" fill={GOLD} />
      <rect x="18" y="62" width="29" height="38" rx="4" fill={C} />
      <rect x="46" y="46" width="28" height="54" rx="4" fill={C} />
      <rect x="73" y="72" width="29" height="28" rx="4" fill={C} />
      <rect x="18" y="92" width="84" height="8" rx="3" fill={SHADE} />
      {num(32.5, 82, 2)}
      {num(60, 68, 1)}
      {num(87.5, 90, 3)}
    </g>
  );
}

function Chain() {
  // Two links woven together (cream and ink so the weave reads on any
  // field), and a third snapping off.
  const arc = "A12 12 0 0 1";
  return (
    <g transform="rotate(-16 60 60)">
      <rect x="10" y="48" width="46" height="24" rx="12" stroke={C} strokeWidth="8" fill="none" />
      <rect x="40" y="48" width="46" height="24" rx="12" stroke={K} strokeWidth="8" fill="none" />
      {/* the cream link passes back over the gold one at the bottom */}
      <path d={`M55.4 64.5 ${arc} 47.5 71.5`} stroke={C} strokeWidth="8" fill="none" />
      <path d="M96 49a12 12 0 0 1 10 9M105 68a12 12 0 0 1-9 5" stroke={C} strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M92 40l-2-6M98 40l3-5M92 82l-2 5" stroke={K} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function Dial() {
  // A gauge: the scoring wedge near the top right, the needle off to the left.
  return (
    <g transform="translate(0 6)">
      <rect x="8" y="80" width="104" height="12" rx="5" fill={SHADE} />
      <path d="M14 84a46 46 0 0 1 92 0z" fill={SHADE} transform="translate(0 3)" />
      <path d="M14 84a46 46 0 0 1 92 0z" fill={C} />
      <path d="M60 84L71.4 39.4A46 46 0 0 1 93.5 52.5z" fill={GOLD} />
      <path d="M60 84L79.6 42.4A46 46 0 0 1 87 46.8z" fill={RANI} />
      <path d="M60 84L41.8 48.4" stroke={K} strokeWidth="5" strokeLinecap="round" />
      <circle cx="60" cy="84" r="7" fill={K} />
    </g>
  );
}

function NoSay() {
  // A speech bubble with the word struck out.
  return (
    <g>
      <path d="M30 86l-6 16 20-12z" fill={SHADE} />
      <rect x="16" y="24" width="88" height="64" rx="18" fill={SHADE} transform="translate(0 3)" />
      <rect x="16" y="24" width="88" height="64" rx="18" fill={C} />
      <path d="M33 47h42M33 59h54M33 71h30" stroke={K} strokeWidth="5" strokeLinecap="round" opacity=".85" />
      <circle cx="60" cy="58" r="25" stroke={RANI} strokeWidth="7" fill="none" />
      <path d="M42.3 40.3l35.4 35.4" stroke={RANI} strokeWidth="7" strokeLinecap="round" />
    </g>
  );
}

function RankList() {
  // A ranked list with one spot still empty, and the next card on its way in.
  const rows = [0, 1, 2, 3];
  return (
    <g>
      {rows.map((r) => (
        <g key={r}>
          <rect x="14" y={22 + r * 20} width="62" height="15" rx="5" fill={r === 2 ? "none" : C} stroke={r === 2 ? C : "none"} strokeWidth="2.5" strokeDasharray={r === 2 ? "5 4" : undefined} />
          <text x="22" y={33.5 + r * 20} fontSize="11" fontWeight="700" fill={r === 2 ? C : K} style={{ fontFamily: "var(--font-display)" }}>
            {r + 1}
          </text>
          {r !== 2 && <rect x="34" y={28 + r * 20} width={30 - r * 4} height="4" rx="2" fill={SHADE} />}
        </g>
      ))}
      <g transform="rotate(10 92 52)">
        <rect x="74" y="34" width="36" height="46" rx="7" fill={SHADE} transform="translate(0 3)" />
        <rect x="74" y="34" width="36" height="46" rx="7" fill={C} />
        <text x="92" y="66" textAnchor="middle" fontSize="26" fontWeight="700" fill={RANI} style={{ fontFamily: "var(--font-display)" }}>
          ?
        </text>
      </g>
    </g>
  );
}

function KeyGrid() {
  // The spymaster's key card: a grid of coloured squares, one of them black.
  const colours = [
    [GOLD, C, RANI, C],
    [C, RANI, GOLD, K],
    [RANI, C, GOLD, C],
    [GOLD, RANI, C, GOLD],
  ];
  return (
    <g transform="rotate(-8 60 60)">
      <rect x="20" y="20" width="80" height="80" rx="12" fill={SHADE} transform="translate(0 4)" />
      <rect x="20" y="20" width="80" height="80" rx="12" fill={C} />
      {colours.map((row, r) =>
        row.map((fill, c) => (
          <rect
            key={`${r}-${c}`}
            x={28 + c * 17}
            y={28 + r * 17}
            width="13"
            height="13"
            rx="3"
            fill={fill === C ? SHADE : fill}
          />
        )),
      )}
    </g>
  );
}

function Fingers() {
  // An open hand with the pinky already folded down.
  const hand = (fill: string) => (
    <>
      <rect x="35" y="23" width="12" height="44" rx="6" fill={fill} transform="rotate(-9 41 64)" />
      <rect x="50" y="15" width="12" height="50" rx="6" fill={fill} transform="rotate(-1 56 64)" />
      <rect x="65" y="20" width="12" height="46" rx="6" fill={fill} transform="rotate(6 71 64)" />
      <path
        d="M21 56a6 6 0 0 1 10.6-3.2l7.4 9.2 1-8h40a7 7 0 0 1 7 7v8c0 15-11 26-26 26h-7c-11.5 0-20.5-6.5-25.5-16.5l-7.5-14a6 6 0 0 1 0-8.5z"
        fill={fill}
      />
    </>
  );
  return (
    <g>
      <g transform="translate(0 3.5)">{hand(SHADE)}</g>
      {hand(C)}
      <path d="M45 73q10-4 20 0" stroke={SHADE} strokeWidth="3.2" strokeLinecap="round" fill="none" />
      <rect x="72" y="52" width="13" height="22" rx="6.5" fill={SHADE} transform="rotate(6 78 63)" />
      <path d="M88 37l5-4M92 46l6-1" stroke={RANI} strokeWidth="3.5" strokeLinecap="round" />
      <rect x="44" y="88" width="32" height="12" rx="4" fill={RANI} />
      <rect x="44" y="88" width="32" height="5" rx="2" fill={K} />
    </g>
  );
}

function Point() {
  // A hand pointing straight at someone, with their name about to come up.
  const hand = (fill: string) => (
    <>
      <rect x="46" y="38" width="62" height="15" rx="7.5" fill={fill} />
      <path d="M30 47c0-6 4-10 10-11l14-12a7 7 0 0 1 9 10.5l-6 6.5v49H44c-8 0-14-6-14-14z" fill={fill} />
      <rect x="48" y="54" width="29" height="13.5" rx="6.75" fill={fill} />
      <rect x="48" y="67" width="27" height="12.5" rx="6.25" fill={fill} />
      <rect x="48" y="79" width="23" height="11.5" rx="5.75" fill={fill} />
    </>
  );
  return (
    <g transform="matrix(-1 0 0 1 120 0) rotate(-8 60 60)">
      <g transform="translate(0 3.5)">{hand(SHADE)}</g>
      {hand(C)}
      <path d="M57 54.5h15M57 67h14M57 79h10" stroke={SHADE} strokeWidth="3" strokeLinecap="round" />
      <rect x="13" y="40" width="20" height="51" rx="5" fill={RANI} />
      <rect x="28" y="40" width="5" height="51" rx="2.5" fill={K} />
      <path d="M96 24l3-7M107 29l6-5" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

function Coin() {
  // Mid-flip, with the one thing you want to know on it.
  return (
    <g transform="rotate(-12 60 58)">
      <ellipse cx="64" cy="61" rx="37" ry="40" fill="#b97a10" />
      <ellipse cx="58" cy="58" rx="37" ry="40" fill={GOLD} />
      <ellipse cx="58" cy="58" rx="29" ry="32" fill="none" stroke={C} strokeWidth="3" strokeDasharray="1 7" strokeLinecap="round" />
      <text x="58" y="75" textAnchor="middle" fontSize="48" fontWeight="700" fill={K} style={{ fontFamily: "var(--font-display)" }}>
        ?
      </text>
      <path d="M100 25l6-6M106 38l8-2M12 88l-6 5" stroke={C} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

function HiLo() {
  // One card face down, and the next one asking which way.
  return (
    <g>
      <g transform="rotate(-13 44 62)">
        <rect x="18" y="29" width="48" height="66" rx="8" fill={C} />
        <rect x="23" y="34" width="38" height="56" rx="5" fill={RANI} />
        <path d="M42 45l11 17-11 17-11-17z" fill={C} />
      </g>
      <g transform="rotate(9 78 58)">
        <rect x="54" y="25" width="50" height="69" rx="8" fill={SHADE} transform="translate(0 3.5)" />
        <rect x="54" y="25" width="50" height="69" rx="8" fill={C} />
        <path d="M79 33l14 18H65z" fill={K} />
        <path d="M79 86l14-18H65z" fill={RANI} />
        <rect x="65" y="57.5" width="28" height="4" rx="2" fill={SHADE} />
      </g>
    </g>
  );
}

function Signpost() {
  // Two boards on one post, sending you opposite ways.
  return (
    <g>
      <rect x="55" y="18" width="10" height="88" rx="4" fill={K} />
      <path d="M38 27h50l16 14.5L88 56H38a5 5 0 0 1-5-5V32a5 5 0 0 1 5-5z" fill="#a82c59" transform="translate(0 3.5)" />
      <path d="M38 27h50l16 14.5L88 56H38a5 5 0 0 1-5-5V32a5 5 0 0 1 5-5z" fill={RANI} />
      <path d="M82 62H32L16 76.5 32 91h50a5 5 0 0 0 5-5V67a5 5 0 0 0-5-5z" fill={SHADE} transform="translate(0 3.5)" />
      <path d="M82 62H32L16 76.5 32 91h50a5 5 0 0 0 5-5V67a5 5 0 0 0-5-5z" fill={C} />
      <path d="M46 41.5h34M74 35l7 6.5-7 6.5" stroke={C} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M74 76.5H40M46 70l-7 6.5 7 6.5" stroke={K} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  );
}

function Popcorn() {
  // A full tub, with one of the pieces grinning.
  return (
    <g>
      {[
        [36, 42, 13],
        [84, 42, 13],
        [47, 28, 13],
        [73, 28, 13],
      ].map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={cx > 60 ? SHADE : C} />
      ))}
      <circle cx="60" cy="37" r="18" fill={GOLD} />
      <circle cx="53.5" cy="33" r="2.6" fill={K} />
      <circle cx="66.5" cy="33" r="2.6" fill={K} />
      <path d="M51 39q9 9 18 0" stroke={K} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M25 50h70l-9 52a5 5 0 0 1-5 4H39a5 5 0 0 1-5-4z" fill={C} />
      <path d="M25 50h14l4.5 56H39a5 5 0 0 1-5-4zM53 50h14l-1.5 56h-11zM81 50h14l-9 52a5 5 0 0 1-5 4h-4.5z" fill={RANI} />
      <rect x="22" y="46" width="76" height="9" rx="4.5" fill={SHADE} />
    </g>
  );
}

function Forehead() {
  // A phone held sideways, asking the question for you.
  return (
    <g transform="rotate(-6 60 60)">
      <rect x="14" y="32" width="92" height="56" rx="12" fill="#000" opacity=".25" transform="translate(0 4)" />
      <rect x="14" y="32" width="92" height="56" rx="12" fill={K} />
      <rect x="20" y="38" width="80" height="44" rx="7" fill={C} />
      <rect x="23" y="54" width="3" height="12" rx="1.5" fill={K} />
      <text x="61" y="74" textAnchor="middle" fontSize="38" fontWeight="700" fill={RANI} style={{ fontFamily: "var(--font-display)" }}>
        ?
      </text>
      <path d="M33 60h10M79 60h12" stroke={SHADE} strokeWidth="5" strokeLinecap="round" />
      <path d="M30 22l-4-8M60 20v-9M90 22l4-8" stroke={GOLD} strokeWidth="4.5" strokeLinecap="round" />
    </g>
  );
}

function Cans() {
  // Two tins and a string, which got into a tangle on the way.
  const can = (x: number, y: number, turn: number, band: string) => (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path d="M-17-19h34v38a17 6 0 0 1-34 0z" fill={C} />
      <path d="M-17-8h34v18a17 6 0 0 1-34 0z" fill={band} />
      <ellipse cx="0" cy="-19" rx="17" ry="6" fill={SHADE} />
      <ellipse cx="0" cy="-19" rx="11.5" ry="3.5" fill={K} />
    </g>
  );
  return (
    <g>
      <path
        d="M34 88c4 16 26 14 24-2-2-14-20-8-12 4 10 14 30-6 26-24-3-14-20-8-12 2 8 9 20 2 26-6"
        stroke={K}
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      {can(32, 66, -16, RANI)}
      {can(88, 40, 18, GOLD)}
    </g>
  );
}

function Chalice() {
  return (
    <g>
      {/* Crown perched on top */}
      <path d="M40 34 44 18l10 8 6-10 6 10 10-8 4 16z" fill={GOLD} stroke={K} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="44" cy="17" r="2.6" fill={RANI} />
      <circle cx="60" cy="15" r="3" fill={RANI} />
      <circle cx="76" cy="17" r="2.6" fill={RANI} />
      {/* Cup bowl */}
      <path d="M34 38h52l-5 24c-2.5 11-11 17-21 17s-18.5-6-21-17z" fill={C} stroke={K} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M37 46h46l-3 14c-2 8-9 13-20 13s-18-5-20-13z" fill={RANI} opacity=".85" />
      {/* Stem & base */}
      <rect x="55" y="77" width="10" height="17" rx="3" fill={SHADE} stroke={K} strokeWidth="2.5" />
      <path d="M38 98c0-5 10-7 22-7s22 2 22 7v4H38z" fill={C} stroke={K} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="44" y="42" width="6" height="18" rx="3" fill="#fff" opacity=".45" />
    </g>
  );
}

function OddQ() {
  return (
    <g>
      {/* Two matching cream cards */}
      <g transform="rotate(-12 36 62)">
        <rect x="18" y="34" width="38" height="52" rx="9" fill={SHADE} />
        <rect x="16" y="30" width="38" height="52" rx="9" fill={C} stroke={K} strokeWidth="2.5" />
        <circle cx="35" cy="56" r="6" fill={K} opacity=".18" />
      </g>
      <g transform="rotate(11 84 62)">
        <rect x="66" y="34" width="38" height="52" rx="9" fill={SHADE} />
        <rect x="64" y="30" width="38" height="52" rx="9" fill={C} stroke={K} strokeWidth="2.5" />
        <circle cx="83" cy="56" r="6" fill={K} opacity=".18" />
      </g>
      {/* The odd card in front, highlighted */}
      <g transform="rotate(-2 60 56)">
        <rect x="38" y="25" width="44" height="60" rx="10" fill={K} opacity=".22" transform="translate(2 4)" />
        <rect x="38" y="25" width="44" height="60" rx="10" fill={GOLD} stroke={K} strokeWidth="2.5" />
        <text
          x="60"
          y="67"
          textAnchor="middle"
          fontSize="36"
          fontWeight="800"
          fill={K}
          style={{ fontFamily: "var(--font-display)" }}
        >
          ?
        </text>
      </g>
    </g>
  );
}

function Clipboard() {
  return (
    <g transform="rotate(-5 60 58)">
      {/* Board */}
      <rect x="28" y="24" width="66" height="78" rx="11" fill={SHADE} />
      <rect x="26" y="21" width="66" height="78" rx="11" fill={C} stroke={K} strokeWidth="2.5" />
      {/* Top clip */}
      <rect x="44" y="13" width="30" height="15" rx="6" fill={K} />
      <circle cx="59" cy="18" r="2.6" fill={GOLD} />
      {/* Symmetrical inkblot / notes */}
      <path
        d="M59 42c-6-4-14-1-13 6-4 2-5 9 1 12-2 6 6 9 12 4 6 5 14 2 12-4 6-3 5-10 1-12 1-7-7-10-13-6z"
        fill={RANI}
      />
      <rect x="38" y="75" width="42" height="5" rx="2.5" fill={K} opacity=".25" />
      <rect x="44" y="84" width="30" height="5" rx="2.5" fill={K} opacity=".18" />
    </g>
  );
}

const GLYPHS: Record<GlyphKind, () => React.ReactElement> = {
  tiles: Tiles,
  bomb: Bomb,
  fedora: Fedora,
  mask: Mask,
  clapper: Clapper,
  pencil: Pencil,
  card: Card,
  bubbles: Bubbles,
  chair: Chair,
  bolt: Bolt,
  stopwatch: Stopwatch,
  podium: Podium,
  chain: Chain,
  dial: Dial,
  nosay: NoSay,
  ranklist: RankList,
  keygrid: KeyGrid,
  fingers: Fingers,
  point: Point,
  coin: Coin,
  hilo: HiLo,
  signpost: Signpost,
  popcorn: Popcorn,
  forehead: Forehead,
  cans: Cans,
  chalice: Chalice,
  oddq: OddQ,
  clipboard: Clipboard,
};

export default function GameGlyph({ kind, className }: { kind: GlyphKind; className?: string }) {
  const Glyph = GLYPHS[kind];
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={className}>
      <ellipse cx="60" cy="108" rx="30" ry="4" fill="#000" opacity=".16" />
      <Glyph />
    </svg>
  );
}
