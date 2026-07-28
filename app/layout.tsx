import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

// Modernist runs on a single typeface. Japanese falls back to system-ui.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["400", "600", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "面接リハーサル",
  description: "AI面接官とリアルタイムで模擬面接ができる練習用アプリです。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
