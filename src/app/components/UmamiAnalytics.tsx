import Script from "next/script";

const DEFAULT_SCRIPT_URL = "https://cloud.umami.is/script.js";
const DEFAULT_WEBSITE_ID = "b1c0b620-2e15-441c-bfa9-549d95c6e362";

/**
 * Loads the Umami Cloud tracker in production via `next/script`.
 * Umami automatically observes History API changes for Next.js App Router
 * client-side navigations, so pageviews need no manual route hook.
 */
export default function UmamiAnalytics() {
  if (process.env.NODE_ENV !== "production") return null;

  const src = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL || DEFAULT_SCRIPT_URL;
  const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || DEFAULT_WEBSITE_ID;
  const domains = process.env.NEXT_PUBLIC_UMAMI_DOMAINS || undefined;

  return (
    <Script
      src={src}
      data-website-id={websiteId}
      {...(domains ? { "data-domains": domains } : {})}
      strategy="afterInteractive"
    />
  );
}
