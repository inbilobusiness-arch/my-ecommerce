"use client";

import { useState } from "react";

export default function CourierCheckButton({ phone }: { phone: string }) {
  const [copied, setCopied] = useState(false);

  const handleCheck = async () => {
    const cleaned = phone.replace(/\D/g, "");
    const bdPhone = cleaned.startsWith("880")
      ? cleaned.slice(2)
      : cleaned.startsWith("0")
      ? cleaned
      : "0" + cleaned;

    try {
      await navigator.clipboard.writeText(bdPhone);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // ক্লিপবোর্ড ব্লক থাকলেও নতুন ট্যাব ওপেন হবে
    }

    window.open("https://bdcourier.com/fraud-check", "_blank", "noopener,noreferrer");
  };

  return (
    <div className="inline-block ml-2 align-middle">
      <button
        type="button"
        onClick={handleCheck}
        className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition"
      >
        {copied ? "নম্বর কপি হয়েছে! পেস্ট করুন" : "কুরিয়ার চেক"}
      </button>
    </div>
  );
}
