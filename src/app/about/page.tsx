import { Eye, HeartHandshake, ShieldCheck, Target } from "lucide-react";
import { Card } from "@/components/ui/misc";

export const metadata = { title: "About Us" };

export default function About() {
  const items = [
    { icon: Eye, t: "Our vision", d: "Dependable specialist care that is easy to find, easy to book and transparent about cost, for every patient." },
    { icon: Target, t: "Our mission", d: "Connect patients with credential-checked specialists and give doctors simple tools to manage schedules, consultations and earnings." },
    { icon: ShieldCheck, t: "Clinical standards", d: "Doctors submit their medical registration number and credentials. An administrator reviews each application before a doctor becomes visible. Medical records are visible only to the treating doctor and the patient." },
    { icon: HeartHandshake, t: "Partner centres", d: "Clinics and diagnostic centres listed on CareSync are shown on the Clinics & Departments page as they are onboarded." },
  ];
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold">About CareSync</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">CareSync is a telehealth and specialist booking platform for patients, doctors, clinics and diagnostic centres.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {items.map((i) => <Card key={i.t} className="p-6"><i.icon className="h-6 w-6 text-primary" aria-hidden /><h2 className="mt-3 text-lg font-bold">{i.t}</h2><p className="mt-1 text-sm text-muted-foreground">{i.d}</p></Card>)}
      </div>
      <h2 className="mt-12 text-xl font-bold">Healthcare advisory team</h2>
      <p className="mt-2 rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">Our advisory board will be published here once members have been confirmed. We list only real, consenting clinicians.</p>
    </div>
  );
}
