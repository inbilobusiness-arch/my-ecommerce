"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function AdminSettingsPage() {
  const [shopName, setShopName] = useState("Inbilo.com");
  const [shopPhone, setShopPhone] = useState("");
  const [shopAddress, setShopAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.shopName) setShopName(data.shopName);
        if (data.shopPhone) setShopPhone(data.shopPhone);
        if (data.shopAddress) setShopAddress(data.shopAddress);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shopName, shopPhone, shopAddress }),
      });

      if (res.ok) {
        setMessage("ইনভয়েস সেটিংস সফলভাবে সেভ হয়েছে!");
      } else {
        setMessage("সেভ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      }
    } catch {
      setMessage("নেটওয়ার্ক সমস্যা হয়েছে।");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 mt-8 text-gray-800">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">ইনভয়েস ও শপ সেটিংস</h1>
          <p className="text-sm text-gray-500">এখানে দেওয়া তথ্য স্বয়ংক্রিয়ভাবে প্রিন্ট ইনভয়েসে দেখাবে</p>
        </div>
        <Link href="/admin/orders" className="text-blue-600 hover:underline font-medium text-sm">
          ← অর্ডার তালিকায় ফিরুন
        </Link>
      </div>

      {loading ? (
        <div className="bg-white p-8 rounded-xl border text-center text-gray-500">লোড হচ্ছে...</div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1">শপের নাম</label>
            <input
              type="text"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="Inbilo.com"
              required
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">মোবাইল নম্বর</label>
            <input
              type="text"
              value={shopPhone}
              onChange={(e) => setShopPhone(e.target.value)}
              placeholder="যেমন: 017XXXXXXXX"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">শপের ঠিকানা</label>
            <textarea
              value={shopAddress}
              onChange={(e) => setShopAddress(e.target.value)}
              placeholder="যেমন: ভোলাহাট, চাঁপাইনবাবগঞ্জ"
              rows={3}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-blue-600 text-white font-semibold py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {saving ? "সেভ হচ্ছে..." : "সেটিংস সেভ করুন"}
          </button>

          {message && (
            <p className={`text-sm font-medium text-center ${message.includes("সফল") ? "text-green-600" : "text-red-600"}`}>
              {message}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
