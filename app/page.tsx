import { prisma } from "../lib/prisma";
import ProductCatalog from "../components/ProductCatalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await prisma.product.findMany({
    where: { isPublished: true },
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  const formattedProducts = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    basePrice: Number(p.basePrice),
    discountPrice: p.discountPrice ? Number(p.discountPrice) : null,
    images: p.images,
    categoryId: p.categoryId,
    categoryName: p.category.name,
  }));

  return (
    <div>
      {/* হরিজন্টাল হিরো ব্যানার + ভার্টিক্যাল প্রোমো ব্যানার */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* মূল হরিজন্টাল ব্যানার */}
          <div className="lg:col-span-2 bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 text-white rounded-2xl p-8 md:p-12 flex flex-col justify-center shadow-lg relative overflow-hidden">
            <span className="inline-block bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full w-fit mb-4 backdrop-blur-sm">
              Inbilo.com — বিশ্বস্ত অনলাইন শপ
            </span>
            <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4">
              সেরা মানের পণ্য এখন আপনার হাতের নাগালে
            </h1>
            <p className="text-blue-100 text-base md:text-lg mb-7 max-w-xl">
              সাশ্রয়ী মূল্যে প্রিমিয়াম ফ্যাশন, গ্যাজেট এবং লাইফস্টাইল পণ্য অর্ডার করুন ঘরে বসেই। দ্রুত ডেলিভারি সারা বাংলাদেশে।
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#products"
                className="inline-block bg-white text-blue-700 font-bold px-6 py-3 rounded-xl shadow hover:bg-gray-100 transition"
              >
                শপিং শুরু করুন
              </a>
              <a
                href="tel:01797634076"
                className="inline-block bg-blue-800/60 hover:bg-blue-800 text-white font-semibold px-6 py-3 rounded-xl border border-white/25 transition"
              >
                কল করুন: 01797634076
              </a>
            </div>
          </div>

          {/* ভার্টিক্যাল প্রোমো ব্যানার (২টি কার্ড) */}
          <div className="flex flex-col gap-5">
            <div className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-2xl p-6 flex flex-col justify-between shadow-md">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider bg-white/25 px-2.5 py-1 rounded-full">
                  বিশেষ ছাড়
                </span>
                <h2 className="text-2xl font-extrabold mt-3">
                  ধামাকা অফার ৩০% পর্যন্ত!
                </h2>
                <p className="text-orange-50 text-sm mt-1">
                  বাছাইকৃত পণ্যে সীমিত সময়ের জন্য বিশেষ মূল্যছাড়।
                </p>
              </div>
              <a
                href="#products"
                className="mt-4 inline-block text-sm font-bold underline underline-offset-4 hover:text-orange-100"
              >
                অফার দেখুন →
              </a>
            </div>

            <div className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl p-6 flex flex-col justify-between shadow-md">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider bg-white/25 px-2.5 py-1 rounded-full">
                  নতুন কালেকশন
                </span>
                <h2 className="text-2xl font-extrabold mt-3">
                  সেরা মানের নতুন পণ্য
                </h2>
                <p className="text-emerald-50 text-sm mt-1">
                  প্রতিদিনের প্রয়োজনীয় ও ট্রেন্ডি পণ্যের সেরা কালেকশন।
                </p>
              </div>
              <a
                href="https://www.facebook.com/ShopInbilo"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-sm font-bold underline underline-offset-4 hover:text-emerald-100"
              >
                Facebook পেজে দেখুন →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* সার্চ, ক্যাটাগরি ফিল্টার এবং প্রোডাক্ট লিস্ট */}
      <div id="products">
        <ProductCatalog
          products={formattedProducts}
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        />
      </div>
    </div>
  );
}
