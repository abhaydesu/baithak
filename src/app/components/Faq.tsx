"use client";

import { useId, useState } from "react";
import Link from "next/link";

import type { Faq as FaqItem } from "@/lib/faq";

/**
 * Clean hairline accordion: quiet dividers, crisp typography, smooth grid-row
 * reveal. Closed answers remain in the DOM for search engines but are inert.
 */
export default function Faq({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();

  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((item, i) => {
        const isOpen = open === i;
        const panel = `${base}-panel-${i}`;
        const button = `${base}-button-${i}`;
        return (
          <li key={item.question}>
            <h3>
              <button
                id={button}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left text-[0.96875rem] font-medium leading-snug tracking-[-0.01em] text-ink transition-colors hover:text-ink-soft sm:py-7 sm:text-[1.03125rem]"
              >
                {item.question}
                <span aria-hidden="true" className="faq-icon shrink-0 text-ink-soft" data-open={isOpen}>
                  <span />
                  <span />
                </span>
              </button>
            </h3>
            <div
              id={panel}
              role="region"
              aria-labelledby={button}
              inert={!isOpen}
              className="faq-panel"
              data-open={isOpen}
            >
              <div className="overflow-hidden">
                <div className="faq-body max-w-xl pb-7 pr-4 sm:pb-8 sm:pr-10">
                  <p className="text-[0.9375rem] leading-relaxed text-ink-soft">
                    {item.answer}
                  </p>
                  {item.link && (
                    <Link
                      href={item.link.href}
                      className="mt-1 inline-flex min-h-11 items-center gap-1 text-[0.9375rem] font-medium text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-ink"
                    >
                      {item.link.label} →
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
