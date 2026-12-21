"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, errMsg } from "@/lib/api";
import type { Doctor } from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { buttonClass } from "@/components/ui/button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";

export default function Saved() {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<Doctor[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    if (user.role !== "user") return setItems([]);
    api<{ items: Doctor[] }>("/saved").then((r) => setItems(r.items.map((d) => ({ ...d, nextSlots: [] })))).catch((e) => setError(errMsg(e)));
  }, [user]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold">Saved specialists</h1>
      <div className="mt-8">
        {error ? <ErrorState message={error} /> : authLoading || items === null ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-64" />)}</div>
          : user?.role !== "user" ? <EmptyState title="Saved specialists are for patient accounts" />
          : items.length === 0 ? <EmptyState title="No saved specialists yet" text="Tap the heart on any doctor to save them here." action={<Link href="/doctors" className={buttonClass()}>Browse specialists</Link>} />
          : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((d) => <DoctorCard key={d.id} doctor={d} saved />)}</div>}
      </div>
    </div>
  );
}
