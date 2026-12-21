"use client";

import { useState } from "react";
import Link from "next/link";

interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  district: string;
  totalAmount: string | number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
}

const statusLabel: Record<string, { text: string; color: string }> = {
  PENDING: { text: "পেন্ডিং (অর্ডার গ্রহণ করা হয়েছে)", color: "bg-yellow-100 text-yellow-800" },
  PROCESSING: { text: "প্রসেসিং (প্যাকিং চলছে)", color: "bg-blue-100 text-blue-800" },
  SHIPPED: { text: "শিপড (কুরিয়ারে পাঠানো হয়েছে)", color: "bg-purple-100 text-purple-800" },
  DELIVERED: { text: "ডেলিভার্ড (সফলভাবে পৌঁছেছে)", color: "bg-emerald-100 text-emerald-800" },
  CANCELLED: { text: "বাতিল করা হয়েছে", color: "bg-red-100 text-red-800" },
};

export default function TrackOrderPage() {
  const [query, setQuery] = useState("");
  const [orders, setOrders] = useState<TrackedOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    setOrders([]);

    try {
      const res = await fetch(`/api/orders/track?q=${encodeURIComponent(query.trim())}`);
      const data = await res.json();
      if (res.ok) {
        setOrders(data.orders || []);
      } else {
        setError(data.error || "অর্ডার পাওয়া যায়নি।");
      }
    } catch {
      setError("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">অর্ডার ট্র্যাক করুন</h1>
        <p className="text-sm text-gray-600">
          আপনার অর্ডার নম্বর অথবা অর্ডারের সময় দেওয়া মোবাইল নম্বর লিখে খুঁজুন
        </p>
      </div>

      <form onSubmit={handleTrack} className="bg-white p-5 rounded-xl border shadow-sm flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="যেমন: 017XXXXXXXX বা ORD-..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          required
          className="flex-1 border p-3 rounded-lg focus:outline-blue-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg disabled:opacity-50 whitespace-nowrap"
        >
          {loading ? "খোঁজা হচ্ছে..." : "ট্র্যাক করুন"}
        </button>
      </form>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((order) => {
            const st = statusLabel[order.status] || {
              text: order.status,
              color: "bg-gray-100 text-gray-800",
            };
            return (
              <div key={order.orderNumber} className="bg-white p-5 rounded-xl border shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                  <div>
                    <p className="text-xs text-gray-500">অর্ডার নম্বর</p>
                    <p className="font-bold text-gray-900">{order.orderNumber}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${st.color}`}>
                    {st.text}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 text-xs">কাস্টমারের নাম</p>
                    <p className="font-medium">{order.customerName}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">জেলা</p>
                    <p className="font-medium">{order.district}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">মোট বিল</p>
                    <p className="font-bold text-blue-600">৳{Number(order.totalAmount)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">অর্ডারের তারিখ</p>
                    <p className="font-medium">
                      {new Date(order.createdAt).toLocaleDateString("bn-BD")}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="text-center pt-4">
        <Link href="/" className="text-sm text-blue-600 hover:underline">
          ← হোমপেজে ফিরে যান
        </Link>
      </div>
    </div>
  );
}
