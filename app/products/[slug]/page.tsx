import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "../../../lib/prisma";
import AddToCartButton from "./AddToCartButton";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!product) {
    notFound();
  }

  const basePrice = Number(product.basePrice);
  const discountPrice = product.discountPrice ? Number(product.discountPrice) : null;
  const finalPrice = discountPrice ?? basePrice;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Link href="/" className="text-blue-600 hover:underline text-sm mb-6 inline-block">
        ← হোমপেজে ফিরে যান
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* প্রোডাক্ট ছবি */}
        <div className="bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center h-80 md:h-96">
          <img
            src={product.images[0] || "https://placehold.co/600x600?text=Product"}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* প্রোডাক্ট তথ্য */}
        <div className="flex flex-col justify-between">
          <div>
            <span className="bg-blue-50 text-blue-600 text-xs font-semibold px-3 py-1 rounded-full">
              {product.category.name}
            </span>
            <h1 className="text-2xl md:text-3xl font-bold mt-3 text-gray-900">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mt-4">
              {discountPrice ? (
                <>
                  <span className="text-3xl font-bold text-blue-600">৳{discountPrice}</span>
                  <span className="text-lg text-gray-400 line-through">৳{basePrice}</span>
                </>
              ) : (
                <span className="text-3xl font-bold text-blue-600">৳{basePrice}</span>
              )}
            </div>

            <p className="mt-3 text-sm">
              স্টক অবস্থা:{" "}
              {product.stock > 0 ? (
                <span className="text-emerald-600 font-semibold">ইন স্টক ({product.stock}টি বাকি)</span>
              ) : (
                <span className="text-red-600 font-semibold">স্টক শেষ</span>
              )}
            </p>

            <div className="mt-6 border-t pt-4">
              <h3 className="font-semibold text-gray-800 mb-2">পণ্যের বিবরণ:</h3>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          </div>

          <AddToCartButton
            product={{
              id: product.id,
              name: product.name,
              slug: product.slug,
              price: finalPrice,
              image: product.images[0] || "https://placehold.co/600x600?text=Product",
              stock: product.stock,
            }}
          />
        </div>
      </div>
    </div>
  );
}
