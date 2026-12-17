import { prisma } from "../lib/prisma";
import ProductCatalog from "../components/ProductCatalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, categories, bannerSetting] = await Promise.all([
    prisma.product.findMany({
      where: { isPublished: true },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
    }),
    prisma.siteSetting.findUnique({
      where: { key: "home_banner" },
    }),
  ]);

  const bannerSrc = bannerSetting?.value || "/banner.jpg";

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
          {/* মূল হরিজন্টাল ব্যানার (অ্যাডমিন প্যানেল থেকে পরিবর্তনযোগ্য) */}
          <div className="lg:col-span-2 relative rounded-2xl overflow-hidden shadow-lg aspect-[16/9] lg:aspect-auto lg:h-[360px]">
            <img
              src={bannerSrc}
              alt="Inbilo.com Banner"
              className="w-full h-full object-cover"
            />
            <a
              href="#products"
              className="absolute inset-0 bg-black/5 hover:bg-black/0 transition duration-200"
              aria-label="শপিং শুরু করুন"
            />
          </div>

          {/* ভার্টিক্যাল প্রোমো ব্যানার */}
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

      <div id="products">
        <ProductCatalog
          products={formattedProducts}
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        />
      </div>
    </div>
  );
}
