import type { Metadata } from "next";
import { IBM_Plex_Mono, Instrument_Serif, JetBrains_Mono, Montserrat, Plus_Jakarta_Sans } from "next/font/google";
import ArchitecturalGrid from "@/components/ArchitecturalGrid";
import Navbar from "@/components/Navbar";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-src",
  weight: ["400", "500"],
  subsets: ["latin"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat-src",
  weight: ["600", "700", "800"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TAMA ARCHITECTURES — Architecture, Approvals & Interiors, Annur, Coimbatore",
  description:
    "TAMA ARCHITECTURES, Annur, Coimbatore. Est. 2016. Building approval plans, bank estimations, architectural plans, interior & exterior design and interior work execution.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // data-js is set by the inline script before hydration
      suppressHydrationWarning
      className={`${instrumentSerif.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} ${montserrat.variable} ${plexMono.variable} h-full antialiased`}
    >
      <head>
        {/* Marks JS as available so entrance-animated elements can start hidden (no flash);
            without JS the attribute is never set and everything stays visible. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.js='1'" }} />
      </head>
      <body className="relative isolate flex min-h-full flex-col">
        <SmoothScrollProvider>
          <ArchitecturalGrid />
          <Navbar />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
