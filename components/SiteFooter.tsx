import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer id="footer" className="bg-gray-900 text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-xl font-extrabold text-white mb-3">
            Inbilo<span className="text-blue-400">.com</span>
          </h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            সেরা মানের প্রিমিয়াম ফ্যাশন, গ্যাজেট এবং লাইফস্টাইল পণ্য এখন আপনার হাতের মুঠোয়। দ্রুত ডেলিভারি ও বিশ্বস্ত সেবা।
          </p>
        </div>

        <div>
          <h4 className="text-base font-bold text-white mb-3">গুরুত্বপূর্ণ লিংক</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>
              <Link href="/track-order" className="hover:text-white transition">
                অর্ডার ট্র্যাক করুন
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="hover:text-white transition">
                গোপনীয়তা নীতি
              </Link>
            </li>
            <li>
              <Link href="/return-policy" className="hover:text-white transition">
                রিটার্ন ও রিফান্ড নীতি
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white transition">
                শর্তাবলি
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-base font-bold text-white mb-3">যোগাযোগের ঠিকানা</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>📍 ভোলাহাট, চাঁপাইনবাবগঞ্জ</li>
            <li>
              📞 <a href="tel:01797634076" className="hover:text-white transition">01797634076</a>
            </li>
            <li>
              💬{" "}
              <a
                href="https://wa.me/8801797634076"
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-400 hover:text-green-300 transition font-medium"
              >
                WhatsApp: 01797634076
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-base font-bold text-white mb-3">আমাদের সাথে যুক্ত থাকুন</h4>
          <div className="flex flex-col gap-3 items-start">
            <a
              href="https://www.facebook.com/ShopInbilo"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition"
            >
              Facebook পেজ ভিজিট করুন
            </a>
            <a
              href="https://wa.me/8801797634076"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition"
            >
              WhatsApp-এ মেসেজ দিন
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800 py-5 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} Inbilo.com — সর্বস্বত্ব সংরক্ষিত।
      </div>
    </footer>
  );
}
