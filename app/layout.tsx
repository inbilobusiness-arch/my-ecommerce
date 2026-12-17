import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "../components/CartProvider";
import Navbar from "../components/Navbar";
import SiteFooter from "../components/SiteFooter";
import FloatingWhatsApp from "../components/FloatingWhatsApp";

export const metadata: Metadata = {
  title: "Inbilo.com - অনলাইন শপিং স্টোর",
  description: "সেরা মানের ফ্যাশন, গ্যাজেট ও লাইফস্টাইল পণ্য — ভোলাহাট, চাঁপাইনবাবগঞ্জ। যোগাযোগ: 01797634076",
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
          <div className="bg-blue-700 text-white text-xs sm:text-sm py-2 px-4">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">Inbilo.com — বিশ্বস্ত অনলাইন শপ</span>
              <div className="flex items-center gap-4">
                <a href="tel:01797634076" className="hover:underline">📞 01797634076</a>
                <a
                  href="https://www.facebook.com/ShopInbilo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  Facebook পেজ
                </a>
              </div>
            </div>
          </div>
          <Navbar />
          <div className="flex-1">{children}</div>
          <SiteFooter />
          <FloatingWhatsApp />
        </CartProvider>
      </body>
    </html>
  );
}
