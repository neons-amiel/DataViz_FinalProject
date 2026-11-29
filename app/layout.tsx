import type { Metadata } from "next";
import { Public_Sans } from "next/font/google";
import "./globals.css";

const publicSans = Public_Sans({
  subsets: ["latin"],
  variable: "--font-public-sans",
});

export const metadata: Metadata = {
  title: "FIES Explorer",
  description:
    "Upload a Family Income and Expenditure Survey CSV, clean it automatically, and explore the dashboards.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={publicSans.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
