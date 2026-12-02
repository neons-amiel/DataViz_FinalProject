import type { Metadata } from "next";
import { Public_Sans } from "next/font/google";
import DataProvider from "@/components/DataProvider";
import Sidebar from "@/components/Sidebar";
import StoryProvider from "@/components/story/StoryContext";
import "./globals.css";
import "./story.css";

const publicSans = Public_Sans({
  subsets: ["latin"],
  variable: "--font-public-sans",
});

export const metadata: Metadata = {
  title: {
    default: "Family Income and Expenditure Survey Explorer",
    template: "%s · FIES Explorer",
  },
  description:
    "Upload the PSA Family Income and Expenditure Survey (FIES) file, clean it automatically, and explore how Filipino families earn and spend.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={publicSans.variable}>
      <body className="font-sans antialiased">
        <DataProvider>
          <StoryProvider>
            <div className="md:flex">
              <Sidebar />
              <main className="min-h-screen min-w-0 flex-1">{children}</main>
            </div>
          </StoryProvider>
        </DataProvider>
      </body>
    </html>
  );
}
