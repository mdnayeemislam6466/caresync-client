import Link from "next/link";
import { Building2, FlaskConical, MapPin } from "lucide-react";
import { DeptIcon } from "@/components/dept-icon";
import { Card } from "@/components/ui/misc";

export const dynamic = "force-dynamic";
export const metadata = { title: "Clinics & Departments" };
const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

async function get<T>(p: string): Promise<T[]> {
  try { const r = await fetch(`${API}/api${p}`, { cache: "no-store" }); return r.ok ? ((await r.json()).items as T[]) : []; } catch { return []; }
}

export default async function Departments() {
  const [depts, clinics] = await Promise.all([
    get<{ id: string; slug: string; name: string; icon: string; description: string; doctorCount: number }>("/departments"),
    get<{ id: string; name: string; type: string; city: string; address: string; description: string; services: string[] }>("/clinics"),
  ]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold">Clinics &amp; Departments</h1>
      <p className="mt-1 max-w-2xl text-muted-foreground">Browse medical departments and the clinics and diagnostic centres where our specialists practise.</p>
      <h2 className="mt-10 text-xl font-bold">Departments</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {depts.map((d) => (
          <Link key={d.id} href={`/doctors?department=${d.slug}`}>
            <Card className="h-full p-5 transition hover:border-primary">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary"><DeptIcon name={d.icon} className="h-6 w-6" /></span>
              <h3 className="mt-3 font-bold">{d.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d.description}</p>
              <p className="mt-3 text-xs font-semibold text-primary">{d.doctorCount} verified specialist{d.doctorCount === 1 ? "" : "s"}</p>
            </Card>
          </Link>
        ))}
      </div>
      <h2 className="mt-12 text-xl font-bold">Clinics &amp; diagnostic centres</h2>
      {clinics.length === 0 ? <p className="mt-4 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">No clinics have been listed yet.</p> : (
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {clinics.map((c) => (
            <Card key={c.id} className="p-5">
              <div className="flex items-center gap-2 font-bold">{c.type === "diagnostic" ? <FlaskConical className="h-5 w-5 text-primary" /> : <Building2 className="h-5 w-5 text-primary" />}{c.name}</div>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="h-4 w-4" />{c.address ? `${c.address}, ` : ""}{c.city}</p>
              {c.description && <p className="mt-2 text-sm text-muted-foreground">{c.description}</p>}
              <div className="mt-3 flex flex-wrap gap-1.5">{c.services.map((s) => <span key={s} className="rounded-full bg-muted px-2.5 py-0.5 text-xs">{s}</span>)}</div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
