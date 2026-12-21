import Link from "next/link";
import { HeartPulse } from "lucide-react";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2 font-display text-xl font-extrabold text-navy ${className}`} aria-label="CareSync home">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground"><HeartPulse className="h-5 w-5" aria-hidden /></span>
      CareSync
    </Link>
  );
}
