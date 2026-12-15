"use client";

import { useState } from "react";
import { useCart } from "../../../components/CartProvider";
import { useRouter } from "next/navigation";

interface Props {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    image: string;
    stock: number;
  };
}

export default function AddToCartButton({ product }: Props) {
  const { addToCart } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addToCart({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: product.image,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    addToCart({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: product.image,
    });
    router.push("/cart");
  };

  if (product.stock <= 0) {
    return (
      <button disabled className="w-full bg-gray-300 text-gray-600 py-3 rounded-lg font-semibold cursor-not-allowed">
        স্টক শেষ (Out of Stock)
      </button>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3 mt-6">
      <button
        onClick={handleAdd}
        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition"
      >
        {added ? "✅ কার্টে যোগ হয়েছে!" : "🛒 কার্টে যোগ করুন"}
      </button>
      <button
        onClick={handleBuyNow}
        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-6 rounded-lg transition"
      >
        ⚡ এখনই অর্ডার করুন
      </button>
    </div>
  );
}
