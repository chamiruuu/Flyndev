import type { Metadata, Viewport } from "next";
import { Geist_Mono, Michroma } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

/*
 * One type family for the whole site: Archivo, a variable grotesk with a width axis (62-125%).
 * Body text uses its normal width; headings use it at 125% wide, bold and uppercase, the way
 * airlines paint their names on a fuselage, with the accent word in the wide italic.
 * Bundled from @fontsource, so builds never depend on a font download.
 */
const archivo = localFont({
  variable: "--font-body",
  src: [
    { path: "../../node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2", style: "normal" },
    { path: "../../node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-italic.woff2", style: "italic" },
  ],
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  display: "swap",
});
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
        className={`${archivo.variable} ${geistMono.variable} ${michroma.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
