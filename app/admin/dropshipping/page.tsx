"use client";

import { useEffect, useState } from "react";

interface Supplier {
  id: string;
  name: string;
  apiUrl: string;
  token: string;
}

interface ExternalProduct {
  id?: string | number;
  name?: string;
  title?: string;
  price?: number | string;
  selling_price?: number | string;
  description?: string;
  image?: string;
  thumbnail?: string;
  images?: (string | { src?: string; url?: string })[];
}

export default function DropshippingHubPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [newSupplier, setNewSupplier] = useState({ name: "", apiUrl: "", token: "" });
  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [products, setProducts] = useState<ExternalProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/dropshipping/suppliers")
      .then((res) => res.json())
      .then((data) => {
        if (data.suppliers) setSuppliers(data.suppliers);
      })
      .catch(() => {});
  }, []);

  const saveSuppliers = async (updated: Supplier[]) => {
    setSuppliers(updated);
    await fetch("/api/dropshipping/suppliers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ suppliers: updated }),
    });
  };

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupplier.name || !newSupplier.apiUrl) return;
    const item: Supplier = { ...newSupplier, id: String(Date.now()) };
    await saveSuppliers([...suppliers, item]);
    setNewSupplier({ name: "", apiUrl: "", token: "" });
    setMessage(`✅ "${item.name}" সফলভাবে যুক্ত হয়েছে!`);
  };

  const handleDeleteSupplier = async (id: string) => {
    const updated = suppliers.filter((s) => s.id !== id);
    await saveSuppliers(updated);
    if (selectedSupplierId === id) {
      setSelectedSupplierId("");
      setProducts([]);
    }
  };

  const handleLoadProducts = async () => {
    const supplier = suppliers.find((s) => s.id === selectedSupplierId);
    if (!supplier) return;
    setLoading(true);
    setMessage("");
    setProducts([]);

    try {
      const url = `/api/dropshipping/import?apiUrl=${encodeURIComponent(
        supplier.apiUrl
      )}&token=${encodeURIComponent(supplier.token || "")}`;
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        setProducts(data.products || []);
        if ((data.products || []).length === 0) {
          setMessage("এই API থেকে কোনো প্রোডাক্ট পাওয়া যায়নি।");
        }
      } else {
        setMessage(`❌ ${data.error}`);
      }
    } catch {
      setMessage("❌ API থেকে ডাটা লোড করতে ব্যর্থ হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  const handleImportProduct = async (item: ExternalProduct) => {
    setMessage("ইম্পোর্ট হচ্ছে...");
    try {
      const res = await fetch("/api/dropshipping/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      if (res.ok) {
        setMessage(`✅ "${item.name || item.title}" আপনার সাইটে ইম্পোর্ট হয়েছে!`);
      } else {
        setMessage("❌ ইম্পোর্ট করতে সমস্যা হয়েছে।");
      }
    } catch {
      setMessage("❌ সার্ভার এরর হয়েছে।");
    }
  };

  const getProductImage = (p: ExternalProduct) => {
    if (p.image) return p.image;
    if (p.thumbnail) return p.thumbnail;
    if (Array.isArray(p.images) && p.images.length > 0) {
      const first = p.images[0];
      return typeof first === "string" ? first : first?.src || first?.url || "";
    }
    return "https://placehold.co/300x300?text=No+Image";
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">মাল্টি-সাপ্লায়ার ড্রপশিপিং হাব</h1>

      {message && (
        <div className="p-3 bg-blue-50 border border-blue-200 text-blue-800 rounded-md text-sm">
          {message}
        </div>
      )}

      {/* নতুন সাপ্লায়ার অ্যাড ফর্ম */}
      <form onSubmit={handleAddSupplier} className="bg-white p-5 rounded-xl shadow-sm border space-y-4">
        <h2 className="text-lg font-semibold">নতুন সাপ্লায়ার API যুক্ত করুন</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="কোম্পানির নাম (যেমন: DropBazar BD)"
            value={newSupplier.name}
            onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })}
            required
            className="border p-2.5 rounded-lg"
          />
          <input
            type="url"
            placeholder="Product API URL (https://...)"
            value={newSupplier.apiUrl}
            onChange={(e) => setNewSupplier({ ...newSupplier, apiUrl: e.target.value })}
            required
            className="border p-2.5 rounded-lg"
          />
          <input
            type="text"
            placeholder="API Token / Key (ঐচ্ছিক)"
            value={newSupplier.token}
            onChange={(e) => setNewSupplier({ ...newSupplier, token: e.target.value })}
            className="border p-2.5 rounded-lg"
          />
        </div>
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-medium"
        >
          + সাপ্লায়ার সেভ করুন
        </button>
      </form>

      {/* সেভ করা সাপ্লায়ার তালিকা ও প্রোডাক্ট লোড */}
      <div className="bg-white p-5 rounded-xl shadow-sm border space-y-4">
        <h2 className="text-lg font-semibold">সংযুক্ত সাপ্লায়ারসমূহ ({suppliers.length})</h2>
        {suppliers.length === 0 ? (
          <p className="text-sm text-gray-500">এখনো কোনো সাপ্লায়ার যুক্ত করা হয়নি।</p>
        ) : (
          <div className="space-y-2">
            {suppliers.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 p-3 bg-gray-50 rounded-lg border">
                <div>
                  <p className="font-semibold text-gray-800">{s.name}</p>
                  <p className="text-xs text-gray-500 break-all">{s.apiUrl}</p>
                </div>
                <button
                  onClick={() => handleDeleteSupplier(s.id)}
                  className="text-red-500 hover:text-red-700 text-xs font-medium"
                >
                  মুছুন
                </button>
              </div>
            ))}
          </div>
        )}

        {suppliers.length > 0 && (
          <div className="flex flex-wrap gap-3 pt-4 border-t">
            <select
              value={selectedSupplierId}
              onChange={(e) => setSelectedSupplierId(e.target.value)}
              className="border p-2.5 rounded-lg bg-white min-w-[200px]"
            >
              <option value="">সাপ্লায়ার নির্বাচন করুন...</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <button
              onClick={handleLoadProducts}
              disabled={!selectedSupplierId || loading}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              {loading ? "লোড হচ্ছে..." : "প্রোডাক্ট লিস্ট দেখুন"}
            </button>
          </div>
        )}
      </div>

      {/* সাপ্লায়ার প্রোডাক্ট গ্রিড */}
      {products.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((item, idx) => (
            <div key={item.id || idx} className="bg-white border rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-square bg-gray-50 p-2">
                <img
                  src={getProductImage(item)}
                  alt={item.name || item.title || "Product"}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="p-3 flex flex-col flex-1 justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold line-clamp-2">{item.name || item.title}</h3>
                  <p className="text-blue-600 font-bold text-sm mt-1">
                    ৳{item.price || item.selling_price || 0}
                  </p>
                </div>
                <button
                  onClick={() => handleImportProduct(item)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-2 rounded-lg"
                >
                  + সাইটে ইম্পোর্ট করুন
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
