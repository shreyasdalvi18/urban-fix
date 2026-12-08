import type { Metadata } from "next";
import { Archivo_Black, Space_Grotesk } from "next/font/google";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";

const archivo = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-archivo",
});

const space = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
});

export const metadata: Metadata = {
  title: "UrbanFix — Civic Complaints, Pune",
  description: "Report and track civic complaints with Pune Municipal Corporation.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${space.variable}`}>
      <body>{children}</body>
    </html>
  );
}
