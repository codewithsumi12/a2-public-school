import "./globals.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import DbStatus from "../components/DbStatus";
import { SCHOOL } from "../lib/data";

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
    <html lang="en">
      <body>
        <Header />
        <DbStatus />
        <main className="mx-auto min-h-[70vh] max-w-6xl px-3 py-4 sm:px-4 sm:py-6">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
