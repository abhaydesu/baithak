/**
 * What's lying around on game night: flat little objects for the hero. Each
 * is drawn in a 100 × 100 box. All decorative.
 */

const INK = "#1c1917";
const RED = "#ff5a36";
const AMBER = "#ffbf2f";
const BLUE = "#5a8bff";
const PINK = "#ff8abf";
const GREEN = "#1fb57a";
/* near-black, lifted in dark mode so it still shows on the page */
const SOOT = "light-dark(#2a2622, #574f46)";

const star = (cx: number, cy: number, r: number) => {
  const k = r * 0.2;
  return `M${cx} ${cy - r}Q${cx + k} ${cy - k} ${cx + r} ${cy}Q${cx + k} ${cy + k} ${cx} ${cy + r}Q${cx - k} ${cy + k} ${cx - r} ${cy}Q${cx - k} ${cy - k} ${cx} ${cy - r}Z`;
};

const THINGS = {
  /* a glass of cutting chai */
  chai: (
    <>
      <path d="M40 20C34 14 44 10 39 3M56 20C50 14 60 10 55 3" fill="none" stroke="#d9cdbb" strokeWidth="4" strokeLinecap="round" />
      <path d="M24 28H76L69 90Q68.5 95 63 95H37Q31.5 95 31 90Z" fill="#f3d9bd" />
      <path d="M26 40H74L68.6 85Q68 90 63 90H37Q32 90 31.4 85Z" fill="#d97b3c" />
      <path d="M26 40H74L73 48H27Z" fill="#eda066" />
      <path d="M40 52L42 84M50 52V84M60 52L58 84" stroke="#f3b27e" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  samosa: (
    <>
      <path d="M50 14L88 78H12Z" fill="#e0932c" stroke="#e0932c" strokeWidth="14" strokeLinejoin="round" />
      <path d="M50 16L80 68Q50 60 20 68Z" fill="#ffc15a" stroke="#ffc15a" strokeWidth="10" strokeLinejoin="round" />
      <path d="M50 26V50M38 46L34 56M62 46L66 56" stroke="#e0932c" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  die: (
    <>
      <g strokeWidth="6" strokeLinejoin="round">
        <path d="M50 10L86 29L50 48L14 29Z" fill="#ff8a6c" stroke="#ff8a6c" />
        <path d="M14 33L48 51V90L14 71Z" fill={RED} stroke={RED} />
        <path d="M86 33L52 51V90L86 71Z" fill="#d63c1b" stroke="#d63c1b" />
      </g>
      <g fill="#fff">
        <ellipse cx="50" cy="29" rx="8" ry="4.6" />
        <ellipse cx="23" cy="50" rx="3.8" ry="5.6" />
        <ellipse cx="39" cy="75" rx="3.8" ry="5.6" />
        <ellipse cx="61" cy="62" rx="3.8" ry="5.6" />
        <ellipse cx="69" cy="65" rx="3.8" ry="5.6" transform="translate(0 .5)" />
        <ellipse cx="77" cy="68" rx="3.8" ry="5.6" transform="translate(0 -13)" />
      </g>
    </>
  ),
  cards: (
    <>
      <rect x="38" y="12" width="46" height="66" rx="8" fill={BLUE} transform="rotate(14 61 45)" />
      <g transform="rotate(-9 42 54)">
        <rect x="17" y="20" width="48" height="68" rx="8" fill="#fff" stroke="#eadfce" strokeWidth="2.5" />
        <path d="M41 68C27 58 26 50 29 45C32 40 38 41 41 46C44 41 50 40 53 45C56 50 55 58 41 68Z" fill={RED} />
        <circle cx="26" cy="29" r="3" fill={RED} />
        <circle cx="56" cy="79" r="3" fill={RED} />
      </g>
    </>
  ),
  bomb: (
    <>
      <path d="M66 32C70 20 78 16 86 18" fill="none" stroke="#c9b79c" strokeWidth="5" strokeLinecap="round" />
      <path d={star(89, 15, 12)} fill={AMBER} />
      <rect x="55" y="26" width="20" height="14" rx="4" fill="#3b3632" transform="rotate(38 65 33)" />
      <circle cx="45" cy="60" r="33" style={{ fill: SOOT }} />
      <path d="M24 56C25 46 31 40 39 38" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  watch: (
    <>
      <rect x="42" y="5" width="16" height="10" rx="4" fill="#0d7a50" />
      <rect x="46" y="12" width="8" height="10" fill="#0d7a50" />
      <circle cx="50" cy="57" r="37" fill={GREEN} />
      <circle cx="50" cy="57" r="27" fill="#fff" />
      <path d="M50 57V30A27 27 0 0 1 75 47Z" fill={AMBER} />
      <path d="M50 57V38M50 57L60 53" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  pencil: (
    <g transform="rotate(40 50 50)">
      <rect x="39" y="4" width="22" height="14" rx="6" fill={PINK} />
      <rect x="39" y="14" width="22" height="7" fill="#d8cfc2" />
      <path d="M39 21H61V72H39Z" fill={AMBER} />
      <path d="M46.5 21H53.500V72H46.500Z" fill="#ffd772" />
      <path d="M39 72H61L50 96Z" fill="#f7dfbd" />
      <path d="M45.8 87L54.2 87L50 96Z" fill={INK} />
    </g>
  ),
  /* a ludo token */
  token: (
    <>
      <path d="M50 12C62 12 70 20 70 31C70 38 66 44 61 47L72 80H28L39 47C34 44 30 38 30 31C30 20 38 12 50 12Z" fill={PINK} />
      <path d="M22 78H78Q84 78 84 84V88Q84 94 78 94H22Q16 94 16 88V84Q16 78 22 78Z" fill="#e0599a" />
      <path d="M40 30C40 25 43 22 47 21" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  /* a patang, tail and all */
  kite: (
    <>
      <path d="M50 70C40 78 58 84 48 97" fill="none" stroke="#c9b79c" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M50 6L86 38H50Z" fill={AMBER} />
      <path d="M50 6L14 38H50Z" fill={RED} />
      <path d="M14 38H50V72Z" fill={AMBER} />
      <path d="M86 38H50V72Z" fill={BLUE} />
    </>
  ),
  bubble: (
    <>
      <path d="M22 18H78Q92 18 92 32V54Q92 68 78 68H50L30 86V68H22Q8 68 8 54V32Q8 18 22 18Z" fill={GREEN} />
      <circle cx="30" cy="43" r="6" fill="#fff" />
      <circle cx="50" cy="43" r="6" fill="#fff" />
      <circle cx="70" cy="43" r="6" fill="#fff" />
    </>
  ),
  trophy: (
    <>
      <path d="M26 24H12C10 42 20 50 32 50M74 24H88C90 42 80 50 68 50" fill="none" stroke="#e79b12" strokeWidth="7" strokeLinecap="round" />
      <path d="M24 12H76V34C76 52 64 62 50 62C36 62 24 52 24 34Z" fill={AMBER} />
      <path d="M44 60H56V78H44Z" fill="#e79b12" />
      <rect x="28" y="76" width="44" height="14" rx="5" style={{ fill: SOOT }} />
      <path d="M36 20V34C36 40 38 44 41 47" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  /* quiet filler, in the page's own neutrals or one flat paint */
  star: <path d={star(50, 50, 46)} fill="currentColor" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" />,
  dot: <circle cx="50" cy="50" r="46" fill="currentColor" />,
};

export type ThingName = keyof typeof THINGS;

export default function Thing({ name, className, style }: { name: ThingName; className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 100 100" overflow="visible" aria-hidden="true" className={className} style={style}>
      {THINGS[name]}
    </svg>
  );
}
