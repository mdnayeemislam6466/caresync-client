"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { CalendarCheck, MapPin, Search, ShieldCheck, Video } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import Link from "next/link";

export function Hero({ departments }: { departments: { slug: string; name: string }[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("");
  const [city, setCity] = useState("");

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q.trim()) p.set("search", q.trim());
    if (dept) p.set("department", dept);
    if (city.trim()) p.set("location", city.trim());
    router.push(`/doctors?${p}`);
  };

  return (
    <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-primary/10 to-transparent">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-semibold text-primary ring-1 ring-border"><ShieldCheck className="h-3.5 w-3.5" />Every specialist is credential-checked</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] text-navy sm:text-5xl lg:text-6xl">The right specialist, booked in minutes.</h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">Search verified doctors, pick a time that suits you, pay securely and consult in person or online. Your prescriptions and receipts stay in one place.</p>
          <form onSubmit={go} className="mt-8 grid gap-3 rounded-2xl border border-border bg-card p-3 shadow-lg sm:grid-cols-[1.4fr_1fr_1fr_auto]">
            <div className="relative"><Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" aria-hidden /><Input aria-label="Doctor or specialty" placeholder="Doctor or specialty" className="border-0 bg-muted pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <Select aria-label="Department" className="border-0 bg-muted" value={dept} onChange={(e) => setDept(e.target.value)}>
              <option value="">Any department</option>
              {departments.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
            </Select>
            <div className="relative"><MapPin className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" aria-hidden /><Input aria-label="City" placeholder="City" className="border-0 bg-muted pl-9" value={city} onChange={(e) => setCity(e.target.value)} /></div>
            <Button type="submit">Find a Doctor</Button>
          </form>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/doctors" className={buttonClass({ variant: "outline" })}><CalendarCheck className="h-4 w-4" />Book Appointment</Link>
            <Link href="/ai-assistant" className={buttonClass({ variant: "ghost" })}>Not sure who to see? Ask our AI</Link>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }} className="relative mx-auto w-full max-w-md" aria-hidden>
          <div className="rounded-[2rem] border border-border bg-card p-5 shadow-2xl">
            <div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 font-bold text-primary">DR</span>
              <div><p className="font-bold">Your next consultation</p><p className="text-xs text-muted-foreground">Confirmed after verified payment</p></div></div>
            <div className="mt-5 space-y-3">
              {[["Tomorrow", "10:00 AM", "Online"], ["Fri", "03:30 PM", "In-Person"], ["Sat", "11:00 AM", "Online"]].map(([d, t, m], i) => (
                <motion.div key={d} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.12 }} className="flex items-center justify-between rounded-xl bg-muted p-3 text-sm">
                  <span className="font-semibold">{d} · {t}</span>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">{m === "Online" && <Video className="h-3.5 w-3.5" />}{m}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
