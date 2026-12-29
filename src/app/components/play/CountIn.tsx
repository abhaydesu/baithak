"use client";

import { useEffect, useState } from "react";

import { sfx } from "@/lib/sfx";

/** 3, 2, 1, then 0 when everyone should move at once. */
export function useCountIn(on: boolean, muted: boolean) {
  const [count, setCount] = useState(on ? 3 : 0);

  useEffect(() => {
    if (count === 0) return;
    if (!muted) sfx.tick();
    const timer = setTimeout(() => {
      setCount(count - 1);
      if (count === 1 && !muted) sfx.ding();
    }, 850);
    return () => clearTimeout(timer);
    // Muting halfway through shouldn't restart the second.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  return count;
}

export function CountIn({ count }: { count: number }) {
  return (
    <div className="grid flex-1 place-items-center">
      <p key={count} className="play-count" role="status">
        {count}
      </p>
    </div>
  );
}
