"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Award, BadgeCheck, Building2, Clock, GraduationCap, MapPin, ShieldCheck, Star } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError, errMsg } from "@/lib/api";
import type { Appointment, Doctor, Slot } from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";
import { DoctorAvatar, SaveButton } from "@/components/doctors/doctor-card";
import { Button, buttonClass } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { Badge, Card, ErrorState, Skeleton } from "@/components/ui/misc";
import { ConfirmDialog } from "@/components/ui/confirm";
import { cn, formatDate, money, to12h } from "@/lib/utils";

interface Review { id: string; patientName: string; rating: number; comment: string; createdAt: string }

export default function DoctorDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState("");
  const [mode, setMode] = useState<"" | "In-Person" | "Online">("");
  const [slotId, setSlotId] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const loadSlots = useCallback(() => api<{ slots: Slot[] }>(`/doctors/${id}/slots`).then((r) => setSlots(r.slots)), [id]);

  useEffect(() => {
    setLoading(true);
    Promise.all([api<{ doctor: Doctor; reviews: Review[] }>(`/doctors/${id}`), loadSlots()])
      .then(([d]) => { setDoctor(d.doctor); setReviews(d.reviews); })
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, [id, loadSlots]);

  useEffect(() => {
    if (user?.role === "user") api<{ doctorIds: string[] }>("/saved").then((r) => doctor && setSaved(r.doctorIds.includes(doctor.doctorId))).catch(() => undefined);
  }, [user, doctor]);

  const dates = useMemo(() => [...new Set(slots.map((s) => s.date))], [slots]);
  useEffect(() => { if (!date && dates[0]) setDate(dates[0]); }, [dates, date]);
  const shown = slots.filter((s) => s.date === date && (!mode || s.mode === mode));
  const chosen = slots.find((s) => (s.id ?? s._id) === slotId);

  async function book() {
    setBusy(true);
    try {
      const r = await api<{ appointment: Appointment }>("/appointments", { body: { slotId, symptoms } });
      const pay = await api<{ url: string }>("/payments/init", { body: { appointmentId: r.appointment.id ?? (r.appointment as unknown as { _id: string })._id } });
      toast.success("Slot reserved for 15 minutes. Redirecting to secure payment...");
      window.location.href = pay.url;
    } catch (e) {
      setConfirm(false);
      if (e instanceof ApiError && (e.status === 409 || e.code === "SLOT_UNAVAILABLE")) {
        toast.error(e.message);
        setSlotId("");
        void loadSlots();
      } else if (e instanceof ApiError && e.code === "PAYMENT_NOT_CONFIGURED") {
        toast.error("Your slot is reserved, but online payment is not configured yet. Open My Appointments to pay later.");
        router.push("/dashboard/patient?tab=appointments");
      } else toast.error(errMsg(e));
    } finally { setBusy(false); }
  }

  if (loading) return <div className="mx-auto max-w-6xl space-y-4 px-4 py-10"><Skeleton className="h-44" /><Skeleton className="h-96" /></div>;
  if (error || !doctor) return <div className="mx-auto max-w-2xl px-4 py-16"><ErrorState message={error || "Doctor not found"} /><div className="mt-4 text-center"><Link href="/doctors" className={buttonClass({ variant: "outline" })}>Back to specialists</Link></div></div>;

  const canBook = user?.role === "user";
  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_24rem]">
      <div className="space-y-6">
        <Card className="p-6">
          <div className="flex flex-col gap-5 sm:flex-row">
            <DoctorAvatar doctor={doctor} size={112} />
            <div className="flex-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-extrabold">{doctor.name}</h1>
                  <p className="text-muted-foreground">{doctor.specialty}</p>
                </div>
                <SaveButton doctorId={doctor.doctorId} saved={saved} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                <Badge tone="success"><BadgeCheck className="h-3 w-3" />Verified specialist</Badge>
                <span className="inline-flex items-center gap-1 font-semibold"><Star className="h-4 w-4 fill-warning text-warning" />{doctor.ratingCount ? `${doctor.ratingAvg.toFixed(1)} (${doctor.ratingCount} reviews)` : "No reviews yet"}</span>
              </div>
              <ul className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                <li className="flex items-center gap-2"><Award className="h-4 w-4" />{doctor.experienceYears} years experience</li>
                <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" />Reg. no. {doctor.registrationNumber}</li>
                <li className="flex items-center gap-2"><MapPin className="h-4 w-4" />{doctor.location}</li>
                {doctor.clinicName && <li className="flex items-center gap-2"><Building2 className="h-4 w-4" />{doctor.clinicName}</li>}
                <li className="flex items-center gap-2"><Clock className="h-4 w-4" />{doctor.modes.join(" · ")}</li>
                <li className="font-semibold text-navy">From {money(doctor.baseFee)}</li>
              </ul>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-bold">About</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{doctor.about || doctor.bio || "This doctor has not added a biography yet."}</p>
          {doctor.qualifications.length > 0 && (
            <>
              <h3 className="mt-5 flex items-center gap-2 font-bold"><GraduationCap className="h-4 w-4" />Qualifications</h3>
              <ul className="mt-2 flex flex-wrap gap-2">{doctor.qualifications.map((q) => <Badge key={q} tone="info">{q}</Badge>)}</ul>
            </>
          )}
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-bold">Patient reviews</h2>
          {reviews.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">No reviews yet. Reviews appear after completed consultations.</p> : (
            <ul className="mt-3 divide-y divide-border">
              {reviews.map((r) => (
                <li key={r.id} className="py-3">
                  <div className="flex items-center justify-between"><span className="text-sm font-semibold">{r.patientName}</span>
                    <span className="flex" aria-label={`${r.rating} out of 5`}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={cn("h-3.5 w-3.5", i < r.rating ? "fill-warning text-warning" : "text-border")} />)}</span></div>
                  {r.comment && <p className="mt-1 text-sm text-muted-foreground">{r.comment}</p>}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <aside>
        <Card className="sticky top-24 p-5">
          <h2 className="text-lg font-bold">Book an appointment</h2>
          {slots.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No open slots at the moment. Please check back soon.</p> : (
            <div className="mt-4 space-y-4">
              <div>
                <p className="mb-2 text-sm font-medium">1. Choose a date</p>
                <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Dates">
                  {dates.map((d) => (
                    <button key={d} role="tab" aria-selected={d === date} onClick={() => { setDate(d); setSlotId(""); }}
                      className={cn("shrink-0 rounded-xl border px-3 py-2 text-xs font-semibold", d === date ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted")}>{formatDate(d).replace(/ \d{4}$/, "")}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium">2. Consultation mode</p>
                <div className="flex gap-2">
                  {(["", ...doctor.modes] as const).map((m) => (
                    <button key={m || "any"} onClick={() => { setMode(m); setSlotId(""); }} aria-pressed={mode === m}
                      className={cn("rounded-xl border px-3 py-1.5 text-xs font-semibold", mode === m ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted")}>{m || "Any"}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium">3. Pick a time</p>
                {shown.length === 0 ? <p className="text-sm text-muted-foreground">No slots for this selection.</p> : (
                  <div className="grid grid-cols-2 gap-2">
                    {shown.map((s) => {
                      const sid = (s.id ?? s._id)!;
                      return (
                        <button key={sid} onClick={() => setSlotId(sid)} aria-pressed={sid === slotId}
                          className={cn("rounded-xl border p-2 text-left text-xs", sid === slotId ? "border-primary bg-primary/10" : "border-border hover:bg-muted")}>
                          <span className="block text-sm font-semibold">{to12h(s.startTime)}</span>
                          <span className="text-muted-foreground">{s.mode} · {money(s.fee)}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              {chosen && canBook && (
                <label className="block space-y-1.5"><span className="text-sm font-medium">4. Symptoms (optional)</span>
                  <Textarea value={symptoms} onChange={(e) => setSymptoms(e.target.value)} maxLength={1500} placeholder="Briefly describe why you are booking" /></label>
              )}
              {chosen && (
                <div className="rounded-xl bg-muted p-3 text-sm">
                  <div className="flex justify-between"><span>Consultation fee</span><strong>{money(chosen.fee)}</strong></div>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDate(chosen.date)} · {to12h(chosen.startTime)} - {to12h(chosen.endTime)} · {chosen.mode}</p>
                </div>
              )}
              {!user ? (
                <Link href={`/login?next=/doctors/${id}`} className={buttonClass({}, "w-full")}>Log in to book</Link>
              ) : !canBook ? (
                <p className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">Only patient accounts can book appointments.</p>
              ) : (
                <Button className="w-full" disabled={!chosen} onClick={() => setConfirm(true)}>Continue to payment</Button>
              )}
            </div>
          )}
        </Card>
      </aside>

      <ConfirmDialog open={confirm} loading={busy} title="Confirm your booking"
        text={chosen ? `${doctor.name}, ${formatDate(chosen.date)} at ${to12h(chosen.startTime)} (${chosen.mode}). Fee ${money(chosen.fee)}. Your slot is held for 15 minutes while you pay; the booking is confirmed only after payment is verified.` : ""}
        confirmLabel="Reserve & pay" onConfirm={book} onCancel={() => !busy && setConfirm(false)} />
    </div>
  );
}
