import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pixii Autopilot — Amazon Listing Intelligence",
  description: "Monitor competitor listings nightly. Get instant Pixii creative briefs when they change.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-[#0d0d1a] text-white">{children}</body>
    </html>
  );
}
