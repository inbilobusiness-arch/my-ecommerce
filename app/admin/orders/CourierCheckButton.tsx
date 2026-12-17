"use client";

import { useState } from "react";

interface CourierSummary {
  total_parcel?: number;
  success_parcel?: number;
  cancelled_parcel?: number;
  success_ratio?: number;
}

export default function CourierCheckButton({ phone }: { phone: string }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CourierSummary | null>(null);
  const [error, setError] = useState("");

  const handleCheck = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/admin/courier-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error || "চেক করা যায়নি।");
      } else {
        // BD Courier API রেসপন্স স্ট্রাকচার অনুযায়ী summary বের করা
        const summary = data?.courierData?.summary || data?.summary || data;
        setResult({
          total_parcel: Number(summary?.total_parcel ?? 0),
          success_parcel: Number(summary?.success_parcel ?? 0),
          cancelled_parcel: Number(summary?.cancelled_parcel ?? 0),
          success_ratio: Number(summary?.success_ratio ?? 0),
        });
      }
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="inline-block ml-2 align-middle">
      <button
        type="button"
        onClick={handleCheck}
        disabled={loading}
        className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 disabled:opacity-50 transition"
      >
        {loading ? "চেক হচ্ছে..." : "কুরিয়ার চেক"}
      </button>

      {error && (
        <span className="block sm:inline sm:ml-2 mt-1 sm:mt-0 text-xs text-red-600 font-medium">
          {error}
        </span>
      )}

      {result && (
        <span
          className={`inline-flex items-center gap-2 ml-2 mt-1 sm:mt-0 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
            (result.success_ratio ?? 0) >= 80
              ? "bg-green-100 text-green-800"
              : (result.success_ratio ?? 0) >= 50
              ? "bg-yellow-100 text-yellow-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          মোট: {result.total_parcel} | সফল: {result.success_parcel} | বাতিল: {result.cancelled_parcel} ({result.success_ratio}%)
        </span>
      )}
    </div>
  );
}
