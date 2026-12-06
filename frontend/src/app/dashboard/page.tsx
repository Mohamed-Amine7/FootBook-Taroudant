"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      router.replace("/login");
    } else if (isAdmin) {
      router.replace("/admin");
    } else {
      router.replace("/terrains");
    }
  }, [loading, isAuthenticated, isAdmin, router]);

  return (
    <div className="min-h-screen bg-nuit-pelouse flex items-center justify-center p-4">
      <p className="font-mono text-sm text-craie/60 uppercase tracking-widest animate-pulse">
        Redirection…
      </p>
    </div>
  );
}
