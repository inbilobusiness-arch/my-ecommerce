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
  suggested_price?: number | string;
  suggestedPrice?: number | string;
  selling_price?: number | string;
  stock?: boolean | number;
  description?: string;
  image?: string;
  thumbnail?: string;
  images?: (string | { src?: string; url?: string })[];
}

interface PaginationInfo {
  currentPage: number;
  lastPage: number;
  total: number;
  hasNext: boolean;
}

export default function DropshippingHubPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [newSupplier, setNewSupplier] = useState({ name: "", apiUrl: "", token: "" });
  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [products, setProducts] = useState<ExternalProduct[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    lastPage: 0,
    total: 0,
    hasNext: false,
  });
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [detailProduct, setDetailProduct] = useState<ExternalProduct | null>(null);
  const [loading, setLoading] = useState(false);
  const [bulkImporting, setBulkImporting] = useState(false);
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
      setSelectedIndices([]);
    }
  };

  const loadProductsPage = async (page = 1) => {
    const supplier = suppliers.find((s) => s.id === selectedSupplierId);
    if (!supplier) return;
    setLoading(true);
    setMessage("");
    setSelectedIndices([]);

    try {
      const url = `/api/dropshipping/import?apiUrl=${encodeURIComponent(
        supplier.apiUrl
      )}&token=${encodeURIComponent(supplier.token || "")}&page=${page}`;
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        setProducts(data.products || []);
        if (data.pagination) {
          setPagination(data.pagination);
        }
        if ((data.products || []).length === 0) {
          setMessage("এই পেজে কোনো প্রোডাক্ট পাওয়া যায়নি।");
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

  const toggleSelect = (index: number) => {
    setSelectedIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIndices.length === products.length) {
      setSelectedIndices([]);
    } else {
      setSelectedIndices(products.map((_, idx) => idx));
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
        setMessage(`✅ "${item.name || item.title}" খুচরা রেটে আপনার সাইটে ইম্পোর্ট হয়েছে!`);
      } else {
        setMessage("❌ ইম্পোর্ট করতে সমস্যা হয়েছে।");
      }
    } catch {
      setMessage("❌ সার্ভার এরর হয়েছে।");
    }
  };

  const handleBulkImport = async () => {
    if (selectedIndices.length === 0) return;
    setBulkImporting(true);
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < selectedIndices.length; i++) {
      const item = products[selectedIndices[i]];
      setMessage(
        `বাল্ক ইম্পোর্ট চলছে... (${i + 1}/${selectedIndices.length}): ${item.name || item.title || "Product"}`
      );
      try {
        const res = await fetch("/api/dropshipping/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
        if (res.ok) successCount++;
        else failCount++;
      } catch {
        failCount++;
      }
    }

    setBulkImporting(false);
    setSelectedIndices([]);
    setMessage(
      `✅ বাল্ক ইম্পোর্ট সম্পন্ন! সফল: ${successCount} টি${failCount > 0 ? `, ব্যর্থ: ${failCount} টি` : ""}।`
    );
  };

  const getProductImage = (p: ExternalProduct) => {
    if (p.thumbnail) return p.thumbnail;
    if (p.image) return p.image;
    if (Array.isArray(p.images) && p.images.length > 0) {
      const first = p.images[0];
      return typeof first === "string" ? first : first?.src || first?.url || "";
    }
    return "https://placehold.co/300x300?text=No+Image";
  };

  const getWholesalePrice = (p: ExternalProduct) => Number(p.price || 0);
  const getRetailPrice = (p: ExternalProduct) =>
    Number(p.suggested_price || p.suggestedPrice || p.selling_price || p.price || 0);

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
              onClick={() => loadProductsPage(1)}
              disabled={!selectedSupplierId || loading}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              {loading ? "লোড হচ্ছে..." : "প্রোডাক্ট লিস্ট দেখুন"}
            </button>
          </div>
        )}
      </div>

      {/* বাল্ক ইম্পোর্ট কন্ট্রোল বার */}
      {products.length > 0 && (
        <div className="bg-white p-4 rounded-xl shadow-sm border flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={selectedIndices.length === products.length && products.length > 0}
                onChange={toggleSelectAll}
                className="w-4 h-4 accent-blue-600"
              />
              {selectedIndices.length === products.length
                ? "সবগুলো সিলেকশন বাতিল করুন"
                : `সবগুলো সিলেক্ট করুন (${products.length} টি)`}
            </label>
            <span className="text-xs text-gray-500">
              পেজ {pagination.currentPage}
              {pagination.lastPage > 0 ? ` / ${pagination.lastPage}` : ""}
              {pagination.total > 0 ? ` (মোট ${pagination.total} টি)` : ""}
            </span>
          </div>

          <button
            onClick={handleBulkImport}
            disabled={selectedIndices.length === 0 || bulkImporting}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
          >
            {bulkImporting
              ? "ইম্পোর্ট হচ্ছে..."
              : `সিলেক্ট করা (${selectedIndices.length}) টি একসাথে ইম্পোর্ট করুন`}
          </button>
        </div>
      )}

      {/* সাপ্লায়ার প্রোডাক্ট গ্রিড */}
      {products.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((item, idx) => {
            const isSelected = selectedIndices.includes(idx);
            const wholesale = getWholesalePrice(item);
            const retail = getRetailPrice(item);
            return (
              <div
                key={item.id || idx}
                className={`bg-white border rounded-xl overflow-hidden flex flex-col relative transition ${
                  isSelected ? "ring-2 ring-indigo-500 border-indigo-500" : ""
                }`}
              >
                <label className="absolute top-2 left-2 z-10 bg-white/90 rounded p-1 shadow cursor-pointer flex items-center">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(idx)}
                    className="w-4 h-4 accent-indigo-600"
                  />
                </label>

                <div
                  onClick={() => setDetailProduct(item)}
                  className="aspect-square bg-gray-50 p-2 cursor-pointer"
                  title="বিস্তারিত দেখতে ক্লিক করুন"
                >
                  <img
                    src={getProductImage(item)}
                    alt={item.name || item.title || "Product"}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="p-3 flex flex-col flex-1 justify-between gap-2">
                  <div onClick={() => setDetailProduct(item)} className="cursor-pointer">
                    <h3 className="text-sm font-semibold line-clamp-2 hover:text-blue-600">
                      {item.name || item.title}
                    </h3>
                    <div className="mt-1.5 space-y-0.5 text-xs">
                      <p className="text-gray-500">পাইকারি: <span className="font-semibold text-gray-700">৳{wholesale}</span></p>
                      <p className="text-blue-600 font-bold text-sm">খুচরা: ৳{retail}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleImportProduct(item)}
                    disabled={bulkImporting}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-2 rounded-lg disabled:opacity-50"
                  >
                    + খুচরা রেটে ইম্পোর্ট করুন
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination বাটনসমূহ (সব প্রোডাক্ট দেখার জন্য) */}
      {products.length > 0 && (
        <div className="flex items-center justify-center gap-4 pt-4">
          <button
            onClick={() => loadProductsPage(pagination.currentPage - 1)}
            disabled={pagination.currentPage <= 1 || loading}
            className="px-4 py-2 rounded-lg border bg-white hover:bg-gray-50 text-sm font-medium disabled:opacity-40"
          >
            ← আগের পেজ
          </button>
          <span className="text-sm font-semibold text-gray-700">
            পেজ {pagination.currentPage}
            {pagination.lastPage > 0 ? ` / ${pagination.lastPage}` : ""}
          </span>
          <button
            onClick={() => loadProductsPage(pagination.currentPage + 1)}
            disabled={!pagination.hasNext || loading}
            className="px-4 py-2 rounded-lg border bg-white hover:bg-gray-50 text-sm font-medium disabled:opacity-40"
          >
            পরের পেজ →
          </button>
        </div>
      )}

      {/* প্রোডাক্ট ডিটেইলস পপ-আপ (Modal) */}
      {detailProduct && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={() => setDetailProduct(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-video bg-gray-50 p-4 flex items-center justify-center relative">
              <img
                src={getProductImage(detailProduct)}
                alt={detailProduct.name || detailProduct.title || "Product"}
                className="max-h-full max-w-full object-contain"
              />
              <button
                onClick={() => setDetailProduct(null)}
                className="absolute top-3 right-3 bg-white/90 hover:bg-white rounded-full w-8 h-8 flex items-center justify-center shadow text-gray-700 font-bold"
              >
                ✕
              </button>
            </div>
            <div className="p-5 space-y-4">
              <h2 className="text-lg font-bold text-gray-900">
                {detailProduct.name || detailProduct.title}
              </h2>

              <div className="grid grid-cols-3 gap-3 bg-gray-50 p-3 rounded-xl text-center border">
                <div>
                  <p className="text-xs text-gray-500">পাইকারি রেট</p>
                  <p className="font-bold text-gray-800">৳{getWholesalePrice(detailProduct)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">খুচরা রেট</p>
                  <p className="font-bold text-blue-600">৳{getRetailPrice(detailProduct)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">সম্ভাব্য লাভ</p>
                  <p className="font-bold text-emerald-600">
                    ৳{Math.max(0, getRetailPrice(detailProduct) - getWholesalePrice(detailProduct))}
                  </p>
                </div>
              </div>

              <div className="text-sm text-gray-600">
                স্টক অবস্থা:{" "}
                <span className={detailProduct.stock === false ? "text-red-600 font-semibold" : "text-emerald-600 font-semibold"}>
                  {detailProduct.stock === false ? "স্টক আউট" : "স্টকে আছে"}
                </span>
              </div>

              <button
                onClick={() => {
                  handleImportProduct(detailProduct);
                  setDetailProduct(null);
                }}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl"
              >
                + খুচরা রেটে (৳{getRetailPrice(detailProduct)}) সাইটে ইম্পোর্ট করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
