"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

interface Category {
  id: string;
  name: string;
}

interface ProductItem {
  id: string;
  name: string;
  slug: string;
  basePrice: number;
  discountPrice: number | null;
  images: string[];
  categoryId: string;
  categoryName: string;
}

export default function ProductCatalog({
  products,
  categories,
}: {
  products: ProductItem[];
  categories: Category[];
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "ALL" || product.categoryId === selectedCategory;
      const matchesSearch =
        product.name.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
        product.categoryName.toLowerCase().includes(searchQuery.toLowerCase().trim());

      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* সার্চ বার ও ক্যাটাগরি ফিল্টার */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mb-8 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">পণ্য খুঁজুন ও বাছাই করুন</h2>
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="🔍 প্রোডাক্টের নাম লিখুন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-gray-300 px-4 py-2.5 rounded-xl text-sm focus:outline-blue-600"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 text-sm"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* ক্যাটাগরি বাটনসমূহ */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
            <button
              onClick={() => setSelectedCategory("ALL")}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                selectedCategory === "ALL"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              সব পণ্য ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                  selectedCategory === cat.id
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* প্রোডাক্ট গ্রিড সেকশন */}
      <div id="products">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">আমাদের কালেকশন</h2>
          <span className="text-sm text-gray-500">{filteredProducts.length}টি পণ্য পাওয়া গেছে</span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border text-center">
            <p className="text-gray-500 text-lg mb-3">আপনার খোঁজা অনুযায়ী কোনো প্রোডাক্ট পাওয়া যায়নি।</p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("ALL");
              }}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium"
            >
              সব ফিল্টার মুছুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition flex flex-col"
              >
                <Link href={`/products/${product.slug}`} className="block aspect-square bg-white p-1 overflow-hidden">
                  <img
                    src={product.images[0] || "https://placehold.co/600x600?text=Product"}
                    alt={product.name}
                    className="w-full h-full object-contain hover:scale-105 transition duration-300"
                  />
                </Link>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-xs text-blue-600 font-medium bg-blue-50 px-2 py-0.5 rounded">
                      {product.categoryName}
                    </span>
                    <Link href={`/products/${product.slug}`}>
                      <h3 className="font-semibold text-lg mt-2 hover:text-blue-600 line-clamp-1">
                        {product.name}
                      </h3>
                    </Link>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center gap-2 mb-3">
                      {product.discountPrice ? (
                        <>
                          <span className="text-xl font-bold text-gray-900">৳{product.discountPrice}</span>
                          <span className="text-sm text-gray-400 line-through">৳{product.basePrice}</span>
                        </>
                      ) : (
                        <span className="text-xl font-bold text-gray-900">৳{product.basePrice}</span>
                      )}
                    </div>

                    <Link
                      href={`/products/${product.slug}`}
                      className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition"
                    >
                      বিস্তারিত দেখুন
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
