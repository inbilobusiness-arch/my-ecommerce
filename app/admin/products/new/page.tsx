"use client";

import { useState } from "react";

export default function AddProductPage() {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    name: "",
    categoryName: "",
    basePrice: "",
    discountPrice: "",
    stock: "10",
    imageUrl: "",
    description: "",
  });

  // ল্যাপটপ থেকে ছবি আপলোড করার ফাংশন
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setForm({ ...form, imageUrl: data.url });
      } else {
        setMessage(`❌ ছবি আপলোড ত্রুটি: ${data.error}`);
      }
    } catch {
      setMessage("❌ ছবি আপলোড ব্যর্থ হয়েছে।");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("✅ প্রোডাক্ট ও ছবি সফলভাবে ডাটাবেসে যোগ হয়েছে!");
        setForm({ name: "", categoryName: "", basePrice: "", discountPrice: "", stock: "10", imageUrl: "", description: "" });
      } else {
        setMessage(`❌ ত্রুটি: ${data.error}`);
      }
    } catch {
      setMessage("❌ সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow-md rounded-lg mt-10 text-gray-800">
      <h1 className="text-2xl font-bold mb-6 border-b pb-3">নতুন প্রোডাক্ট যোগ করুন (Admin)</h1>
      
      {message && (
        <div className="p-3 mb-4 rounded bg-blue-50 border border-blue-200 font-medium">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-medium mb-1">প্রোডাক্টের নাম *</label>
          <input
            type="text"
            required
            placeholder="যেমন: Premium Winter Jacket"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border p-2.5 rounded focus:outline-blue-500"
          />
        </div>

        <div>
          <label className="block font-medium mb-1">ক্যাটাগরি *</label>
          <input
            type="text"
            required
            placeholder="যেমন: Men Fashion"
            value={form.categoryName}
            onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
            className="w-full border p-2.5 rounded focus:outline-blue-500"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block font-medium mb-1">আসল দাম (৳) *</label>
            <input
              type="number"
              required
              placeholder="1400"
              value={form.basePrice}
              onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
              className="w-full border p-2.5 rounded"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">ডিসকাউন্ট দাম (৳)</label>
            <input
              type="number"
              placeholder="1200"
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
          <label className="block font-medium mb-1">ল্যাপটপ থেকে ছবি সিলেক্ট করুন *</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="w-full border p-2 rounded bg-gray-50"
          />
          {uploading && <p className="text-sm text-blue-600 mt-1">ছবি আপলোড হচ্ছে...</p>}
          {form.imageUrl && (
            <div className="mt-2">
              <img src={form.imageUrl} alt="Preview" className="h-24 w-24 object-cover rounded border" />
            </div>
          )}
        </div>

        <div>
          <label className="block font-medium mb-1">বিস্তারিত বিবরণ</label>
          <textarea
            rows={3}
            placeholder="পণ্যের গুণাগুণ, সাইজ বা কাপড়ের বিবরণ লিখুন..."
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
          {loading ? "সেভ হচ্ছে..." : "প্রোডাক্ট পাবলিশ করুন"}
        </button>
      </form>
    </div>
  );
}
