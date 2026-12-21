"use client";
import Link from "next/link";
import { useState } from "react";
import { Download, FileText, Star } from "lucide-react";
import { toast } from "sonner";
import { api, errMsg } from "@/lib/api";
import type { Appointment, Pagination } from "@/lib/types";
import { DashboardShell } from "@/components/dashboard/shell";
import { Pager, Stat, Table, useApi } from "@/components/dashboard/bits";
import { Button, buttonClass } from "@/components/ui/button";
import { Badge, Card, EmptyState, ErrorState, Skeleton, statusTone } from "@/components/ui/misc";
import { ConfirmDialog } from "@/components/ui/confirm";
import { Textarea } from "@/components/ui/field";
import { cn, formatDate, money, to12h } from "@/lib/utils";

const todayIso = () => new Date().toISOString().slice(0, 10);

function Appointments({ filter }: { filter?: "overview" }) {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<{ items: Appointment[]; pagination: Pagination }>("/appointments", { status: status || undefined, page, limit: filter ? 5 : 8 });
  const [cancelId, setCancelId] = useState("");
  const [busy, setBusy] = useState(false);
  const [reviewFor, setReviewFor] = useState<Appointment | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  async function cancel() {
    setBusy(true);
    try { await api(`/appointments/${cancelId}/cancel`, { method: "PATCH", body: {} }); toast.success("Appointment cancelled"); setCancelId(""); reload(); }
    catch (e) { toast.error(errMsg(e)); setCancelId(""); reload(); }
    finally { setBusy(false); }
  }
  async function pay(id: string) {
    try { const r = await api<{ url: string }>("/payments/init", { body: { appointmentId: id } }); window.location.href = r.url; }
    catch (e) { toast.error(errMsg(e)); }
  }
  async function submitReview() {
    if (!reviewFor) return;
    setBusy(true);
    try { await api(`/appointments/${reviewFor.id}/review`, { body: { rating, comment } }); toast.success("Thanks for your review"); setReviewFor(null); setComment(""); setRating(5); }
    catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(false); }
  }

  return (
    <div>
      {!filter && (
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          {["", "Pending", "Confirmed", "In-Progress", "Completed", "Cancelled"].map((s) => (
            <button key={s} aria-pressed={status === s} onClick={() => { setStatus(s); setPage(1); }} className={cn("rounded-full border px-3 py-1 text-xs font-semibold", status === s ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted")}>{s || "All"}</button>
          ))}
        </div>
      )}
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Skeleton className="h-48" /> : !data || data.items.length === 0 ? (
        <EmptyState title="No appointments yet" text="Book a verified specialist to get started." action={<Link href="/doctors" className={buttonClass()}>Find a specialist</Link>} />
      ) : (
        <div className="space-y-3">
          {data.items.map((a) => (
            <Card key={a.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">{a.doctorName}</h3><Badge tone={statusTone(a.status)}>{a.status}</Badge>{a.paymentStatus === "Paid" && <Badge tone="success">Paid</Badge>}</div>
                <p className="mt-1 text-sm text-muted-foreground">{formatDate(a.date)} · {to12h(a.startTime)} - {to12h(a.endTime)} · {a.mode} · {money(a.fee)}</p>
                {a.mode === "Online" && a.meetingLink && a.status !== "Cancelled" && <a href={a.meetingLink} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-primary underline">Join video consultation</a>}
              </div>
              <div className="flex flex-wrap gap-2">
                {a.status === "Pending" && <><Button size="sm" onClick={() => pay(a.id)}>Pay now</Button><Button size="sm" variant="outline" onClick={() => setCancelId(a.id)}>Cancel</Button></>}
                {["In-Progress", "Completed"].includes(a.status) && (
                  <>
                    <a className={buttonClass({ variant: "outline", size: "sm" })} href={`/api/appointments/${a.id}/prescription/download`}><FileText className="h-4 w-4" />Prescription</a>
                    <a className={buttonClass({ variant: "outline", size: "sm" })} href={`/api/appointments/${a.id}/notes/download`}><Download className="h-4 w-4" />Notes</a>
                  </>
                )}
                {a.status === "Completed" && <Button size="sm" variant="soft" onClick={() => setReviewFor(a)}><Star className="h-4 w-4" />Review</Button>}
              </div>
            </Card>
          ))}
          <Pager p={data.pagination} onPage={setPage} />
        </div>
      )}
      <ConfirmDialog open={!!cancelId} danger loading={busy} title="Cancel this appointment?" text="Your reserved slot will be released. Only unpaid pending appointments can be cancelled." confirmLabel="Yes, cancel" onConfirm={cancel} onCancel={() => setCancelId("")} />
      {reviewFor && (
        <div role="dialog" aria-modal="true" aria-label="Review consultation" className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-lg font-bold">Review {reviewFor.doctorName}</h2>
            <div className="mt-3 flex gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => <button key={n} role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)}><Star className={cn("h-7 w-7", n <= rating ? "fill-warning text-warning" : "text-border")} /></button>)}
            </div>
            <Textarea className="mt-3" placeholder="Share your experience (optional)" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} />
            <div className="mt-4 flex justify-end gap-2"><Button variant="outline" onClick={() => setReviewFor(null)}>Cancel</Button><Button loading={busy} onClick={submitReview}>Submit review</Button></div>
          </Card>
        </div>
      )}
    </div>
  );
}

interface Pay { id: string; tranId: string; amount: number; status: string; createdAt: string; appointment?: { doctorName: string } }

function Payments() {
  const { data, error, loading, reload } = useApi<{ items: Pay[] }>("/payments/mine");
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) return <Skeleton className="h-48" />;
  if (!data?.items.length) return <EmptyState title="No payments yet" text="Your transactions will be listed here." />;
  return (
    <Table head={["Transaction ID", "Doctor", "Amount", "Status", "Date", "Receipt"]}>
      {data.items.map((p) => (
        <tr key={p.id}>
          <td className="px-4 py-3 font-mono text-xs">{p.tranId}</td><td className="px-4 py-3">{p.appointment?.doctorName ?? "-"}</td><td className="px-4 py-3 font-semibold">{money(p.amount)}</td>
          <td className="px-4 py-3"><Badge tone={statusTone(p.status)}>{p.status}</Badge></td><td className="px-4 py-3">{new Date(p.createdAt).toLocaleDateString("en-GB")}</td>
          <td className="px-4 py-3">{p.status === "Paid" ? <a href={`/api/payments/${p.id}/invoice`} className="inline-flex items-center gap-1 font-semibold text-primary"><Download className="h-4 w-4" />PDF</a> : <span className="text-muted-foreground">-</span>}</td>
        </tr>
      ))}
    </Table>
  );
}

function Overview() {
  const { data, error, loading, reload } = useApi<{ items: Appointment[]; pagination: Pagination }>("/appointments", { limit: 100 });
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) return <div className="grid gap-4 sm:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div>;
  const items = data?.items ?? [];
  const today = todayIso();
  const upcoming = items.filter((a) => ["Confirmed", "In-Progress"].includes(a.status) && a.date >= today);
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total appointments" value={data?.pagination.total ?? 0} />
        <Stat label="Upcoming" value={upcoming.length} />
        <Stat label="Completed" value={items.filter((a) => a.status === "Completed").length} />
        <Stat label="Pending payment" value={items.filter((a) => a.status === "Pending").length} />
      </div>
      <section><h2 className="mb-3 text-lg font-bold">Recent activity</h2><Appointments filter="overview" /></section>
    </div>
  );
}

export default function PatientDashboard() {
  return (
    <DashboardShell role="user" title="Patient dashboard" tabs={[{ id: "overview", label: "Overview" }, { id: "appointments", label: "My Appointments" }, { id: "payments", label: "Payment History" }, { id: "saved", label: "Saved Specialists" }, { id: "profile", label: "Profile" }]}>
      {(tab) => tab === "overview" ? <Overview /> : tab === "appointments" ? <Appointments /> : tab === "payments" ? <Payments /> : tab === "saved" ? <EmptyState title="Your saved specialists" action={<Link href="/saved" className={buttonClass()}>Open saved list</Link>} /> : (
        <EmptyState title="Manage your personal and medical information" action={<Link href="/profile" className={buttonClass()}>Open profile settings</Link>} />
      )}
    </DashboardShell>
  );
}
