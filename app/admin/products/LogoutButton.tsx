"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <button
      onClick={handleLogout}
      className="bg-red-50 hover:bg-red-100 text-red-600 font-medium px-3 py-2 rounded-lg text-sm transition"
    >
      লগআউট
    </button>
  );
}
