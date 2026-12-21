"use client";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { errMsg, api } from "@/lib/api";
import type { Pagination } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/misc";

export function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return <Card className="p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 font-display text-3xl font-extrabold text-navy">{value}</p>{hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}</Card>;
}

/** Small fetch hook with loading/error/reload for dashboard sections. */
export function useApi<T>(path: string, query?: Record<string, string | number | undefined>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const key = JSON.stringify(query ?? {});
  const load = useCallback(() => {
    setLoading(true);
    setError("");
    return api<T>(path, { query: JSON.parse(key) }).then(setData).catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  }, [path, key]);
  useEffect(() => { void load(); }, [load]);
  return { data, error, loading, reload: load };
}

export function Pager({ p, onPage }: { p?: Pagination; onPage: (n: number) => void }) {
  if (!p || p.totalPages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-center gap-3">
      <Button variant="outline" size="sm" disabled={p.page <= 1} onClick={() => onPage(p.page - 1)}><ChevronLeft className="h-4 w-4" />Prev</Button>
      <span className="text-sm text-muted-foreground">Page {p.page} of {p.totalPages}</span>
      <Button variant="outline" size="sm" disabled={p.page >= p.totalPages} onClick={() => onPage(p.page + 1)}>Next<ChevronRight className="h-4 w-4" /></Button>
    </div>
  );
}

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground"><tr>{head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  );
}
