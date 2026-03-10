import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ImpactNexus | TaxTwin AI — Financial & Tax Intelligence",
  description: "AI-powered Indian Income Tax advisor, regime simulator, OCR receipt parser, and deduction optimizer for FY 2024-25.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#f1f5f9] text-slate-800 font-sans">
        {children}
      </body>
    </html>
  );
}
