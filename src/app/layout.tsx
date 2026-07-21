import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { Suspense } from "react";
import { NavigationBar } from "@/components/NavigationBar";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "JJWL-LCS | Logistics Control",
  description: "Logistics Control System for Events",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${montserrat.variable} font-sans antialiased min-h-screen bg-jjwl-dark text-white selection:bg-jjwl-red selection:text-white`}
      >
        {/* Barra de progresso de navegação — aparece no topo durante trocas de rota */}
        <Suspense fallback={null}>
          <NavigationBar />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
