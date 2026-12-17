import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display, Mrs_Saint_Delafield } from "next/font/google";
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
      </body>
    </html>
  );
}
