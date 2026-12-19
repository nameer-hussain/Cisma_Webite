import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ClaimInvites from "@/components/ClaimInvites";

export const metadata: Metadata = {
  title: "CISMA",
  description:
    "Corpus-Informed Studies: Methodologies and Applications (CISMA) — an international conference exploring corpus-based methodologies and their applications.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ClaimInvites />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}