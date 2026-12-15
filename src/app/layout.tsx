import type { Metadata } from "next";
import { Big_Shoulders, Inter_Tight } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import "./globals.css";

const display = Big_Shoulders({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: ["600", "800", "900"],
});
const body = Inter_Tight({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "FitLocker — Gym & home workout equipment",
  description:
    "Dumbbells, mats, machines and bands for your home gym. Pick your weight, see the material, know your delivery cost.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
