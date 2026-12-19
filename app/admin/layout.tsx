"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // লগইন পেজে নেভিগেশন বার দেখানোর দরকার নেই
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const navLinks = [
    { href: "/admin/orders", label: "অর্ডারসমূহ" },
    { href: "/admin/products", label: "পণ্যসমূহ" },
    { href: "/admin/dropshipping", label: "ড্রপশিপিং হাব" },
    { href: "/admin/banner", label: "ব্যানার সেটিংস" },
    { href: "/admin/settings", label: "সেটিংস" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto">
            <Link
              href="/admin/orders"
              className="font-extrabold text-lg text-blue-700 whitespace-nowrap"
            >
              Inbilo Admin
            </Link>
            <div className="flex items-center gap-2 sm:gap-4">
              {navLinks.map((link) => {
                const isActive = pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <Link
            href="/"
            className="text-sm font-medium text-gray-500 hover:text-blue-600 whitespace-nowrap hidden sm:inline"
          >
            ওয়েবসাইট দেখুন →
          </Link>
        </div>
      </nav>

      <main className="py-6">{children}</main>
    </div>
  );
}
