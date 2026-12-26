import "./globals.css";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import Header from "../components/Header";
import Footer from "../components/Footer";
import DbStatus from "../components/DbStatus";
import { SCHOOL } from "../lib/data";

const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Sora({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  title: SCHOOL.name + " - " + SCHOOL.city,
  description: SCHOOL.tagline + ". Online admission, fees, attendance, results and notices for Nursery to Class 5.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={body.variable + " " + display.variable}>
      <body>
        <Header />
        <DbStatus />
        <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-5 sm:px-6 sm:py-9">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
