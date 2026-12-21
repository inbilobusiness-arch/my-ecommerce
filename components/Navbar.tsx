"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";

export default function Navbar() {
  const { totalItems } = useCart();

  return (
    <header className="bg-white shadow-sm sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold text-blue-600">
          Inbilo.com
        </Link>
        <nav className="flex items-center gap-3 sm:gap-5 font-medium text-gray-700 text-sm sm:text-base">
          <Link href="/" className="hover:text-blue-600 hidden sm:inline">
            হোম
          </Link>
          <Link href="/track-order" className="hover:text-blue-600 whitespace-nowrap">
            অর্ডার ট্র্যাক
          </Link>
          <Link
            href="/cart"
            className="bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-1.5 rounded-lg font-semibold transition whitespace-nowrap"
          >
            🛒 কার্ট ({totalItems})
          </Link>
        </nav>
      </div>
    </header>
  );
}
