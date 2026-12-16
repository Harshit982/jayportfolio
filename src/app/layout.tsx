import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display, Mrs_Saint_Delafield } from "next/font/google";
import Image from "next/image";
import "./globals.css";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans" });
const serif = Playfair_Display({ subsets: ["latin"], variable: "--font-serif", weight: ["600", "700"] });
const script = Mrs_Saint_Delafield({ subsets: ["latin"], variable: "--font-script", weight: "400" });

export const metadata: Metadata = {
  title: "Jayaprakash — Portfolio",
  description: "Landing page of Jayaprakash: about, expertise, journey, impact and contact.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${script.variable}`}>
      <body className="font-sans">
        {children}
        {/* ZENSIA.SI watermark: fixed bottom-left on every page, faint and click-through */}
        <div aria-hidden className="pointer-events-none fixed bottom-3 left-3 z-30 w-24 select-none rounded-full border border-teal-mist bg-white px-2.5 py-1.5 opacity-60 sm:bottom-6 sm:left-6 sm:w-44 sm:px-4 sm:py-2.5">
          <Image src="/images/zensia-logo.png" alt="" width={900} height={164} className="h-auto w-full" priority={false} />
        </div>
      </body>
    </html>
  );
}
