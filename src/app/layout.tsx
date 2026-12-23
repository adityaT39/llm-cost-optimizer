import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Link previews need whole addresses, not paths.
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Overtoken: what your LLM bill should be",
    template: "%s | Overtoken",
  },
  description:
    "See what your team spends on LLM APIs and how to cut it. Free, with no login.",
  // X takes the title, text and image from the Open Graph tags.
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
