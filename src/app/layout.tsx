import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/app-shell";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Plant Operation — PT. Bionic Natura",
  description:
    "Dashboard operasional pabrik terintegrasi untuk Manager, PPIC, Produksi, Marketing, Warehouse FG, dan Warehouse RM.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
      lang="id"
      suppressHydrationWarning
    >
      <body className="min-h-full bg-[#EEF3F0] text-[#0F172A] dark:bg-[#0F172A] dark:text-[#F8FAFC]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
