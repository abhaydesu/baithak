/* How the footer's regulars wander (Crowd.tsx), apart from the drawing: each
   has a spot in a room, picks another with a clear way to it, walks there and
   rests. Nobody's path crosses close to anyone else's. */

export interface Walker {
  /** Where they are, 0 to 1 across and down the room */
  x: number;
  y: number;
  tx: number;
  ty: number;
  /** Seconds left standing still */
  rest: number;
  /** Body widths a second */
  speed: number;
  walking: boolean;
  /** Stopped to say hello */
  held?: boolean;
}

/** The room in body widths, less one body: the space their spots can span. */
export interface Room {
  w: number;
  h: number;
}

/** Room to keep between two spots, in body widths: arms out, head to toe. */
export const GAP = { x: 1.15, y: 1.25 };

const REST = { min: 0.8, more: 2.6 };

/** How far apart two spots are; under 1 is too close. */
export function apart(ax: number, ay: number, bx: number, by: number, room: Room) {
  return Math.hypot(((ax - bx) * room.w) / GAP.x, ((ay - by) * room.h) / GAP.y);
}

/** The closest `w` would come to anyone, walking straight to (tx, ty). */
function clearance(w: Walker, tx: number, ty: number, others: Walker[], room: Room) {
  let least = Infinity;
  const steps = 16;
  for (const o of others) {
    for (let i = 1; i <= steps; i++) {
      const x = w.x + ((tx - w.x) * i) / steps;
      const y = w.y + ((ty - w.y) * i) / steps;
      least = Math.min(least, apart(x, y, o.x, o.y, room), apart(x, y, o.tx, o.ty, room));
    }
  }
  return least;
}

/** A good long walk with a clear way there, or null to wait a little. */
function pickSpot(w: Walker, others: Walker[], room: Room, random: () => number) {
  let best: { x: number; y: number } | null = null;
  let bestScore = 0;
  for (let i = 0; i < 24; i++) {
    const x = random();
    const y = random();
    const far = Math.hypot(x - w.x, y - w.y);
    const clear = clearance(w, x, y, others, room);
    if (far < 0.2 || clear < 1.05) continue;
    const score = Math.min(clear, 2) + far;
    if (score > bestScore) {
      best = { x, y };
      bestScore = score;
    }
  }
  return best;
}

/** Moves everyone on by `dt` seconds. */
export function stroll(walkers: Walker[], dt: number, room: Room, random: () => number = Math.random) {
  for (const w of walkers) {
    w.walking = false;
    if (w.held) continue;
    const others = walkers.filter((o) => o !== w);

    if (w.rest > 0) {
      w.rest -= dt;
      if (w.rest > 0) continue;
      const spot = pickSpot(w, others, room, random);
      if (!spot) {
        w.rest = 0.5;
        continue;
      }
      w.tx = spot.x;
      w.ty = spot.y;
    }

    const dx = (w.tx - w.x) * room.w;
    const dy = (w.ty - w.y) * room.h;
    const left = Math.hypot(dx, dy);
    const part = left > 0 ? Math.min(1, (w.speed * dt) / left) : 1;
    const x = w.x + (w.tx - w.x) * part;
    const y = w.y + (w.ty - w.y) * part;

    // Someone's in the way after all: stop here and think again
    const blocked = others.some((o) => {
      const next = apart(x, y, o.x, o.y, room);
      return next < 1 && next < apart(w.x, w.y, o.x, o.y, room);
    });
    if (blocked || part === 1) {
      if (!blocked) {
        w.x = x;
        w.y = y;
      }
      w.tx = w.x;
      w.ty = w.y;
      w.rest = blocked ? 0.4 + random() * 0.6 : REST.min + random() * REST.more;
      continue;
    }
    w.x = x;
    w.y = y;
    w.walking = true;
  }
}
