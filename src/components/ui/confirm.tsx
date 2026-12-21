"use client";
import { useEffect, useRef } from "react";
import { Button } from "./button";

/** Accessible modal confirmation built on <dialog>; replaces window.confirm. */
export function ConfirmDialog({ open, title, text, confirmLabel = "Confirm", danger, loading, onConfirm, onCancel }: {
  open: boolean; title: string; text?: string; confirmLabel?: string; danger?: boolean; loading?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onCancel} className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl backdrop:bg-black/50">
      <h2 className="text-lg font-bold">{title}</h2>
      {text && <p className="mt-2 text-sm text-muted-foreground">{text}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel} disabled={loading}>Cancel</Button>
        <Button variant={danger ? "danger" : "primary"} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
      </div>
    </dialog>
  );
}
