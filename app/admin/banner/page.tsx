"use client";

import { useState, useEffect } from "react";

export default function AdminBannerPage() {
  const [bannerUrl, setBannerUrl] = useState("/banner.jpg");
  const [urlInput, setUrlInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/settings/banner")
      .then((res) => res.json())
      .then((data) => {
        if (data.bannerUrl) setBannerUrl(data.bannerUrl);
      });
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1.5 * 1024 * 1024) {
      setMessage("ছবিটির সাইজ ১.৫ MB-এর কম হতে হবে।");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setBannerUrl(reader.result);
        setMessage("ছবি লোড হয়েছে—এখন নিচে 'সেভ করুন' বাটনে ক্লিক করুন।");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    const finalUrl = urlInput.trim() || bannerUrl;

    try {
      const res = await fetch("/api/settings/banner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bannerUrl: finalUrl }),
      });

      if (res.ok) {
        setBannerUrl(finalUrl);
        setUrlInput("");
        setMessage("✅ ব্যানার ছবিটি সফলভাবে আপডেট হয়েছে!");
      } else {
        setMessage("❌ সেভ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      }
    } catch {
      setMessage("❌ নেটওয়ার্ক এরর হয়েছে।");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">হোমপেজ ব্যানার সেটিংস</h1>

      <div className="bg-white border rounded-xl p-6 shadow-sm space-y-6">
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">বর্তমান ব্যানার প্রিভিউ:</p>
          <div className="rounded-xl overflow-hidden border aspect-[16/7] bg-gray-100">
            <img
              src={urlInput.trim() || bannerUrl}
              alt="Current Banner"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            কম্পিউটার বা ফোন থেকে নতুন ছবি আপলোড করুন (সর্বোচ্চ ১.৫ MB)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            অথবা সরাসরি ছবির লিংক (URL) দিন (ঐচ্ছিক)
          </label>
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/banner.jpg"
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
        </div>

        {message && (
          <p className="text-sm font-medium text-blue-700 bg-blue-50 p-3 rounded-lg">
            {message}
          </p>
        )}

        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg disabled:opacity-50"
        >
          {saving ? "সেভ হচ্ছে..." : "ব্যানার সেভ করুন"}
        </button>
      </div>
    </div>
  );
}
