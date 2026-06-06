import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://wastewater-regime-demo.example'),
  title: "Sovereign Wastewater & Syndromic Surveillance | Regime Detection for Public Health",
  description: "AI-powered regime detection and anomaly detection for Australia's wastewater and syndromic surveillance. Early outbreak warning using quant-finance methods transferred to public health. Supporting the Australian Centre for Disease Control.",
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "Sovereign Wastewater & Syndromic Anomaly Detection",
    description: "Early detection of outbreaks using UMAP/HDBSCAN-style regime detection and multi-signal fusion on public Australian wastewater and notifiable disease data. A sovereign capability demonstration for the Australian CDC.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#0b1320] text-white">
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
