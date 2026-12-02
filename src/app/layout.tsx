import type { Metadata, Viewport } from "next";
import { Geist_Mono, Labrada, Michroma, IBM_Plex_Mono, Inter } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

// Both sans faces are bundled from @fontsource, so builds never depend on a font download.
// Body text: Instrument Sans (variable 400-700). Crisp and a little narrow, it reads well at 15-20px.
const body = localFont({
  variable: "--font-body",
  src: "../../node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2",
  weight: "400 700",
  display: "swap",
});
// Headings: Bricolage Grotesque (variable weight + optical size), sharp but still warm.
const display = localFont({
  variable: "--font-display",
  src: "../../node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-opsz-normal.woff2",
  weight: "200 800",
  display: "swap",
});
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const labrada = Labrada({ variable: "--font-labrada", subsets: ["latin"], style: ["italic"], weight: ["400"] });
// Boarding passes and the pre-flight checklist use their own type, as approved in their reference files.
const michroma = Michroma({ variable: "--font-michroma", subsets: ["latin"], weight: ["400"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex", subsets: ["latin"], weight: ["400", "500"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], weight: ["400", "500", "600"] });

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
        className={`${body.variable} ${geistMono.variable} ${display.variable} ${labrada.variable} ${michroma.variable} ${plexMono.variable} ${inter.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
