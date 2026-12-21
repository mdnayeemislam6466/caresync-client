import { cn } from "@/lib/utils";
import { AlertCircle, Inbox } from "lucide-react";
import { Button } from "./button";

export const Card = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(11,42,91,0.04),0_8px_24px_-12px_rgba(11,42,91,0.12)]", className)} {...p} />
);

export const Skeleton = ({ className }: { className?: string }) => <div className={cn("animate-pulse rounded-lg bg-muted", className)} aria-hidden />;

const tones = {
  neutral: "bg-muted text-muted-foreground",
  info: "bg-primary/10 text-primary",
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  danger: "bg-danger/15 text-danger",
} as const;

export const Badge = ({ tone = "neutral", className, ...p }: React.HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof tones }) => (
  <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone], className)} {...p} />
);

export const statusTone = (s: string) =>
  ({ Pending: "warning", Confirmed: "info", "In-Progress": "info", Completed: "success", Cancelled: "danger", Paid: "success", Failed: "danger", approved: "success", pending: "warning", rejected: "danger", active: "success", suspended: "danger" } as const)[s as "Pending"] ?? "neutral";

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-14 text-center">
      <Inbox className="mb-3 h-9 w-9 text-muted-foreground" aria-hidden />
      <p className="font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-2xl border border-danger/30 bg-danger/5 px-6 py-10 text-center">
      <AlertCircle className="mb-3 h-8 w-8 text-danger" aria-hidden />
      <p className="font-semibold">Could not load this section</p>
      <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      {onRetry && <Button className="mt-4" variant="outline" size="sm" onClick={onRetry}>Try again</Button>}
    </div>
  );
}
