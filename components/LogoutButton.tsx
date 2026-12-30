"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className={
        compact
          ? "inline-flex items-center gap-1.5 rounded-full border border-[#cfc6e4] bg-white px-3 py-1.5 text-xs font-semibold text-[#3f3b4d] transition-colors hover:border-[#6d28d9] hover:bg-[#f5f3ff] hover:text-[#6d28d9] disabled:opacity-50"
          : "pf-btn-secondary text-xs py-1.5 px-3.5"
      }
      aria-label="Sign out"
    >
      <LogOut className="h-3.5 w-3.5" />
      <span>{loading ? "Signing out…" : "Sign out"}</span>
    </button>
  );
}
