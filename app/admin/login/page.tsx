"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (res.ok) {
        router.push("/admin/products");
        router.refresh();
      } else {
        setError(data.error || "লগইন ব্যর্থ হয়েছে");
      }
    } catch {
      setError("সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-20 p-8 bg-white rounded-2xl shadow-sm border">
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">🔐</div>
        <h1 className="text-2xl font-bold text-gray-900">অ্যাডমিন লগইন</h1>
        <p className="text-sm text-gray-500 mt-1">ড্যাশবোর্ডে প্রবেশ করতে পাসওয়ার্ড দিন</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4 border border-red-200">
          ❌ {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">অ্যাডমিন পাসওয়ার্ড</label>
          <input
            type="password"
            required
            placeholder="পাসওয়ার্ড লিখুন..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border p-3 rounded-lg focus:outline-blue-500"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition"
        >
          {loading ? "যাচাই হচ্ছে..." : "লগইন করুন"}
        </button>
      </form>
    </div>
  );
}
