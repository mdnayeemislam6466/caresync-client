"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2, Clock, Pencil, Plus, Trash2, XCircle } from "lucide-react";
import { api, errMsg } from "@/lib/api";
import type { Appointment, Pagination } from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";
import { DashboardShell } from "@/components/dashboard/shell";
import { Pager, Stat, Table, useApi } from "@/components/dashboard/bits";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, ErrorState, Skeleton, statusTone } from "@/components/ui/misc";
import { ConfirmDialog } from "@/components/ui/confirm";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { formatDate, money, to12h } from "@/lib/utils";

/* ---------- Overview / analytics (MongoDB aggregation endpoint) ---------- */
interface Analytics {
  totals: { totalAppointments: number; totalRevenue: number; completed: number; totalPatients: number };
  monthly: { month: string; appointments: number; revenue: number }[];
  monthlyEarnings: number;
  rating: { averageRating: number; reviewCount: number };
}

function Overview() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useApi<Analytics>("/analytics/operator");
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading || !data) return <div className="grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}</div>;
  const max = Math.max(1, ...data.monthly.map((m) => m.appointments));
  const status = user?.doctorProfile?.verificationStatus;
  return (
    <div className="space-y-8">
      {status !== "approved" && (
        <div role="status" className="rounded-2xl border border-warning/40 bg-warning/10 p-4 text-sm">
          {!user?.doctorProfile ? "Complete your doctor profile (Profile tab) so an administrator can review and verify you."
            : status === "pending" ? "Your credentials are awaiting administrator review. You will appear in search results once approved."
            : `Your application was rejected: ${user.doctorProfile.rejectionReason || "no reason given"}. Update your profile to resubmit.`}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Paid appointments" value={data.totals.totalAppointments} />
        <Stat label="Patients" value={data.totals.totalPatients} />
        <Stat label="Total revenue" value={money(data.totals.totalRevenue)} />
        <Stat label="This month" value={money(data.monthlyEarnings)} />
        <Stat label="Average rating" value={data.rating.reviewCount ? data.rating.averageRating.toFixed(1) : "-"} hint={`${data.rating.reviewCount} review${data.rating.reviewCount === 1 ? "" : "s"}`} />
      </div>
      <Card className="p-5">
        <h2 className="font-bold">Monthly appointment volume</h2>
        {data.monthly.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No paid appointments yet.</p> : (
          <div className="mt-5 flex h-48 items-end gap-3 overflow-x-auto" role="img" aria-label="Bar chart of appointments per month">
            {data.monthly.map((m) => (
              <div key={m.month} className="flex min-w-12 flex-1 flex-col items-center gap-1">
                <span className="text-xs font-semibold">{m.appointments}</span>
                <div className="w-full rounded-t-lg bg-primary" style={{ height: `${(m.appointments / max) * 100}%`, minHeight: 4 }} title={`${m.month}: ${m.appointments} appointments, ${money(m.revenue)}`} />
                <span className="text-[10px] text-muted-foreground">{m.month}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------- Slots ---------- */
interface SlotRow { _id: string; date: string; startTime: string; endTime: string; fee: number; mode: "In-Person" | "Online"; bookingStatus: string | null }
const slotSchema = z.object({
  date: z.string().min(1, "Pick a date"), startTime: z.string().min(1, "Required"), endTime: z.string().min(1, "Required"),
  fee: z.coerce.number().min(0, "Enter a fee"), mode: z.enum(["In-Person", "Online"]),
});
type SlotForm = z.infer<typeof slotSchema>;

function Slots() {
  const { data, error, loading, reload } = useApi<{ slots: SlotRow[] }>("/slots/mine");
  const [editing, setEditing] = useState<SlotRow | null>(null);
  const [delId, setDelId] = useState("");
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<SlotForm>({ resolver: zodResolver(slotSchema) as never, defaultValues: { mode: "Online" } });

  useEffect(() => { if (editing) reset({ date: editing.date, startTime: editing.startTime, endTime: editing.endTime, fee: editing.fee, mode: editing.mode }); }, [editing, reset]);

  const onSubmit = handleSubmit(async (d) => {
    try {
      if (editing) await api(`/slots/${editing._id}`, { method: "PUT", body: d });
      else await api("/slots", { body: d });
      toast.success(editing ? "Slot updated" : "Slot created");
      setEditing(null);
      reset({ date: "", startTime: "", endTime: "", fee: undefined as never, mode: "Online" });
      reload();
    } catch (e) { toast.error(errMsg(e)); }
  });

  async function del() {
    setBusy(true);
    try { await api(`/slots/${delId}`, { method: "DELETE" }); toast.success("Slot removed"); reload(); }
    catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(false); setDelId(""); }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <Card className="h-fit p-5">
        <h2 className="flex items-center gap-2 font-bold"><Plus className="h-4 w-4" />{editing ? "Edit slot" : "New consultation slot"}</h2>
        <form onSubmit={onSubmit} className="mt-4 space-y-3" noValidate>
          <Field label="Date" error={errors.date?.message}><Input type="date" {...register("date")} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start" error={errors.startTime?.message}><Input type="time" {...register("startTime")} /></Field>
            <Field label="End" error={errors.endTime?.message}><Input type="time" {...register("endTime")} /></Field>
          </div>
          <Field label="Fee (৳)" error={errors.fee?.message}><Input type="number" min={0} {...register("fee")} /></Field>
          <Field label="Mode"><Select {...register("mode")}><option>Online</option><option>In-Person</option></Select></Field>
          <div className="flex gap-2"><Button type="submit" loading={isSubmitting}>{editing ? "Save slot" : "Create slot"}</Button>{editing && <Button type="button" variant="outline" onClick={() => { setEditing(null); reset({ date: "", startTime: "", endTime: "", mode: "Online" } as never); }}>Cancel</Button>}</div>
        </form>
      </Card>
      <div>
        {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Skeleton className="h-64" /> : !data?.slots.length ? <EmptyState title="No upcoming slots" text="Create slots so patients can book you." /> : (
          <Table head={["Date", "Time", "Mode", "Fee", "Status", ""]}>
            {data.slots.map((s) => (
              <tr key={s._id}>
                <td className="px-4 py-3">{formatDate(s.date)}</td><td className="px-4 py-3">{to12h(s.startTime)} - {to12h(s.endTime)}</td><td className="px-4 py-3">{s.mode}</td><td className="px-4 py-3">{money(s.fee)}</td>
                <td className="px-4 py-3">{s.bookingStatus ? <Badge tone={statusTone(s.bookingStatus)}>{s.bookingStatus}</Badge> : <Badge tone="success">Open</Badge>}</td>
                <td className="px-4 py-3"><div className="flex gap-1">
                  <Button variant="ghost" size="icon" aria-label="Edit slot" disabled={!!s.bookingStatus} onClick={() => setEditing(s)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" aria-label="Delete slot" disabled={!!s.bookingStatus} onClick={() => setDelId(s._id)}><Trash2 className="h-4 w-4 text-danger" /></Button></div></td>
              </tr>
            ))}
          </Table>
        )}
      </div>
      <ConfirmDialog open={!!delId} danger loading={busy} title="Delete this slot?" text="Patients will no longer be able to book it." confirmLabel="Delete" onConfirm={del} onCancel={() => setDelId("")} />
    </div>
  );
}

/* ---------- Patient queue + consultation tools ---------- */
interface Med { name: string; dosage: string; frequency: string; duration: string; instructions: string }
const emptyMed: Med = { name: "", dosage: "", frequency: "", duration: "", instructions: "" };

function Consultation({ appt, onClose }: { appt: Appointment; onClose: () => void }) {
  const [meds, setMeds] = useState<Med[]>([{ ...emptyMed }]);
  const [diagnosisNote, setDiag] = useState("");
  const [advice, setAdvice] = useState("");
  const [followUpDate, setFollow] = useState("");
  const [notes, setNotes] = useState("");
  const [share, setShare] = useState(true);
  const [busy, setBusy] = useState("");

  useEffect(() => {
    api<{ prescription: (Omit<Appointment, "id"> & { medications: Med[]; diagnosisNote: string; advice: string; followUpDate: string }) | null }>(`/appointments/${appt.id}/prescription`).then((r) => {
      if (r.prescription) { setMeds(r.prescription.medications.length ? r.prescription.medications : [{ ...emptyMed }]); setDiag(r.prescription.diagnosisNote); setAdvice(r.prescription.advice); setFollow(r.prescription.followUpDate); }
    }).catch(() => undefined);
    api<{ note: { content: string; downloadable: boolean } | null }>(`/appointments/${appt.id}/notes`).then((r) => { if (r.note) { setNotes(r.note.content); setShare(r.note.downloadable); } }).catch(() => undefined);
  }, [appt.id]);

  const upd = (i: number, k: keyof Med, v: string) => setMeds((m) => m.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  async function saveRx() {
    setBusy("rx");
    try { await api(`/appointments/${appt.id}/prescription`, { method: "PUT", body: { diagnosisNote, advice, followUpDate, medications: meds.filter((m) => m.name.trim()) } }); toast.success("Prescription saved"); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(""); }
  }
  async function saveNotes() {
    setBusy("notes");
    try { await api(`/appointments/${appt.id}/notes`, { method: "PUT", body: { content: notes, downloadable: share } }); toast.success("Notes saved"); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(""); }
  }

  return (
    <Card className="space-y-5 border-primary/40 p-5">
      <div className="flex items-center justify-between"><h3 className="font-bold">Consultation tools</h3><Button variant="ghost" size="sm" onClick={onClose}>Close</Button></div>
      <div className="space-y-3">
        <h4 className="text-sm font-semibold">Digital prescription</h4>
        <Field label="Clinical note"><Textarea value={diagnosisNote} onChange={(e) => setDiag(e.target.value)} /></Field>
        {meds.map((m, i) => (
          <div key={i} className="grid gap-2 rounded-xl border border-border p-3 sm:grid-cols-4">
            <Input aria-label="Medication" placeholder="Medication" value={m.name} onChange={(e) => upd(i, "name", e.target.value)} className="sm:col-span-2" />
            <Input aria-label="Dosage" placeholder="Dosage" value={m.dosage} onChange={(e) => upd(i, "dosage", e.target.value)} />
            <Input aria-label="Frequency" placeholder="Frequency" value={m.frequency} onChange={(e) => upd(i, "frequency", e.target.value)} />
            <Input aria-label="Duration" placeholder="Duration" value={m.duration} onChange={(e) => upd(i, "duration", e.target.value)} />
            <Input aria-label="Instructions" placeholder="Instructions" value={m.instructions} onChange={(e) => upd(i, "instructions", e.target.value)} className="sm:col-span-2" />
            <Button variant="ghost" size="sm" onClick={() => setMeds((x) => x.filter((_, j) => j !== i))} disabled={meds.length === 1}>Remove</Button>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => setMeds((m) => [...m, { ...emptyMed }])}><Plus className="h-4 w-4" />Add medication</Button>
        <Field label="Advice"><Textarea value={advice} onChange={(e) => setAdvice(e.target.value)} /></Field>
        <Field label="Follow-up date"><Input type="date" value={followUpDate} onChange={(e) => setFollow(e.target.value)} /></Field>
        <Button loading={busy === "rx"} onClick={saveRx}>Save prescription</Button>
      </div>
      <div className="space-y-3 border-t border-border pt-4">
        <h4 className="text-sm font-semibold">Consultation notes</h4>
        <Textarea aria-label="Consultation notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} />Let the patient download these notes</label>
        <Button loading={busy === "notes"} disabled={!notes.trim()} onClick={saveNotes}>Save notes</Button>
      </div>
    </Card>
  );
}

function Queue() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<{ items: Appointment[]; pagination: Pagination }>("/appointments", { status: status || undefined, page, limit: 10 });
  const [open, setOpen] = useState<Appointment | null>(null);
  const patient = (a: Appointment) => (typeof a.patient === "string" ? { name: "Patient" } : a.patient);

  async function act(id: string, path: string, body: unknown, msg: string) {
    try { await api(`/appointments/${id}/${path}`, { method: "PATCH", body }); toast.success(msg); reload(); }
    catch (e) { toast.error(errMsg(e)); }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {["", "Pending", "Confirmed", "In-Progress", "Completed", "Cancelled"].map((s) => <button key={s} aria-pressed={status === s} onClick={() => { setStatus(s); setPage(1); }} className={`rounded-full border px-3 py-1 text-xs font-semibold ${status === s ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted"}`}>{s || "All"}</button>)}
      </div>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Skeleton className="h-56" /> : !data?.items.length ? <EmptyState title="Your patient queue is empty" text="Appointments appear here after patients book and pay." /> : data.items.map((a) => {
        const p = patient(a);
        const mi = typeof a.patient !== "string" ? a.patient.medicalInfo : undefined;
        return (
          <div key={a.id} className="space-y-3">
            <Card className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">{p.name}</h3><Badge tone={statusTone(a.status)}>{a.status}</Badge>{a.attended && <Badge tone="success"><CheckCircle2 className="h-3 w-3" />Attended</Badge>}</div>
                  <p className="mt-1 text-sm text-muted-foreground"><Clock className="mr-1 inline h-3.5 w-3.5" />{formatDate(a.date)} · {to12h(a.startTime)} - {to12h(a.endTime)} · {a.mode}</p>
                  {a.symptoms && <p className="mt-2 text-sm"><strong>Symptoms:</strong> {a.symptoms}</p>}
                  {mi && (mi.allergies || mi.chronicConditions || mi.bloodGroup) && <p className="mt-1 text-xs text-muted-foreground">Medical history: {[mi.bloodGroup && `Blood ${mi.bloodGroup}`, mi.allergies && `Allergies: ${mi.allergies}`, mi.chronicConditions && `Conditions: ${mi.chronicConditions}`].filter(Boolean).join(" · ")}</p>}
                  {a.paymentStatus !== "Paid" && a.status === "Pending" && <p className="mt-1 text-xs text-warning">Awaiting verified payment</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {a.status === "Confirmed" && <>
                    <Button size="sm" variant="outline" onClick={() => act(a.id, "attendance", { attended: !a.attended }, a.attended ? "Attendance cleared" : "Marked attended")}>{a.attended ? <XCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}{a.attended ? "Unmark" : "Mark attended"}</Button>
                    <Button size="sm" onClick={() => act(a.id, "status", { status: "In-Progress" }, "Consultation started")}>Start</Button></>}
                  {a.status === "In-Progress" && <Button size="sm" onClick={() => act(a.id, "status", { status: "Completed" }, "Consultation completed")}>Complete</Button>}
                  {["In-Progress", "Completed"].includes(a.status) && <Button size="sm" variant="soft" onClick={() => setOpen(open?.id === a.id ? null : a)}>Prescription &amp; notes</Button>}
                </div>
              </div>
            </Card>
            {open?.id === a.id && <Consultation appt={a} onClose={() => setOpen(null)} />}
          </div>
        );
      })}
      <Pager p={data?.pagination} onPage={setPage} />
    </div>
  );
}

/* ---------- Doctor profile ---------- */
const profSchema = z.object({
  department: z.string().min(1, "Choose a department"), specialty: z.string().trim().min(2, "Required"),
  qualifications: z.string().trim().min(2, "Add at least one qualification"), experienceYears: z.coerce.number().int().min(0).max(70),
  registrationNumber: z.string().trim().min(3, "Required"), clinicName: z.string().trim().optional(), location: z.string().trim().min(2, "Required"),
  baseFee: z.coerce.number().min(0), inPerson: z.boolean(), online: z.boolean(), about: z.string().trim().max(2000).optional(), licenseDocumentUrl: z.union([z.string().url("Enter a valid URL"), z.literal("")]).optional(),
}).refine((v) => v.inPerson || v.online, { message: "Select at least one consultation mode", path: ["online"] });
type ProfForm = z.infer<typeof profSchema>;

function DoctorProfileForm() {
  const { refresh } = useAuth();
  const [depts, setDepts] = useState<{ slug: string; name: string }[]>([]);
  const [loaded, setLoaded] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ProfForm>({ resolver: zodResolver(profSchema) as never, defaultValues: { inPerson: true, online: true } });

  useEffect(() => {
    Promise.all([api<{ items: { slug: string; name: string }[] }>("/departments"), api<{ profile: (Record<string, unknown> & { qualifications?: string[]; modes: string[] }) | null }>("/doctors/me/profile")]).then(([d, p]) => {
      setDepts(d.items);
      if (p.profile) reset({ ...p.profile, qualifications: (p.profile.qualifications ?? []).join(", "), inPerson: p.profile.modes.includes("In-Person"), online: p.profile.modes.includes("Online") } as never);
    }).catch((e) => toast.error(errMsg(e))).finally(() => setLoaded(true));
  }, [reset]);

  const onSubmit = handleSubmit(async (d) => {
    try {
      await api("/doctors/me/profile", { method: "PUT", body: { ...d, qualifications: d.qualifications.split(",").map((s) => s.trim()).filter(Boolean), modes: [d.inPerson && "In-Person", d.online && "Online"].filter(Boolean) } });
      toast.success("Profile saved. An administrator will review your credentials.");
      await refresh();
    } catch (e) { toast.error(errMsg(e)); }
  });

  if (!loaded) return <Skeleton className="h-96" />;
  return (
    <Card className="max-w-2xl p-6">
      <h2 className="text-lg font-bold">Professional profile</h2>
      <form onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2" noValidate>
        <Field label="Department" error={errors.department?.message}><Select {...register("department")}><option value="">Select...</option>{depts.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}</Select></Field>
        <Field label="Specialty title" error={errors.specialty?.message}><Input placeholder="e.g. Cardiologist" {...register("specialty")} /></Field>
        <Field label="Medical registration no." error={errors.registrationNumber?.message}><Input {...register("registrationNumber")} /></Field>
        <Field label="Experience (years)" error={errors.experienceYears?.message}><Input type="number" min={0} {...register("experienceYears")} /></Field>
        <div className="sm:col-span-2"><Field label="Qualifications" hint="Comma separated, e.g. MBBS, MD (Cardiology)" error={errors.qualifications?.message}><Input {...register("qualifications")} /></Field></div>
        <Field label="Clinic name" error={errors.clinicName?.message}><Input {...register("clinicName")} /></Field>
        <Field label="City" error={errors.location?.message}><Input {...register("location")} /></Field>
        <Field label="Base consultation fee (৳)" error={errors.baseFee?.message}><Input type="number" min={0} {...register("baseFee")} /></Field>
        <Field label="License document URL" hint="Link to a scan admins can inspect" error={errors.licenseDocumentUrl?.message}><Input type="url" {...register("licenseDocumentUrl")} /></Field>
        <fieldset className="sm:col-span-2"><legend className="mb-1 text-sm font-medium">Consultation modes</legend>
          <div className="flex gap-5 text-sm"><label className="flex items-center gap-2"><input type="checkbox" {...register("inPerson")} />In-Person</label><label className="flex items-center gap-2"><input type="checkbox" {...register("online")} />Online</label></div>
          {errors.online && <p role="alert" className="mt-1 text-xs text-danger">{errors.online.message}</p>}</fieldset>
        <div className="sm:col-span-2"><Field label="About you" error={errors.about?.message}><Textarea rows={4} {...register("about")} /></Field></div>
        <div className="sm:col-span-2"><Button type="submit" loading={isSubmitting}>Save profile</Button></div>
      </form>
    </Card>
  );
}

export default function OperatorDashboard() {
  return (
    <DashboardShell role="operator" title="Doctor dashboard" tabs={[{ id: "overview", label: "Overview & Earnings" }, { id: "slots", label: "Schedule" }, { id: "queue", label: "My Patients Queue" }, { id: "profile", label: "Profile" }]}>
      {(tab) => tab === "overview" ? <Overview /> : tab === "slots" ? <Slots /> : tab === "queue" ? <Queue /> : <DoctorProfileForm />}
    </DashboardShell>
  );
}
