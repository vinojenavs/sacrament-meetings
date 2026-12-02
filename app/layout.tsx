import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: {
    default: "Sacrament Meeting Planner",
    template: "%s | Sacrament Meeting Planner",
  },
  description: "Manage and view sacrament meeting agendas.",
  openGraph: {
    title: "Sacrament Meeting Planner",
    description: "Manage and view sacrament meeting agendas.",
    type: "website",
    siteName: "Sacrament Meeting Planner",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white">
        <Header />
        <main className="flex-1 max-w-6xl w-full mx-auto p-6 bg-white">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
