import { Geist, Geist_Mono,Inter } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "QueryDB - AI Interface for Databases",
  description: "Talk directly to your SQL or NoSQL database using plain English.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-zinc-950 text-zinc-50 antialiased`}>
        <div className="flex h-screen w-screen overflow-hidden">
          {children}
        </div>
      </body>
    </html>
  );
}
