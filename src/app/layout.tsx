import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Baloo_Bhaijaan_2, Labrada } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const baloo = Baloo_Bhaijaan_2({ variable: "--font-baloo", subsets: ["latin"], weight: ["500"] });
const labrada = Labrada({ variable: "--font-labrada", subsets: ["latin"], style: ["italic"], weight: ["400"] });

export const metadata: Metadata = {
  title: "Flyndev — Software Development Studio",
  description:
    "Flyndev is a software development studio building websites, web applications, software, systems, automation and SEO for businesses worldwide.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geist.variable} ${geistMono.variable} ${baloo.variable} ${labrada.variable}`}>
        {children}
      </body>
    </html>
  );
}
