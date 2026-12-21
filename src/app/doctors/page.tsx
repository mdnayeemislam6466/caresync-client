"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from "lucide-react";
import { api, errMsg } from "@/lib/api";
import type { Doctor, Pagination } from "@/lib/types";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { Card, EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";
import { useAuth } from "@/providers/auth-provider";

interface Dept { slug: string; name: string }

function Finder() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const { user } = useAuth();
  const [depts, setDepts] = useState<Dept[]>([]);
  const [data, setData] = useState<{ items: Doctor[]; pagination: Pagination } | null>(null);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    search: sp.get("search") ?? "", department: sp.get("department") ?? "", location: sp.get("location") ?? "",
    minFee: sp.get("minFee") ?? "", maxFee: sp.get("maxFee") ?? "", sort: sp.get("sort") ?? "rating",
  });
  const page = Number(sp.get("page") ?? 1) || 1;
  const query = sp.toString();

  useEffect(() => { api<{ items: Dept[] }>("/departments").then((r) => setDepts(r.items)).catch(() => undefined); }, []);
  useEffect(() => {
    if (user?.role === "user") api<{ doctorIds: string[] }>("/saved").then((r) => setSaved(new Set(r.doctorIds))).catch(() => undefined);
  }, [user]);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    const ctl = new AbortController();
    api<{ items: Doctor[]; pagination: Pagination }>("/doctors", {
      query: Object.fromEntries(new URLSearchParams(query)), signal: ctl.signal,
    }).then(setData).catch((e) => { if (e.name !== "AbortError") setError(errMsg(e)); }).finally(() => setLoading(false));
    return () => ctl.abort();
  }, [query]);
  useEffect(() => load(), [load]);

  const push = (next: Record<string, string | number>, resetPage = true) => {
    const p = new URLSearchParams();
    Object.entries({ ...form, ...next }).forEach(([k, v]) => { if (v !== "" && !(k === "sort" && v === "rating")) p.set(k, String(v)); });
    if (!resetPage && next.page && Number(next.page) > 1) p.set("page", String(next.page));
    router.push(`${pathname}?${p.toString()}`, { scroll: false });
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold">Find a specialist</h1>
      <p className="mt-1 text-muted-foreground">Every doctor listed here has been verified by the CareSync team.</p>

      <Card className="mt-6 p-4">
        <form onSubmit={(e) => { e.preventDefault(); push({}); }} className="grid gap-3 md:grid-cols-6">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" aria-hidden />
            <Input aria-label="Search doctors" placeholder="Doctor, specialty or clinic" className="pl-9" value={form.search} onChange={set("search")} />
          </div>
          <Select aria-label="Department" value={form.department} onChange={set("department")}>
            <option value="">All departments</option>
            {depts.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
          </Select>
          <Input aria-label="Location" placeholder="City" value={form.location} onChange={set("location")} />
          <div className="flex gap-2 md:col-span-1">
            <Input aria-label="Minimum fee" type="number" min={0} placeholder="Min ৳" value={form.minFee} onChange={set("minFee")} />
            <Input aria-label="Maximum fee" type="number" min={0} placeholder="Max ৳" value={form.maxFee} onChange={set("maxFee")} />
          </div>
          <div className="flex gap-2">
            <Select aria-label="Sort by" value={form.sort} onChange={(e) => { set("sort")(e); push({ sort: e.target.value }); }}>
              <option value="rating">Top rated</option>
              <option value="fee_asc">Fee: low to high</option>
              <option value="fee_desc">Fee: high to low</option>
              <option value="experience">Most experienced</option>
            </Select>
            <Button type="submit" size="icon" aria-label="Apply filters"><SlidersHorizontal className="h-4 w-4" /></Button>
          </div>
        </form>
      </Card>

      <div className="mt-8" aria-live="polite">
        {error ? <ErrorState message={error} onRetry={load} /> : loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-72" />)}</div>
        ) : data && data.items.length > 0 ? (
          <>
            <p className="mb-4 text-sm text-muted-foreground">{data.pagination.total} specialist{data.pagination.total === 1 ? "" : "s"} found</p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.items.map((d) => <DoctorCard key={d.id} doctor={d} saved={saved.has(d.doctorId)} />)}</div>
            <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => push({ page: page - 1 }, false)}><ChevronLeft className="h-4 w-4" />Previous</Button>
              <span className="text-sm text-muted-foreground">Page {data.pagination.page} of {data.pagination.totalPages}</span>
              <Button variant="outline" size="sm" disabled={page >= data.pagination.totalPages} onClick={() => push({ page: page + 1 }, false)}>Next<ChevronRight className="h-4 w-4" /></Button>
            </nav>
          </>
        ) : (
          <EmptyState title="No specialists match your filters" text="Try a different department, city or fee range." action={<Button variant="outline" onClick={() => { setForm({ search: "", department: "", location: "", minFee: "", maxFee: "", sort: "rating" }); router.push(pathname); }}>Clear filters</Button>} />
        )}
      </div>
    </div>
  );
}

export default function DoctorsPage() {
  return <Suspense><Finder /></Suspense>;
}
