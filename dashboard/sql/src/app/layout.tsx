import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Credit Card Fraud Risk & Anomaly Detection Analysis",
  description:
    "Ringkasan pemantauan risiko transaksi kartu kredit, distribusi nominal, profil temporal, dan triase anomali multidimensi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#070B14] text-slate-100 font-sans selection:bg-rose-500/30 selection:text-rose-100">
        {children}
      </body>
    </html>
  );
}
