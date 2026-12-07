import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";

import { SITE } from "@/lib/site";
import Analytics from "./components/Analytics";
import Footer from "./components/Footer";
import MotionProvider from "./components/MotionProvider";
import NavDock from "./components/NavDock";
import "./globals.css";

/* Headings & wordmark: modern, warm geometric sans */
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

/* Body & UI: razor-sharp neutral sans */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name}: party games for friends and family, on one phone`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "party games",
    "game night",
    "games to play with friends",
    "family games",
    "imposter game",
    "dumb charades",
    "dumb charades movie names",
    "pictionary words",
    "family feud game",
    "desi party games",
    "Bollywood games",
    "games for Indian families",
  ],
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: SITE.locale,
    url: "/",
    title: `${SITE.name}: ${SITE.tagline}`,
    description: SITE.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name}: ${SITE.tagline}`,
    description: SITE.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf8" },
    { media: "(prefers-color-scheme: dark)", color: "#100f0e" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang={SITE.language}
      suppressHydrationWarning
      className={`${jakarta.variable} ${inter.variable}`}
    >
      <head>
        {/* Apply a saved theme before first paint, so dark mode never flashes light.
            The theme-color tag is the one ThemeToggle.tsx updates. Its value is in
            capitals so React doesn't take it for one of the viewport's own tags. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("baithak-theme");if(t==="light"||t==="dark"){document.documentElement.dataset.theme=t;var m=document.createElement("meta");m.name="theme-color";m.dataset.themeChoice="";m.content=t==="dark"?"#100F0E":"#FBFAF8";document.head.prepend(m)}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <MotionProvider>
          <Analytics />
          <NavDock />
          {children}
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
