"use client";
import Link from "next/link";
import { Suspense, use, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/misc";

function Result({ status }: { status: string }) {
  const sp = useSearchParams();
  const tranId = sp.get("tranId");
  const [verified, setVerified] = useState<"checking" | "paid" | "no">("checking");

  // The URL alone proves nothing: always confirm with the server's record.
  useEffect(() => {
    if (!tranId || status !== "success") return setVerified("no");
    api<{ payment: { status: string } }>(`/payments/status/${encodeURIComponent(tranId)}`)
      .then((r) => setVerified(r.payment.status === "Paid" ? "paid" : "no"))
      .catch(() => setVerified("no"));
  }, [tranId, status]);

  const ok = status === "success" && verified === "paid";
  const checking = status === "success" && verified === "checking";
  const copy = checking ? ["Verifying your payment...", "Please wait while we confirm with the payment gateway."]
    : ok ? ["Payment verified", "Your appointment is confirmed. You can find it in your dashboard."]
    : status === "cancel" ? ["Payment cancelled", "You were not charged. Your slot is held for up to 15 minutes, then released."]
    : sp.get("reason") === "slot_lost" ? ["Payment received, slot unavailable", "Your reservation expired and the slot was taken. Our team will refund this payment. Quote your transaction ID when you contact support."]
    : ["Payment not completed", "We could not verify this payment, so the appointment was not confirmed."];

  return (
    <Card className="mx-auto max-w-md p-8 text-center" role="status">
      {checking ? <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" /> : ok ? <CheckCircle2 className="mx-auto h-12 w-12 text-success" /> : <XCircle className="mx-auto h-12 w-12 text-danger" />}
      <h1 className="mt-4 text-2xl font-extrabold">{copy[0]}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{copy[1]}</p>
      {tranId && <p className="mt-3 break-all text-xs text-muted-foreground">Transaction ID: {tranId}</p>}
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/dashboard/patient?tab=appointments" className={buttonClass()}>My appointments</Link>
        {!ok && !checking && <Link href="/doctors" className={buttonClass({ variant: "outline" })}>Find specialists</Link>}
      </div>
    </Card>
  );
}

export default function PaymentResult({ params }: { params: Promise<{ status: string }> }) {
  const { status } = use(params);
  return <div className="px-4 py-20"><Suspense><Result status={status} /></Suspense></div>;
}
