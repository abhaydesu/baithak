import type { Tone } from "@/lib/games";

/**
 * Spectrum cards: two opposite ends of a scale. The clue-giver sees where the
 * hidden target sits between them, and names one thing that belongs there.
 * The best scales have no right answer, so the team has to argue it out.
 */

export interface SpectrumPack {
  id: string;
  label: string;
  tone: Tone;
  /** [left end, right end] */
  scales: Array<[string, string]>;
}

export interface SpectrumScale {
  left: string;
  right: string;
  packId: string;
}

export const spectrumPacks: SpectrumPack[] = [
  {
    id: "classic",
    label: "Classic",
    tone: "blue",
    scales: [
      ["Cold", "Hot"],
      ["Useless", "Useful"],
      ["Boring", "Exciting"],
      ["Cheap", "Expensive"],
      ["Unhealthy", "Healthy"],
      ["Rare", "Common"],
      ["Soft", "Hard"],
      ["Quiet", "Loud"],
      ["Tiny", "Huge"],
      ["Smells bad", "Smells good"],
      ["Forgettable", "Unforgettable"],
      ["Easy to cook", "Hard to cook"],
      ["Bad gift", "Great gift"],
      ["Normal pet", "Weird pet"],
      ["Cute", "Scary"],
      ["Old-fashioned", "Modern"],
      ["Feels like work", "Feels like fun"],
      ["Bad superpower", "Great superpower"],
      ["Harmless", "Dangerous"],
      ["Weird food combo", "Perfect food combo"],
      ["Bad first date", "Great first date"],
      ["Mildly annoying", "Makes you furious"],
      ["Easy to learn", "Hard to learn"],
      ["Unknown", "Famous"],
      ["Fragile", "Unbreakable"],
      ["Calming", "Stressful"],
      ["Sad song", "Happy song"],
      ["Villain", "Hero"],
      ["Useless invention", "Life-changing invention"],
      ["Snack", "Full meal"],
      ["Indoor activity", "Outdoor activity"],
      ["Round", "Pointy"],
      ["Childish", "Grown-up"],
      ["Easy job", "Hard job"],
      ["Low-tech", "High-tech"],
      ["Short-lived", "Lasts forever"],
      ["Ordinary", "Magical"],
    ],
  },
  {
    id: "desi",
    label: "Desi",
    tone: "orange",
    scales: [
      ["Not spicy", "Very teekha"],
      ["Mummy would hate it", "Mummy would love it"],
      ["Aunty would approve", "Aunty would faint"],
      ["Flop", "Blockbuster"],
      ["Bad wedding food", "Great wedding food"],
      ["Bad wedding song", "Great wedding song"],
      ["Uncle dance move", "Pro dance move"],
      ["Street food", "Five-star food"],
      ["Overacting", "Natural acting"],
      ["Bad excuse to skip school", "Great excuse to skip school"],
      ["Shaadi waste of money", "Shaadi must-have"],
      ["Summer food", "Monsoon food"],
      ["Jugaad", "Proper fix"],
      ["Sanskaari", "Rebel"],
      ["Embarrassing in front of relatives", "Makes relatives proud"],
      ["Sharma ji ka beta would never", "Sharma ji ka beta would"],
      ["Train journey must-have", "Useless on a train"],
      ["Hostel staple", "Never seen in a hostel"],
      ["Boring festival", "Best festival"],
      ["Underrated city", "Overrated city"],
      ["Bad cricket shot", "Great cricket shot"],
      ["Ghar ka khana", "Restaurant khana"],
      ["Chill relative", "Strict relative"],
      ["Totally desi", "Totally videshi"],
      ["Bad Bollywood villain", "Iconic Bollywood villain"],
      ["Cheap mithai", "Premium mithai"],
      ["Bad tea", "Perfect chai"],
      ["Easy to bargain for", "Impossible to bargain for"],
      ["Small-town thing", "Big-city thing"],
      ["Bad road trip snack", "Great road trip snack"],
    ],
  },
  {
    id: "hot-takes",
    label: "Hot takes",
    tone: "pink",
    scales: [
      ["Underrated", "Overrated"],
      ["Not worth the hype", "Worth the hype"],
      ["Red flag", "Green flag"],
      ["Normal", "Weird"],
      ["Totally fine", "Not okay"],
      ["Should be illegal", "Should be compulsory"],
      ["Better alone", "Better with friends"],
      ["Morning thing", "Night thing"],
      ["Ages badly", "Ages well"],
      ["Overpriced", "Bargain"],
      ["Boring sport", "Exciting sport"],
      ["Bad advice", "Good advice"],
      ["Easy to forgive", "Hard to forgive"],
      ["Fair", "Unfair"],
      ["Lazy", "Productive"],
      ["Socially acceptable", "Socially unacceptable"],
      ["Mainstream", "Niche"],
      ["Waste of money", "Smart purchase"],
      ["Low effort", "High effort"],
      ["Bad pizza topping", "Great pizza topping"],
      ["Cringe", "Cool"],
      ["Guilty pleasure", "Proud of it"],
      ["Bad first impression", "Great first impression"],
      ["Should be a holiday", "Should be a workday"],
      ["Bad habit", "Good habit"],
      ["Talent", "Luck"],
      ["Basic", "Unique"],
    ],
  },
];

export const scaleKey = (s: Pick<SpectrumScale, "left" | "right">) =>
  `${s.left}|${s.right}`.toLowerCase();

export function buildScalePool(packs: string[]): SpectrumScale[] {
  const seen = new Set<string>();
  const pool: SpectrumScale[] = [];
  for (const pack of spectrumPacks) {
    if (!packs.includes(pack.id)) continue;
    for (const [left, right] of pack.scales) {
      const scale = { left, right, packId: pack.id };
      const key = scaleKey(scale);
      if (seen.has(key)) continue;
      seen.add(key);
      pool.push(scale);
    }
  }
  return pool;
}

/**
 * Scoring bands, measured from the middle of the target on a 0–100 dial:
 * a bullseye is worth 4, the bands either side 3, then 2. Anything further
 * out scores nothing.
 */
export const BANDS: Array<{ points: number; within: number }> = [
  { points: 4, within: 3 },
  { points: 3, within: 8 },
  { points: 2, within: 13 },
];

export function pointsFor(target: number, needle: number) {
  const off = Math.abs(target - needle);
  return BANDS.find((b) => off <= b.within)?.points ?? 0;
}

/** A random target, kept off the very edges so every band fits on the dial. */
export function randomTarget(random: () => number = Math.random) {
  return 5 + Math.round(random() * 90);
}
