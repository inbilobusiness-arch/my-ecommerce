"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useCart } from "../../components/CartProvider";

export default function CartAndCheckoutPage() {
  const { cart, updateQuantity, removeFromCart, clearCart, subtotal } = useCart();
  const [city, setCity] = useState("Inside Dhaka");
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);

  const [shippingRates, setShippingRates] = useState({
    deliveryInsideDhaka: 60,
    deliveryOutsideDhaka: 120,
    freeDeliveryMin: 0,
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) {
          setShippingRates({
            deliveryInsideDhaka: Number(data.deliveryInsideDhaka) || 60,
            deliveryOutsideDhaka: Number(data.deliveryOutsideDhaka) || 120,
            freeDeliveryMin: Number(data.freeDeliveryMin) || 0,
          });
        }
      })
      .catch(() => {});
  }, []);

  const isFreeDelivery =
    shippingRates.freeDeliveryMin > 0 && subtotal >= shippingRates.freeDeliveryMin;

  const shippingCost = isFreeDelivery
    ? 0
    : city === "Inside Dhaka"
    ? shippingRates.deliveryInsideDhaka
    : shippingRates.deliveryOutsideDhaka;

  const totalAmount = subtotal + shippingCost;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          city,
          shippingCost,
          subtotal,
          items: cart,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        clearCart();
        setOrderSuccess(data.order.orderNumber);
      } else {
        alert(`❌ ত্রুটি: ${data.error}`);
      }
    } catch {
      alert("❌ সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 bg-white rounded-2xl shadow-sm border text-center">
        <div className="text-5xl mb-4">🎉</div>
        <h1 className="text-2xl font-bold text-emerald-600 mb-2">আপনার অর্ডারটি সফলভাবে গৃহীত হয়েছে!</h1>
        <p className="text-gray-600 mb-4">
          অর্ডার নম্বর: <span className="font-bold text-gray-900">{orderSuccess}</span>
        </p>
        <p className="text-sm text-gray-500 mb-6">
          আমাদের প্রতিনিধি শীঘ্রই আপনার মোবাইল নম্বরে কল করে অর্ডারটি কনফার্ম করবেন।
        </p>
        <Link
          href="/"
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg"
        >
          আরও কেনাকাটা করুন
        </Link>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 bg-white rounded-2xl shadow-sm border text-center">
        <h1 className="text-2xl font-bold mb-3">আপনার কার্ট বর্তমানে খালি!</h1>
        <p className="text-gray-500 mb-6">অর্ডার করতে প্রথমে পছন্দের পণ্য কার্টে যোগ করুন।</p>
        <Link
          href="/"
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg"
        >
          প্রোডাক্ট দেখুন
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* বাম পাশ: কার্টের পণ্য তালিকা */}
      <div className="lg:col-span-2 space-y-4">
        <h1 className="text-2xl font-bold mb-4">শপিং কার্ট ({cart.length}টি আইটেম)</h1>
        {cart.map((item) => (
          <div
            key={item.id}
            className="bg-white p-4 rounded-xl shadow-sm border flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded border" />
              <div>
                <h3 className="font-semibold text-gray-900">{item.name}</h3>
                <p className="text-blue-600 font-bold">৳{item.price}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded font-bold"
              >
                -
              </button>
              <span className="font-semibold w-6 text-center">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded font-bold"
              >
                +
              </button>
              <button
                onClick={() => removeFromCart(item.id)}
                className="text-red-500 hover:text-red-700 text-sm ml-2"
              >
                মুছুন
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ডান পাশ: ক্যাশ অন ডেলিভারি চেকআউট ফর্ম */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border h-fit">
        <h2 className="text-xl font-bold mb-4 border-b pb-3">অর্ডার কনফার্ম করুন (COD)</h2>

        <form onSubmit={handlePlaceOrder} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">আপনার নাম *</label>
            <input
              type="text"
              required
              placeholder="পূর্ণ নাম লিখুন"
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              className="w-full border p-2.5 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">মোবাইল নম্বর *</label>
            <input
              type="tel"
              required
              placeholder="01XXXXXXXXX"
              value={form.customerPhone}
              onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
              className="w-full border p-2.5 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">ডেলিভারি এলাকা *</label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full border p-2.5 rounded-lg bg-white"
            >
              <option value="Inside Dhaka">
                ঢাকার ভেতরে (৳{shippingRates.deliveryInsideDhaka})
              </option>
              <option value="Outside Dhaka">
                ঢাকার বাইরে (৳{shippingRates.deliveryOutsideDhaka})
              </option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">সম্পূর্ণ ঠিকানা *</label>
            <textarea
              rows={2}
              required
              placeholder="বাসা নং, রোড, এলাকা, থানা ও জেলা..."
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full border p-2.5 rounded-lg"
            />
          </div>

          <div className="border-t pt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">সাবটোটাল:</span>
              <span className="font-semibold">৳{subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">ডেলিভারি চার্জ:</span>
              <span className={`font-semibold ${isFreeDelivery ? "text-emerald-600" : ""}`}>
                {isFreeDelivery ? "ফ্রি! (৳0)" : `৳${shippingCost}`}
              </span>
            </div>
            {isFreeDelivery && (
              <p className="text-xs text-emerald-600 font-medium">
                🎉 অভিনন্দন! আপনি ফ্রি ডেলিভারি পেয়েছেন।
              </p>
            )}
            <div className="flex justify-between text-lg font-bold border-t pt-2 text-blue-600">
              <span>সর্বমোট (Cash on Delivery):</span>
              <span>৳{totalAmount}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg transition"
          >
            {loading ? "অর্ডার প্রসেস হচ্ছে..." : "✅ অর্ডার কনফার্ম করুন"}
          </button>
        </form>
      </div>
    </div>
  );
}
