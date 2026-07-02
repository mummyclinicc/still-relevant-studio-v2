import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { BrandVoiceProvider } from "@/context/BrandVoiceContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Still Relevant Studio",
  description: "AI-powered content creation for Still Relevant with Temi",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <BrandVoiceProvider>{children}</BrandVoiceProvider>
      </body>
    </html>
  );
}
