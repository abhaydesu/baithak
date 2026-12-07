"use client";

import { domAnimation, LazyMotion } from "framer-motion";

/**
 * Provides only the lightweight DOM animation feature set (~15 KB smaller than
 * full `motion` / `domMax`) to all `m.*` components across the app.
 */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      {children}
    </LazyMotion>
  );
}
