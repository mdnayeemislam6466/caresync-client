"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { Skeleton } from "@/components/ui/misc";

export default function DashboardRedirect() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    router.replace(user ? `/dashboard/${user.role === "user" ? "patient" : user.role}` : "/login?next=/dashboard");
  }, [user, loading, router]);
  return <div className="mx-auto max-w-3xl px-4 py-16"><Skeleton className="h-40" /></div>;
}
