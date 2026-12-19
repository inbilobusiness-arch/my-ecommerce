"use client";

import { useEffect, useState } from "react";

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<"shop" | "delivery" | "courier" | "marketing">("shop");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    shopName: "",
    shopPhone: "",
    whatsappNumber: "",
    shopEmail: "",
    shopAddress: "",
    invoiceNote: "",
    deliveryInsideDhaka: 60,
    deliveryOutsideDhaka: 120,
    freeDeliveryMin: 0,
    steadfastApiKey: "",
    steadfastSecretKey: "",
    enableCourierCheck: true,
    fbPixelId: "",
    gtmId: "",
    bkashNumber: "",
    nagadNumber: "",
    announcementText: "",
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) setForm((prev) => ({ ...prev, ...data }));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) setMessage("সব সেটিংস সফলভাবে সেভ হয়েছে!");
      else setMessage("সেভ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } catch {
      setMessage("সার্ভার এরর হয়েছে।");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-6 text-center text-gray-600">সেটিংস লোড হচ্ছে...</div>;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      <h1 className="text-2xl font-bold mb-4 text-gray-800">অল-ইন-ওয়ান সাইট সেটিংস</h1>
      <div className="flex flex-wrap gap-2 mb-6 border-b pb-2">
        {[
          { id: "shop", label: "শপ ও ইনভয়েস" },
          { id: "delivery", label: "ডেলিভারি চার্জ" },
          { id: "courier", label: "কুরিয়ার API" },
          { id: "marketing", label: "পিক্সেল ও পেমেন্ট" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${
              activeTab === tab.id ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {message && (
        <div className={`mb-4 p-3 rounded-md text-sm ${message.includes("সফলভাবে") ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
          {message}
        </div>
      )}
      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-lg shadow space-y-4">
        {activeTab === "shop" && (
          <div className="space-y-4">
            <div><label className="block text-sm font-medium text-gray-700">শপের নাম</label><input name="shopName" value={form.shopName} onChange={handleChange} className="mt-1 w-full border rounded-md p-2" /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-gray-700">মোবাইল নম্বর</label><input name="shopPhone" value={form.shopPhone} onChange={handleChange} className="mt-1 w-full border rounded-md p-2" /></div>
              <div><label className="block text-sm font-medium text-gray-700">হোয়াটসঅ্যাপ নম্বর</label><input name="whatsappNumber" value={form.whatsappNumber} onChange={handleChange} placeholder="8801XXXXXXXXX" className="mt-1 w-full border rounded-md p-2" /></div>
            </div>
            <div><label className="block text-sm font-medium text-gray-700">ইমেইল</label><input name="shopEmail" value={form.shopEmail} onChange={handleChange} className="mt-1 w-full border rounded-md p-2" /></div>
            <div><label className="block text-sm font-medium text-gray-700">শপের ঠিকানা</label><textarea name="shopAddress" value={form.shopAddress} onChange={handleChange} rows={2} className="mt-1 w-full border rounded-md p-2" /></div>
            <div><label className="block text-sm font-medium text-gray-700">ইনভয়েস ফুটার নোট</label><input name="invoiceNote" value={form.invoiceNote} onChange={handleChange} className="mt-1 w-full border rounded-md p-2" /></div>
            <div><label className="block text-sm font-medium text-gray-700">টপ অ্যানাউন্সমেন্ট বার (নোটিশ)</label><input name="announcementText" value={form.announcementText} onChange={handleChange} placeholder="যেমন: সারা দেশে ক্যাশ অন ডেলিভারি!" className="mt-1 w-full border rounded-md p-2" /></div>
          </div>
        )}
        {activeTab === "delivery" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-gray-700">ঢাকার ভেতরে (টাকা)</label><input type="number" name="deliveryInsideDhaka" value={form.deliveryInsideDhaka} onChange={handleChange} className="mt-1 w-full border rounded-md p-2" /></div>
              <div><label className="block text-sm font-medium text-gray-700">ঢাকার বাইরে (টাকা)</label><input type="number" name="deliveryOutsideDhaka" value={form.deliveryOutsideDhaka} onChange={handleChange} className="mt-1 w-full border rounded-md p-2" /></div>
            </div>
            <div><label className="block text-sm font-medium text-gray-700">ফ্রি ডেলিভারি মিনিমাম অর্ডার (0 মানে বন্ধ)</label><input type="number" name="freeDeliveryMin" value={form.freeDeliveryMin} onChange={handleChange} className="mt-1 w-full border rounded-md p-2" /></div>
          </div>
        )}
        {activeTab === "courier" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <input type="checkbox" id="enableCourierCheck" name="enableCourierCheck" checked={form.enableCourierCheck} onChange={handleChange} className="h-4 w-4" />
              <label htmlFor="enableCourierCheck" className="text-sm font-medium text-gray-700">অর্ডার পেজে কুরিয়ার ফ্রড চেক চালু রাখুন</label>
            </div>
            <div><label className="block text-sm font-medium text-gray-700">Steadfast API Key</label><input name="steadfastApiKey" value={form.steadfastApiKey} onChange={handleChange} className="mt-1 w-full border rounded-md p-2" /></div>
            <div><label className="block text-sm font-medium text-gray-700">Steadfast Secret Key</label><input type="password" name="steadfastSecretKey" value={form.steadfastSecretKey} onChange={handleChange} className="mt-1 w-full border rounded-md p-2" /></div>
          </div>
        )}
        {activeTab === "marketing" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-gray-700">Facebook Pixel ID</label><input name="fbPixelId" value={form.fbPixelId} onChange={handleChange} className="mt-1 w-full border rounded-md p-2" /></div>
              <div><label className="block text-sm font-medium text-gray-700">Google Tag Manager ID</label><input name="gtmId" value={form.gtmId} onChange={handleChange} placeholder="GTM-XXXXXXX" className="mt-1 w-full border rounded-md p-2" /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-gray-700">bKash নম্বর</label><input name="bkashNumber" value={form.bkashNumber} onChange={handleChange} className="mt-1 w-full border rounded-md p-2" /></div>
              <div><label className="block text-sm font-medium text-gray-700">Nagad নম্বর</label><input name="nagadNumber" value={form.nagadNumber} onChange={handleChange} className="mt-1 w-full border rounded-md p-2" /></div>
            </div>
          </div>
        )}
        <div className="pt-4 border-t">
          <button type="submit" disabled={saving} className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:opacity-50">
            {saving ? "সেভ হচ্ছে..." : "সব সেটিংস সেভ করুন"}
          </button>
        </div>
      </form>
    </div>
  );
}
