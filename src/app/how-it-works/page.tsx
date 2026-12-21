import Link from "next/link";
import { CalendarClock, ClipboardList, CreditCard, FileText, Search, UserCheck } from "lucide-react";
import { buttonClass } from "@/components/ui/button";

export const metadata = { title: "How It Works" };
const steps = [
  { icon: Search, t: "Search verified specialists", d: "Filter by department, city, consultation fee and mode. Only doctors approved by our admin team appear in results." },
  { icon: CalendarClock, t: "Choose a real time slot", d: "Slots come straight from each doctor's schedule. When you reserve one it is held for 15 minutes so nobody else can take it." },
  { icon: CreditCard, t: "Pay securely", d: "Payment is verified with the payment gateway on our servers. Your appointment turns Confirmed only after that verification." },
  { icon: UserCheck, t: "Attend your consultation", d: "Meet in person or online. Your doctor marks attendance and moves the visit through In-Progress to Completed." },
  { icon: FileText, t: "Receive your prescription", d: "Digital prescriptions and notes your doctor shares are available to download from your dashboard." },
  { icon: ClipboardList, t: "Review and follow up", d: "Rate the consultation to help other patients, and rebook with the same specialist at any time." },
];

export default function How() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold">How CareSync works</h1>
      <p className="mt-1 max-w-2xl text-muted-foreground">From finding a doctor to getting your prescription, in six clear steps.</p>
      <ol className="relative mt-10 space-y-6 border-l-2 border-primary/20 pl-8">
        {steps.map((s, i) => (
          <li key={s.t} className="relative">
            <span className="absolute -left-[3.25rem] grid h-10 w-10 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground ring-4 ring-background">{i + 1}</span>
            <div className="rounded-2xl border border-border bg-card p-5"><h2 className="flex items-center gap-2 text-lg font-bold"><s.icon className="h-5 w-5 text-primary" aria-hidden />{s.t}</h2><p className="mt-1 text-sm text-muted-foreground">{s.d}</p></div>
          </li>
        ))}
      </ol>
      <div className="mt-10 text-center"><Link href="/doctors" className={buttonClass({ size: "lg" })}>Find a specialist</Link></div>
    </div>
  );
}
