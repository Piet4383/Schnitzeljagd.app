import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Schnitzeljagd-Generator",
  description: "Erstelle in Minuten eine fertige Schatzsuche für Kinder – kostenloses MVP.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
