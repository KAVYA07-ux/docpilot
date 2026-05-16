import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import { LoginButton } from "@/components/auth/LoginButton";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DocPilot | Sales Intelligence",
  description: "AI-powered sales data management and dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="antialiased font-sans">
        {/* Navigation Bar Overlay */}
        <nav className="fixed top-0 w-full z-50 glass-panel !rounded-none !border-x-0 !border-t-0 !border-b !border-b-white/10 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-secondary flex items-center justify-center font-bold text-white shadow-lg">
              DP
            </div>
            <span className="font-outfit font-semibold text-xl tracking-wide text-white">DocPilot</span>
          </div>
          <div className="flex items-center gap-4">
            <LoginButton className="px-5 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition-colors" />
          </div>
        </nav>
        
        {/* Main Content Area */}
        <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto min-h-screen flex flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}
