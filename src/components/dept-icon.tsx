import { Baby, Bone, Brain, HeartPulse, ScanFace, Stethoscope, type LucideIcon } from "lucide-react";
const map: Record<string, LucideIcon> = { "heart-pulse": HeartPulse, brain: Brain, baby: Baby, "scan-face": ScanFace, bone: Bone, stethoscope: Stethoscope };
export function DeptIcon({ name, className }: { name: string; className?: string }) {
  const I = map[name] ?? Stethoscope;
  return <I className={className} aria-hidden />;
}
