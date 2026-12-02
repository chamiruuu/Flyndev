import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Baloo_Bhaijaan_2, Labrada, Michroma, IBM_Plex_Mono, Inter } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const baloo = Baloo_Bhaijaan_2({ variable: "--font-baloo", subsets: ["latin"], weight: ["500"] });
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
        className={`${geist.variable} ${geistMono.variable} ${baloo.variable} ${labrada.variable} ${michroma.variable} ${plexMono.variable} ${inter.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
