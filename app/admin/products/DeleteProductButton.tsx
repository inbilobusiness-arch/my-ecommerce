"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteProductButton({ id }: { id: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("আপনি কি নিশ্চিতভাবে এই প্রোডাক্টটি ডিলিট করতে চান?")) return;

    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.refresh();
      } else {
        alert("ডিলিট করতে সমস্যা হয়েছে!");
      }
    } catch {
      alert("সার্ভার এরর!");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={deleting}
      className="bg-red-50 hover:bg-red-100 text-red-600 font-medium px-3 py-1.5 rounded text-sm transition"
    >
      {deleting ? "মুছছে..." : "ডিলিট"}
    </button>
  );
}
