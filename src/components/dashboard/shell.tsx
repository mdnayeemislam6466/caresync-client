"use client";
import Link from "next/link";
import { Suspense, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import type { Role } from "@/lib/types";
import { Skeleton } from "@/components/ui/misc";
import { cn } from "@/lib/utils";

export interface TabDef { id: string; label: string }

function Inner({ role, title, tabs, children }: { role: Role; title: string; tabs: TabDef[]; children: (tab: string) => React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const tab = tabs.find((t) => t.id === sp.get("tab"))?.id ?? tabs[0].id;

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (user.role !== role) router.replace(`/dashboard/${user.role === "user" ? "patient" : user.role}`);
  }, [user, loading, role, router, pathname]);

  if (loading || !user || user.role !== role) return <div className="mx-auto max-w-6xl space-y-4 px-4 py-10"><Skeleton className="h-10 w-64" /><Skeleton className="h-96" /></div>;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
      <p className="text-sm text-muted-foreground">Signed in as {user.name}</p>
      <div role="tablist" aria-label={`${title} sections`} className="mt-5 flex gap-1 overflow-x-auto border-b border-border">
        {tabs.map((t) => (
          <Link key={t.id} role="tab" aria-selected={t.id === tab} href={`${pathname}?tab=${t.id}`} scroll={false}
            className={cn("shrink-0 border-b-2 px-4 py-2.5 text-sm font-semibold", t.id === tab ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground")}>{t.label}</Link>
        ))}
      </div>
      <div className="mt-6">{children(tab)}</div>
    </div>
  );
}

export function DashboardShell(props: { role: Role; title: string; tabs: TabDef[]; children: (tab: string) => React.ReactNode }) {
  return <Suspense><Inner {...props} /></Suspense>;
}
