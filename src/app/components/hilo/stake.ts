import type { Settings } from "@/store/hiloStore";

/** "1 sip", "4 points". */
export const amountOf = (n: number, stake: Settings["stake"]) =>
  `${n} ${stake === "sips" ? "sip" : "point"}${n === 1 ? "" : "s"}`;
