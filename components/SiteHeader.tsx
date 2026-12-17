import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="bg-blue-600 text-white font-extrabold px-2.5 py-1 rounded-lg text-lg tracking-tight">
            In
          </span>
          <span className="text-xl font-extrabold text-gray-900">
            Inbilo<span className="text-blue-600">.com</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-700">
          <Link href="/" className="hover:text-blue-600 transition">হোম</Link>
          <a href="#products" className="hover:text-blue-600 transition">সব পণ্য</a>
          <a href="#footer" className="hover:text-blue-600 transition">যোগাযোগ</a>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="tel:01797634076"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full hover:bg-blue-100 transition"
          >
            📞 01797634076
          </a>
        </div>
      </div>
    </header>
  );
}
