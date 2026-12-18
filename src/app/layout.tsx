import type { Metadata, Viewport } from "next";
import { Baloo_Bhaijaan_2, Geist_Mono, Labrada, Manrope, Michroma } from "next/font/google";
import SiteCursor from "@/components/SiteCursor";
import Takeoff from "@/components/Takeoff";
import SmoothScroll from "@/components/SmoothScroll";
import JsFlag from "@/components/JsFlag";
import Preloader from "@/components/Preloader";
import SiteGrid from "@/components/SiteGrid";
import StructuredData from "@/components/StructuredData";
import "./globals.css";

/*
 * The owner's pick, from the Figma: Baloo Bhaijaan 2 for headings with Labrada italic for the accent word,
 * and Manrope for everything you read. next/font downloads them at build time and serves them from this site.
 */
const manrope = Manrope({ variable: "--font-body", subsets: ["latin"] });
const baloo = Baloo_Bhaijaan_2({ variable: "--font-display", subsets: ["latin"], weight: ["500"] });
const labrada = Labrada({ variable: "--font-accent", subsets: ["latin"], weight: ["400"], style: ["italic"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// Michroma: the airport codes on the boarding passes only, so it is not preloaded on every page.
const michroma = Michroma({ variable: "--font-michroma", subsets: ["latin"], weight: ["400"], preload: false });

export const metadata: Metadata = {
  metadataBase: new URL("https://flyndev.com"),
  title: "Flyndev — Software Development Studio",
  description:
    "Flyndev is a software development studio building websites, web applications, software, systems, automation and SEO for businesses worldwide.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The inline script adds the "js" class before React loads, so the class is allowed to differ.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Marks JS as on before paint, so scroll reveals (.rv) only hide content when they can show it. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {/* First visit this session (and motion allowed): show the flight preloader before anything paints. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(!sessionStorage.getItem('fd-pre')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('pre');else document.documentElement.classList.add('nopre')}catch(e){}",
          }}
        />
      </head>
      <body
        className={`${manrope.variable} ${baloo.variable} ${labrada.variable} ${geistMono.variable} ${michroma.variable}`}
      >
        <StructuredData />
        <JsFlag />
        <Preloader />
        <SiteGrid />
        {children}
        <SiteCursor />
        <Takeoff />
        <SmoothScroll />
      </body>
    </html>
  );
}
