"use client";
import { useState } from "react";
import { toast } from "sonner";
import { ExternalLink } from "lucide-react";
import { api, errMsg } from "@/lib/api";
import type { Pagination } from "@/lib/types";
import { DashboardShell } from "@/components/dashboard/shell";
import { Pager, Stat, Table, useApi } from "@/components/dashboard/bits";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, ErrorState, Skeleton, statusTone } from "@/components/ui/misc";
import { ConfirmDialog } from "@/components/ui/confirm";
import { Input, Select, Textarea } from "@/components/ui/field";
import { cn, formatDate, money, to12h } from "@/lib/utils";

const Chips = ({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) => (
  <div className="mb-4 flex flex-wrap gap-2">{options.map((s) => <button key={s} aria-pressed={value === s} onClick={() => onChange(s)} className={cn("rounded-full border px-3 py-1 text-xs font-semibold capitalize", value === s ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted")}>{s || "All"}</button>)}</div>
);

interface AdminOverview {
  totalUsers: number; totalPatients: number; totalDoctors: number; verifiedDoctors: number; pendingDoctors: number; activeAppointments: number;
  totalRevenue: number; paidTransactions: number; topSpecialties: { specialty: string; appointments: number; revenue: number }[];
}

function Overview() {
  const { data, error, loading, reload } = useApi<AdminOverview>("/admin/overview");
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading || !data) return <div className="grid gap-4 sm:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>;
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total users" value={data.totalUsers} /><Stat label="Patients" value={data.totalPatients} /><Stat label="Doctors" value={data.totalDoctors} /><Stat label="Verified doctors" value={data.verifiedDoctors} />
        <Stat label="Pending applications" value={data.pendingDoctors} /><Stat label="Active appointments" value={data.activeAppointments} /><Stat label="Platform revenue" value={money(data.totalRevenue)} hint={`${data.paidTransactions} verified payments`} />
      </div>
      <Card className="p-5"><h2 className="font-bold">Top medical specialties</h2>
        {data.topSpecialties.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No paid appointments yet.</p> : (
          <ul className="mt-4 space-y-3">{data.topSpecialties.map((s) => (
            <li key={s.specialty}><div className="flex justify-between text-sm"><span className="font-medium">{s.specialty}</span><span className="text-muted-foreground">{s.appointments} appts · {money(s.revenue)}</span></div>
              <div className="mt-1 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${(s.appointments / data.topSpecialties[0].appointments) * 100}%` }} /></div></li>
          ))}</ul>)}
      </Card>
    </div>
  );
}

interface DocRow { id: string; specialty: string; qualifications: string[]; registrationNumber: string; clinicName: string; location: string; experienceYears: number; licenseDocumentUrl: string; verificationStatus: string; rejectionReason: string; user: { _id: string; name: string; email: string; status: string } }

function Doctors() {
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<{ items: DocRow[]; pagination: Pagination }>("/admin/doctors", { status: status || undefined, page });
  const [reject, setReject] = useState<DocRow | null>(null);
  const [reason, setReason] = useState("");
  const [suspend, setSuspend] = useState<DocRow | null>(null);
  const [busy, setBusy] = useState(false);

  async function verify(d: DocRow, action: "approve" | "reject" | "revoke", why?: string) {
    setBusy(true);
    try { await api(`/admin/doctors/${d.id}/verification`, { method: "PATCH", body: { action, reason: why } }); toast.success(action === "approve" ? "Doctor approved" : action === "reject" ? "Application rejected" : "Verification revoked"); setReject(null); setReason(""); reload(); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  }
  async function toggleAccount(d: DocRow) {
    setBusy(true);
    try { await api(`/admin/users/${d.user._id}/status`, { method: "PATCH", body: { status: d.user.status === "active" ? "suspended" : "active" } }); toast.success(d.user.status === "active" ? "Account suspended" : "Account reactivated"); setSuspend(null); reload(); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  }

  return (
    <div>
      <Chips options={["pending", "approved", "rejected", ""]} value={status} onChange={(v) => { setStatus(v); setPage(1); }} />
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Skeleton className="h-56" /> : !data?.items.length ? <EmptyState title={`No ${status || ""} applications`} /> : (
        <div className="space-y-3">
          {data.items.map((d) => (
            <Card key={d.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">{d.user.name}</h3><Badge tone={statusTone(d.verificationStatus)}>{d.verificationStatus}</Badge>{d.user.status === "suspended" && <Badge tone="danger">Suspended</Badge>}</div>
                  <p className="text-sm text-muted-foreground">{d.user.email} · {d.specialty} · {d.location}{d.clinicName ? ` · ${d.clinicName}` : ""}</p>
                  <p className="mt-1 text-sm">Reg. no. <strong>{d.registrationNumber}</strong> · {d.experienceYears} yrs · {d.qualifications.join(", ")}</p>
                  {d.licenseDocumentUrl ? <a href={d.licenseDocumentUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-primary"><ExternalLink className="h-3.5 w-3.5" />View license document</a> : <p className="mt-1 text-xs text-warning">No license document supplied</p>}
                  {d.rejectionReason && <p className="mt-1 text-xs text-danger">Reason: {d.rejectionReason}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {d.verificationStatus !== "approved" && <Button size="sm" disabled={busy} onClick={() => verify(d, "approve")}>Approve</Button>}
                  {d.verificationStatus === "pending" && <Button size="sm" variant="outline" onClick={() => setReject(d)}>Reject</Button>}
                  {d.verificationStatus === "approved" && <Button size="sm" variant="outline" disabled={busy} onClick={() => verify(d, "revoke")}>Revoke badge</Button>}
                  <Button size="sm" variant={d.user.status === "active" ? "danger" : "soft"} onClick={() => setSuspend(d)}>{d.user.status === "active" ? "Suspend" : "Reactivate"}</Button>
                </div>
              </div>
            </Card>
          ))}
          <Pager p={data.pagination} onPage={setPage} />
        </div>
      )}
      {reject && (
        <div role="dialog" aria-modal="true" aria-label="Reject application" className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <Card className="w-full max-w-md p-6"><h2 className="text-lg font-bold">Reject {reject.user.name}</h2><p className="mt-1 text-sm text-muted-foreground">The doctor will see this reason.</p>
            <Textarea className="mt-3" aria-label="Reason" placeholder="Reason for rejection" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} />
            <div className="mt-4 flex justify-end gap-2"><Button variant="outline" onClick={() => setReject(null)}>Cancel</Button><Button variant="danger" loading={busy} disabled={!reason.trim()} onClick={() => verify(reject, "reject", reason.trim())}>Reject</Button></div></Card>
        </div>
      )}
      <ConfirmDialog open={!!suspend} loading={busy} danger={suspend?.user.status === "active"} title={suspend?.user.status === "active" ? "Suspend this doctor?" : "Reactivate this doctor?"} text={suspend?.user.status === "active" ? "They will be signed out of API access and hidden from search immediately." : "They will regain access to their account."} confirmLabel={suspend?.user.status === "active" ? "Suspend" : "Reactivate"} onConfirm={() => suspend && toggleAccount(suspend)} onCancel={() => setSuspend(null)} />
    </div>
  );
}

interface UserRow { id: string; name: string; email: string; role: string; status: string; createdAt: string }
function Users() {
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<{ items: UserRow[]; pagination: Pagination }>("/admin/users", { search: q || undefined, role: role || undefined, page });
  const [target, setTarget] = useState<UserRow | null>(null);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!target) return;
    setBusy(true);
    try { await api(`/admin/users/${target.id}/status`, { method: "PATCH", body: { status: target.status === "active" ? "suspended" : "active" } }); toast.success("Account updated"); reload(); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); setTarget(null); }
  }
  async function changeRole(u: UserRow, r: string) {
    try { await api(`/admin/users/${u.id}/role`, { method: "PATCH", body: { role: r } }); toast.success("Role updated"); reload(); }
    catch (e) { toast.error(errMsg(e)); reload(); }
  }

  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); setQ(search); setPage(1); }} className="mb-4 flex flex-wrap gap-2">
        <Input aria-label="Search users" className="max-w-xs" placeholder="Search name or email" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select aria-label="Role" className="w-40" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}><option value="">All roles</option><option value="user">Patients</option><option value="operator">Doctors</option><option value="admin">Admins</option></Select>
        <Button type="submit" variant="outline">Search</Button>
      </form>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Skeleton className="h-56" /> : !data?.items.length ? <EmptyState title="No users match" /> : (
        <>
          <Table head={["Name", "Email", "Role", "Status", "Joined", ""]}>
            {data.items.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium">{u.name}</td><td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">{u.role === "admin" ? <Badge tone="info">admin</Badge> : <Select aria-label={`Role for ${u.name}`} className="h-9 w-32" value={u.role} onChange={(e) => changeRole(u, e.target.value)}><option value="user">Patient</option><option value="operator">Doctor</option></Select>}</td>
                <td className="px-4 py-3"><Badge tone={statusTone(u.status)}>{u.status}</Badge></td><td className="px-4 py-3">{new Date(u.createdAt).toLocaleDateString("en-GB")}</td>
                <td className="px-4 py-3">{u.role !== "admin" && <Button size="sm" variant={u.status === "active" ? "outline" : "soft"} onClick={() => setTarget(u)}>{u.status === "active" ? "Suspend" : "Reactivate"}</Button>}</td>
              </tr>
            ))}
          </Table>
          <Pager p={data.pagination} onPage={setPage} />
        </>
      )}
      <ConfirmDialog open={!!target} loading={busy} danger={target?.status === "active"} title={`${target?.status === "active" ? "Suspend" : "Reactivate"} ${target?.name}?`} confirmLabel={target?.status === "active" ? "Suspend" : "Reactivate"} onConfirm={toggle} onCancel={() => setTarget(null)} />
    </div>
  );
}

interface ApptRow { id: string; doctorName: string; patient?: { name: string; email: string }; date: string; startTime: string; mode: string; fee: number; status: string; paymentStatus: string }
function Appointments() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<{ items: ApptRow[]; pagination: Pagination }>("/admin/appointments", { status: status || undefined, page });
  return (
    <div>
      <Chips options={["", "Pending", "Confirmed", "In-Progress", "Completed", "Cancelled"]} value={status} onChange={(v) => { setStatus(v); setPage(1); }} />
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Skeleton className="h-56" /> : !data?.items.length ? <EmptyState title="No appointments" /> : (
        <><Table head={["Ref", "Patient", "Doctor", "When", "Mode", "Fee", "Status", "Payment"]}>
          {data.items.map((a) => (
            <tr key={a.id}><td className="px-4 py-3 font-mono text-xs">{a.id.slice(-8).toUpperCase()}</td><td className="px-4 py-3">{a.patient?.name ?? "-"}</td><td className="px-4 py-3">{a.doctorName}</td><td className="px-4 py-3">{formatDate(a.date)} {to12h(a.startTime)}</td><td className="px-4 py-3">{a.mode}</td><td className="px-4 py-3">{money(a.fee)}</td>
              <td className="px-4 py-3"><Badge tone={statusTone(a.status)}>{a.status}</Badge></td><td className="px-4 py-3"><Badge tone={a.paymentStatus === "Paid" ? "success" : "warning"}>{a.paymentStatus}</Badge></td></tr>
          ))}</Table><Pager p={data.pagination} onPage={setPage} /></>
      )}
    </div>
  );
}

interface TxRow { id: string; tranId: string; bookingRef: string; amount: number; status: string; createdAt: string; needsRefund?: boolean; patient?: { name: string }; doctor?: { name: string } }
function Transactions() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<{ items: TxRow[]; pagination: Pagination }>("/admin/transactions", { status: status || undefined, page });
  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">Read-only audit log. Payment status is set only by server-side verification with the payment gateway and cannot be edited here.</p>
      <Chips options={["", "Pending", "Paid", "Failed", "Cancelled"]} value={status} onChange={(v) => { setStatus(v); setPage(1); }} />
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Skeleton className="h-56" /> : !data?.items.length ? <EmptyState title="No transactions" /> : (
        <><Table head={["Payment ID", "Booking ref", "Patient", "Doctor", "Amount", "Status", "Time"]}>
          {data.items.map((t) => (
            <tr key={t.id}><td className="px-4 py-3 font-mono text-xs">{t.tranId}</td><td className="px-4 py-3 font-mono text-xs">{t.bookingRef}</td><td className="px-4 py-3">{t.patient?.name ?? "-"}</td><td className="px-4 py-3">{t.doctor?.name ?? "-"}</td><td className="px-4 py-3 font-semibold">{money(t.amount)}</td>
              <td className="px-4 py-3"><Badge tone={statusTone(t.status)}>{t.status}</Badge>{t.needsRefund && <Badge tone="danger" className="ml-1">Refund needed</Badge>}</td><td className="px-4 py-3">{new Date(t.createdAt).toLocaleString("en-GB")}</td></tr>
          ))}</Table><Pager p={data.pagination} onPage={setPage} /></>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <DashboardShell role="admin" title="Admin dashboard" tabs={[{ id: "overview", label: "Overview" }, { id: "doctors", label: "Doctor Verification" }, { id: "users", label: "Users" }, { id: "appointments", label: "Appointments" }, { id: "transactions", label: "Transactions" }]}>
      {(tab) => tab === "overview" ? <Overview /> : tab === "doctors" ? <Doctors /> : tab === "users" ? <Users /> : tab === "appointments" ? <Appointments /> : <Transactions />}
    </DashboardShell>
  );
}
