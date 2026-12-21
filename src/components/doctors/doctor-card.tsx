"use client";
import Link from "next/link";
import { useState } from "react";
import { BadgeCheck, Building2, Heart, MapPin, Star, Video } from "lucide-react";
import { toast } from "sonner";
import type { Doctor } from "@/lib/types";
import { Badge, Card } from "@/components/ui/misc";
import { buttonClass } from "@/components/ui/button";
import { api, errMsg } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { formatDate, initials, money, to12h } from "@/lib/utils";

export function DoctorAvatar({ doctor, size = 64 }: { doctor: Pick<Doctor, "name" | "image">; size?: number }) {
  return doctor.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={doctor.image} alt={doctor.name} width={size} height={size} className="rounded-2xl object-cover" style={{ width: size, height: size }} />
  ) : (
    <span className="grid place-items-center rounded-2xl bg-primary/10 font-bold text-primary" style={{ width: size, height: size }}>{initials(doctor.name)}</span>
  );
}

export function SaveButton({ doctorId, saved, onChange }: { doctorId: string; saved: boolean; onChange?: (saved: boolean) => void }) {
  const { user } = useAuth();
  const [on, setOn] = useState(saved);
  const [busy, setBusy] = useState(false);
  if (user && user.role !== "user") return null;
  async function toggle() {
    if (!user) return toast.info("Log in as a patient to save specialists");
    setBusy(true);
    try {
      if (on) await api(`/saved/${doctorId}`, { method: "DELETE" });
      else await api("/saved", { body: { doctorId } });
      setOn(!on);
      onChange?.(!on);
      toast.success(on ? "Removed from saved specialists" : "Saved to your list");
    } catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(false); }
  }
  return (
    <button onClick={toggle} disabled={busy} aria-pressed={on} aria-label={on ? "Remove from saved specialists" : "Save specialist"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border hover:bg-muted">
      <Heart className={`h-4 w-4 ${on ? "fill-danger text-danger" : ""}`} />
    </button>
  );
}

export function DoctorCard({ doctor, saved = false }: { doctor: Doctor; saved?: boolean }) {
  return (
    <Card className="flex flex-col p-5">
      <div className="flex gap-4">
        <DoctorAvatar doctor={doctor} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-base font-bold">{doctor.name}</h3>
            <SaveButton doctorId={doctor.doctorId} saved={saved} />
          </div>
          <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <Badge tone="success"><BadgeCheck className="h-3 w-3" />Verified</Badge>
            <span className="inline-flex items-center gap-1 text-sm font-semibold">
              <Star className="h-3.5 w-3.5 fill-warning text-warning" />
              {doctor.ratingCount ? doctor.ratingAvg.toFixed(1) : "New"}
              {doctor.ratingCount > 0 && <span className="font-normal text-muted-foreground">({doctor.ratingCount})</span>}
            </span>
          </div>
        </div>
      </div>
      <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
        <li className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" />{doctor.location}</li>
        {doctor.clinicName && <li className="flex items-center gap-2"><Building2 className="h-4 w-4 shrink-0" /><span className="truncate">{doctor.clinicName}</span></li>}
        <li className="flex items-center gap-2"><Video className="h-4 w-4 shrink-0" />{doctor.modes.join(" · ")} · {doctor.experienceYears} yrs experience</li>
      </ul>
      <div className="mt-4 min-h-14">
        {doctor.nextSlots.length > 0 ? (
          <>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Next available</p>
            <div className="flex flex-wrap gap-1.5">
              {doctor.nextSlots.slice(0, 3).map((s) => (
                <span key={s.id ?? s._id} className="rounded-lg bg-primary/10 px-2 py-1 text-xs font-medium text-primary">{formatDate(s.date).replace(/ \d{4}$/, "")} · {to12h(s.startTime)}</span>
              ))}
            </div>
          </>
        ) : <p className="text-sm text-muted-foreground">No open slots right now</p>}
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
        <div><span className="text-xs text-muted-foreground">Consultation from</span><p className="text-lg font-extrabold text-navy">{money(doctor.baseFee)}</p></div>
        <Link href={`/doctors/${doctor.id}`} className={buttonClass({ size: "sm" })}>Book now</Link>
      </div>
    </Card>
  );
}
