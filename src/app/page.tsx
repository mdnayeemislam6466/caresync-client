import Link from "next/link";
import { ArrowRight, CalendarCheck, CreditCard, Search, Video } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { Testimonials } from "@/components/home/testimonials";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { DeptIcon } from "@/components/dept-icon";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/misc";
import type { Doctor } from "@/lib/types";

export const dynamic = "force-dynamic";
const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

async function get<T>(path: string, fallback: T): Promise<T> {
  try {
    const r = await fetch(`${API}/api${path}`, { cache: "no-store" });
    return r.ok ? ((await r.json()) as T) : fallback;
  } catch { return fallback; }
}

const steps = [
  { icon: Search, title: "Find a doctor", text: "Filter by department, city and fee to see verified specialists." },
  { icon: CalendarCheck, title: "Pick a slot", text: "Choose a real open time. Slots are held for you while you pay." },
  { icon: CreditCard, title: "Instant payment", text: "Pay securely. Your booking confirms only after the payment is verified." },
  { icon: Video, title: "Get consultation", text: "Meet online or in person and download your prescription afterwards." },
];

export default async function Home() {
  const [feat, depts, stats, tests] = await Promise.all([
    get<{ items: Doctor[] }>("/doctors/featured", { items: [] }),
    get<{ items: { id: string; slug: string; name: string; icon: string; doctorCount: number }[] }>("/departments", { items: [] }),
    get<{ verifiedDoctors: number; consultations: number; reviewCount: number; satisfactionPercent: number | null }>("/stats", { verifiedDoctors: 0, consultations: 0, reviewCount: 0, satisfactionPercent: null }),
    get<{ items: { id: string; patientName: string; rating: number; comment: string }[] }>("/testimonials", { items: [] }),
  ]);

  return (
    <>
      <Hero departments={depts.items} />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div><h2 className="text-3xl font-extrabold">Featured specialists</h2><p className="mt-1 text-muted-foreground">Top-rated, verified doctors on CareSync.</p></div>
          <Link href="/doctors" className="hidden items-center gap-1 text-sm font-semibold text-primary sm:inline-flex">View all<ArrowRight className="h-4 w-4" /></Link>
        </div>
        {feat.items.length ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{feat.items.slice(0, 4).map((d) => <DoctorCard key={d.id} doctor={d} />)}</div>
        ) : <p className="mt-8 rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">No verified specialists are listed yet.</p>}
      </section>

      <section className="border-y border-border bg-card py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-3xl font-extrabold">Browse departments</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {depts.items.map((d) => (
              <Link key={d.id} href={`/doctors?department=${d.slug}`} className="group flex items-center gap-4 rounded-2xl border border-border p-5 transition hover:border-primary hover:shadow-md">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary"><DeptIcon name={d.icon} className="h-6 w-6" /></span>
                <span><span className="block font-bold group-hover:text-primary">{d.name}</span><span className="text-sm text-muted-foreground">{d.doctorCount} verified specialist{d.doctorCount === 1 ? "" : "s"}</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-extrabold">How CareSync works</h2>
        <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title}><Card className="h-full p-6"><span className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground"><s.icon className="h-5 w-5" aria-hidden /></span>
              <p className="mt-4 text-xs font-bold uppercase tracking-wide text-primary">Step {i + 1}</p><h3 className="mt-1 text-lg font-bold">{s.title}</h3><p className="mt-1 text-sm text-muted-foreground">{s.text}</p></Card></li>
          ))}
        </ol>
      </section>

      <section className="bg-navy/5 py-14">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 text-center sm:grid-cols-3">
          {[["Verified specialists", String(stats.verifiedDoctors)], ["Completed consultations", String(stats.consultations)], ["Patient satisfaction", stats.satisfactionPercent === null ? "No reviews yet" : `${stats.satisfactionPercent}%`]].map(([l, v]) => (
            <div key={l}><p className="font-display text-4xl font-extrabold text-navy">{v}</p><p className="mt-1 text-sm text-muted-foreground">{l}</p></div>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">Live figures from the CareSync database{stats.reviewCount ? ` (${stats.reviewCount} reviews)` : ""}. Any demonstration doctors are fictional and labelled &ldquo;Demo&rdquo;.</p>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="mb-8 text-center text-3xl font-extrabold">What patients say</h2>
        <Testimonials items={tests.items} />
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl bg-navy px-6 py-14 text-center text-white" style={{ background: "linear-gradient(135deg,#0b2a5b,#0b5ed7)" }}>
          <h2 className="text-3xl font-extrabold sm:text-4xl">Take the first step toward better care</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/80">Create a free account and book your first consultation today.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/register" className={buttonClass({ size: "lg" }, "bg-white text-[#0b2a5b] hover:bg-white/90")}>Get started</Link>
            <Link href="/doctors" className={buttonClass({ size: "lg", variant: "ghost" }, "text-white hover:bg-white/10")}>Browse specialists</Link>
          </div>
        </div>
      </section>
    </>
  );
}
