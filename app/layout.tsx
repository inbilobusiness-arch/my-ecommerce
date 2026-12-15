import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "../components/CartProvider";
import Navbar from "../components/Navbar";

export const metadata: Metadata = {
  title: "MyShop - অনলাইন শপিং স্টোর",
  description: "সেরা মানের ফ্যাশন, গ্যাজেট ও লাইফস্টাইল পণ্য",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn">
      <body className="bg-gray-50 text-gray-800 min-h-screen flex flex-col">
        <CartProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
        </CartProvider>
      </body>
    </html>
  );
}
