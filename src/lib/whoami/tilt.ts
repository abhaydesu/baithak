/**
 * Reading a nod. The phone sits on a forehead with its screen facing the
 * room, so looking down turns the screen to the floor and looking up turns
 * it to the ceiling.
 */

const rad = (deg: number) => (deg * Math.PI) / 180;

export interface Reading {
  beta: number | null;
  gamma: number | null;
}

/**
 * Which way is up, as the phone sees it: x to its right edge, y to its top
 * edge, z out of the screen. Each from -1 to 1. Doesn't care if the phone is
 * held upright or on its side, and is the same on iPhone and Android.
 */
export function upVector({ beta, gamma }: Reading) {
  if (beta === null || gamma === null) return null;
  const b = rad(beta);
  const g = rad(gamma);
  return { x: -Math.cos(b) * Math.sin(g), y: Math.sin(b), z: Math.cos(b) * Math.cos(g) };
}

/** Past this, it's a nod: about 37° from upright. */
const NOD = 0.6;
/** Back within about 20° of upright, ready for the next one. */
const LEVEL = 0.35;

export type Nod = "right" | "pass";

/**
 * Feeds on readings and reports each nod once. The phone has to come back
 * upright before the next one counts, so holding it down isn't ten right
 * answers, and neither is starting with it flat on the table.
 */
export function nodReader() {
  let ready = false;
  return (reading: Reading): Nod | null => {
    const up = upVector(reading);
    if (!up) return null;
    if (Math.abs(up.z) < LEVEL) {
      ready = true;
      return null;
    }
    if (!ready || Math.abs(up.z) < NOD) return null;
    ready = false;
    return up.z < 0 ? "right" : "pass";
  };
}

/**
 * How far to turn the words so they read upright when someone holds the
 * phone sideways but its screen is locked to portrait. Null = hard to say
 * (it's flat, or halfway), so leave it as it is.
 */
export function wordTurn(reading: Reading): 0 | 90 | -90 | null {
  const up = upVector(reading);
  if (!up) return null;
  if (up.x > 0.7) return 90;
  if (up.x < -0.7) return -90;
  if (up.y > 0.7) return 0;
  return null;
}

type AskFirst = { requestPermission?: () => Promise<"granted" | "denied"> };

/** iPhones ask before sharing tilt, and only from inside a tap. */
export async function askForTilt() {
  if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) return;
  const ask = (window.DeviceOrientationEvent as unknown as AskFirst).requestPermission;
  // No is fine: the buttons do the same job.
  await ask?.call(window.DeviceOrientationEvent).catch(() => {});
}
