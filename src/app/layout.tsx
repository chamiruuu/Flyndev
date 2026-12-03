import type { Metadata, Viewport } from "next";
import { Doto, Geist_Mono, Manrope, Michroma, Syne } from "next/font/google";
import "./globals.css";

/*
 * The owner's pick: Syne for headings, Manrope for everything you read, and the dot-matrix Doto for the
 * one word "takeoff." in the hero. next/font downloads them at build time and serves them from this site.
 */
const manrope = Manrope({ variable: "--font-body", subsets: ["latin"] });
const syne = Syne({ variable: "--font-display", subsets: ["latin"] });
const doto = Doto({ variable: "--font-dots", subsets: ["latin"], weight: "900" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// Michroma: the airport codes on the boarding passes only.
const michroma = Michroma({ variable: "--font-michroma", subsets: ["latin"], weight: ["400"] });

export const metadata: Metadata = {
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
      </head>
      <body
        className={`${manrope.variable} ${syne.variable} ${doto.variable} ${geistMono.variable} ${michroma.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
