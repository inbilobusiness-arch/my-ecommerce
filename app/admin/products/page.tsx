export const dynamic = "force-dynamic";
import Link from "next/link";
import { prisma } from "../../../lib/prisma";
import DeleteProductButton from "./DeleteProductButton";
import LogoutButton from "./LogoutButton";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-6xl mx-auto p-6 mt-8 text-gray-800">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">সব প্রোডাক্টের তালিকা ({products.length}টি)</h1>
          <p className="text-sm text-gray-500">আপনার স্টোরের সব সেভ করা পণ্য এখান থেকে পরিচালনা করুন</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/orders"
            className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-medium px-4 py-2 rounded-lg transition"
          >
            📦 অর্ডার দেখুন
          </Link>
          <Link
            href="/admin/products/new"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
          >
            + নতুন প্রোডাক্ট
          </Link>
          <LogoutButton />
        </div>
      </div>

      <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b text-sm text-gray-600">
              <th className="p-4">ছবি</th>
              <th className="p-4">প্রোডাক্টের নাম</th>
              <th className="p-4">ক্যাটাগরি</th>
              <th className="p-4">দাম (৳)</th>
              <th className="p-4">স্টক</th>
              <th className="p-4 text-right">অ্যাকশন</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50">
                <td className="p-4">
                  <img
                    src={product.images[0] || "https://placehold.co/100x100?text=No+Img"}
                    alt={product.name}
                    className="w-14 h-14 object-cover rounded border"
                  />
                </td>
                <td className="p-4 font-medium">{product.name}</td>
                <td className="p-4">
                  <span className="bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded">
                    {product.category.name}
                  </span>
                </td>
                <td className="p-4">
                  {product.discountPrice ? (
                    <div>
                      <span className="font-bold">৳{Number(product.discountPrice)}</span>
                      <span className="text-xs text-gray-400 line-through ml-1.5">
                        ৳{Number(product.basePrice)}
                      </span>
                    </div>
                  ) : (
                    <span className="font-bold">৳{Number(product.basePrice)}</span>
                  )}
                </td>
                <td className="p-4">{product.stock} টি</td>
                <td className="p-4 text-right space-x-2">
                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    className="bg-amber-50 hover:bg-amber-100 text-amber-700 font-medium px-3 py-1.5 rounded text-sm transition inline-block"
                  >
                    এডিট
                  </Link>
                  <DeleteProductButton id={product.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
