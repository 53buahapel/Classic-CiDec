import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "./components/Sidebar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Classic CiDec — Encryption & Decryption Calculator",
  description:
    "A web-based classical cipher calculator featuring Vigenère, Affine, Playfair, Hill, and Enigma ciphers with encrypt and decrypt capabilities.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable}`}
      >
        <div className="flex min-h-screen">
          <Sidebar />
          <main
            className="flex-1 p-8 max-w-[760px] transition-[margin-left] duration-200 ease-in-out max-sm:p-6"
            style={{ marginLeft: 'var(--sidebar-current-width, 0px)' }}
          >
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
