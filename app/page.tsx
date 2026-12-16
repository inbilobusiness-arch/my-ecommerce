import { prisma } from "../lib/prisma";
import ProductCatalog from "../components/ProductCatalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  try {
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
      {/* হিরো ব্যানার */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-14 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            সেরা মানের পণ্য এখন আপনার হাতের নাগালে
          </h1>
          <p className="text-blue-100 text-lg mb-6 max-w-2xl mx-auto">
            সাশ্রয়ী মূল্যে প্রিমিয়াম ফ্যাশন, গ্যাজেট এবং লাইফস্টাইল পণ্য অর্ডার করুন ঘরে বসেই।
          </p>
          <a
            href="#products"
            className="inline-block bg-white text-blue-600 font-semibold px-6 py-3 rounded-lg shadow hover:bg-gray-100 transition"
          >
            শপিং শুরু করুন
          </a>
        </div>
      </section>

      {/* সার্চ, ক্যাটাগরি ফিল্টার এবং প্রোডাক্ট লিস্ট */}
      <ProductCatalog
        products={formattedProducts}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
      />

      {/* ফুটার */}
      <footer className="bg-gray-900 text-gray-400 py-8 text-center text-sm mt-12">
        <p>© {new Date().getFullYear()} MyShop. সর্বস্বত্ব সংরক্ষিত।</p>
      </footer>
    </div>
  );

  } catch (err: any) {
    return <div style={{padding: "40px", fontFamily: "sans-serif"}}><h2>Database Error:</h2><pre style={{color: "red", whiteSpace: "pre-wrap"}}>{String(err?.message || err)}</pre><br/><a href="/admin/login" style={{color: "blue", textDecoration: "underline"}}>Go to Admin Login</a></div>;
  }
}
