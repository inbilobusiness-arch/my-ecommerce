"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface ProductData {
  id: string;
  name: string;
  categoryName: string;
  basePrice: number;
  discountPrice: number | null;
  stock: number;
  imageUrl: string;
  description: string;
}

export default function EditProductForm({ initialData }: { initialData: ProductData }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: initialData.name,
    categoryName: initialData.categoryName,
    basePrice: String(initialData.basePrice),
    discountPrice: initialData.discountPrice ? String(initialData.discountPrice) : "",
    stock: String(initialData.stock),
    imageUrl: initialData.imageUrl,
    description: initialData.description,
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok) setForm({ ...form, imageUrl: data.url });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/products/${initialData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        router.push("/admin/products");
        router.refresh();
      } else {
        alert("আপডেট করতে সমস্যা হয়েছে!");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow-md rounded-lg mt-10 text-gray-800">
      <div className="flex justify-between items-center mb-6 border-b pb-3">
        <h1 className="text-2xl font-bold">প্রোডাক্ট এডিট করুন</h1>
        <Link href="/admin/products" className="text-sm text-blue-600 hover:underline">
          ← ফিরে যান
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-medium mb-1">প্রোডাক্টের নাম *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border p-2.5 rounded"
          />
        </div>

        <div>
          <label className="block font-medium mb-1">ক্যাটাগরি *</label>
          <input
            type="text"
            required
            value={form.categoryName}
            onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
            className="w-full border p-2.5 rounded"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block font-medium mb-1">আসল দাম (৳) *</label>
            <input
              type="number"
              required
              value={form.basePrice}
              onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
              className="w-full border p-2.5 rounded"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">ডিসকাউন্ট দাম (৳)</label>
            <input
              type="number"
              value={form.discountPrice}
              onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
              className="w-full border p-2.5 rounded"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">স্টক সংখ্যা</label>
            <input
              type="number"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="w-full border p-2.5 rounded"
            />
          </div>
        </div>

        <div>
          <label className="block font-medium mb-1">নতুন ছবি আপলোড করুন (ঐচ্ছিক)</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="w-full border p-2 rounded bg-gray-50"
          />
          {uploading && <p className="text-sm text-blue-600 mt-1">ছবি আপলোড হচ্ছে...</p>}
          {form.imageUrl && (
            <img src={form.imageUrl} alt="Preview" className="h-24 w-24 object-cover rounded border mt-2" />
          )}
        </div>

        <div>
          <label className="block font-medium mb-1">বিস্তারিত বিবরণ</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full border p-2.5 rounded"
          />
        </div>

        <button
          type="submit"
          disabled={loading || uploading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded transition"
        >
          {loading ? "আপডেট হচ্ছে..." : "পরিবর্তন সেভ করুন"}
        </button>
      </form>
    </div>
  );
}
