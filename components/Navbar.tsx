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
        <nav className="flex items-center gap-5 font-medium text-gray-700">
          <Link href="/" className="hover:text-blue-600">হোম</Link>
          <Link
            href="/cart"
            className="bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-1.5 rounded-lg font-semibold transition"
          >
            🛒 কার্ট ({totalItems})
          </Link>
          <Link
            href="/admin/products"
            className="bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded text-sm"
          >
            অ্যাডমিন প্যানেল
          </Link>
        </nav>
      </div>
    </header>
  );
}
