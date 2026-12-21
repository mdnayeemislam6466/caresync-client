"use client";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { Card } from "@/components/ui/misc";

export function Testimonials({ items }: { items: { id: string; patientName: string; rating: number; comment: string }[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % items.length), 7000);
    return () => clearInterval(t);
  }, [items.length]);
  if (items.length === 0) return <p className="text-center text-sm text-muted-foreground">Patient reviews will appear here after the first completed consultations.</p>;
  const t = items[i];
  return (
    <Card className="mx-auto max-w-2xl p-8 text-center">
      <Quote className="mx-auto h-8 w-8 text-primary/40" aria-hidden />
      <p className="mt-4 text-lg leading-relaxed" aria-live="polite">&ldquo;{t.comment}&rdquo;</p>
      <div className="mt-4 flex justify-center">{Array.from({ length: t.rating }).map((_, k) => <Star key={k} className="h-4 w-4 fill-warning text-warning" />)}</div>
      <p className="mt-2 text-sm font-semibold">{t.patientName}</p>
      {items.length > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3">
          <button aria-label="Previous review" onClick={() => setI((i - 1 + items.length) % items.length)} className="grid h-9 w-9 place-items-center rounded-full border border-border hover:bg-muted"><ChevronLeft className="h-4 w-4" /></button>
          <span className="text-xs text-muted-foreground">{i + 1} / {items.length}</span>
          <button aria-label="Next review" onClick={() => setI((i + 1) % items.length)} className="grid h-9 w-9 place-items-center rounded-full border border-border hover:bg-muted"><ChevronRight className="h-4 w-4" /></button>
        </div>
      )}
    </Card>
  );
}
