import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "La Correspondencia de Santa | Buzón del Polo Norte",
  description:
    "Escribe tu carta a Santa Claus y recibe una postal navideña directamente desde el taller del Polo Norte.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-crema text-[#1d1714] antialiased selection:bg-carmesi/20 selection:text-carmesi-dark">
        {children}
      </body>
    </html>
  );
}
