"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Bot, Send, Trash2, User } from "lucide-react";
import { api, errMsg } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Card } from "@/components/ui/misc";
import { cn, money } from "@/lib/utils";

interface Msg { role: "user" | "assistant"; content: string; emergency?: boolean; doctors?: { id: string; name: string; specialty: string; location: string; baseFee: number; ratingAvg: number }[]; department?: string | null; error?: boolean }

const SUGGESTIONS = ["I have frequent headaches and dizziness", "My child has had a fever and cough for two days", "I have a skin rash that keeps coming back", "My knee hurts when I climb stairs"];
const KEY = "cs-ai-history";

export default function AiAssistant() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { try { const s = sessionStorage.getItem(KEY); if (s) setMsgs(JSON.parse(s)); } catch { /* ignore */ } }, []);
  useEffect(() => { try { sessionStorage.setItem(KEY, JSON.stringify(msgs)); } catch { /* ignore */ } end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  async function send(content: string) {
    const clean = content.trim();
    if (!clean || busy) return;
    const next: Msg[] = [...msgs.filter((m) => !m.error), { role: "user", content: clean }];
    setMsgs(next);
    setText("");
    setBusy(true);
    try {
      const r = await api<{ reply: string; emergency: boolean; department: string | null; doctors: Msg["doctors"] }>("/ai/chat", {
        body: { messages: next.map(({ role, content }) => ({ role, content })) },
      });
      setMsgs([...next, { role: "assistant", content: r.reply, emergency: r.emergency, doctors: r.doctors, department: r.department }]);
    } catch (e) {
      setMsgs([...next, { role: "assistant", content: errMsg(e), error: true }]);
    } finally { setBusy(false); }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold">AI Health Assistant</h1>
      <p className="mt-1 text-muted-foreground">Describe your symptoms and get a suggestion on which kind of specialist to see.</p>
      <div role="note" className="mt-4 flex gap-2 rounded-xl border border-warning/40 bg-warning/10 p-3 text-sm">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />
        <p><strong>Not medical advice.</strong> This assistant cannot diagnose or prescribe and does not replace a doctor. For chest pain, trouble breathing, stroke signs, heavy bleeding or thoughts of self-harm, call your local emergency number immediately.</p>
      </div>
      <Card className="mt-5 flex h-[32rem] flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
          {msgs.length === 0 && (
            <div className="grid h-full place-items-center text-center">
              <div><Bot className="mx-auto h-10 w-10 text-primary" aria-hidden /><p className="mt-2 font-semibold">How can I help you today?</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)} className="rounded-full border border-border px-3 py-1.5 text-xs hover:bg-muted">{s}</button>)}
                </div></div>
            </div>
          )}
          {msgs.map((m, i) => (
            <div key={i} className={cn("flex gap-2", m.role === "user" && "flex-row-reverse")}>
              <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full", m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted")}>{m.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}</span>
              <div className={cn("max-w-[85%] space-y-3 rounded-2xl px-4 py-2.5 text-sm", m.role === "user" ? "bg-primary text-primary-foreground" : m.emergency ? "border border-danger bg-danger/10" : m.error ? "bg-danger/10 text-danger" : "bg-muted")}>
                <p className="whitespace-pre-line">{m.content}</p>
                {m.doctors && m.doctors.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Available on CareSync</p>
                    {m.doctors.map((d) => (
                      <Link key={d.id} href={`/doctors/${d.id}`} className="block rounded-xl border border-border bg-card p-3 text-foreground hover:border-primary">
                        <span className="block font-semibold">{d.name}</span><span className="text-xs text-muted-foreground">{d.specialty} · {d.location} · {money(d.baseFee)}</span>
                      </Link>
                    ))}
                  </div>
                )}
                {m.department && m.doctors?.length === 0 && <Link href={`/doctors?department=${m.department}`} className="text-xs font-semibold text-primary underline">Browse {m.department.replace("-", " ")} specialists</Link>}
              </div>
            </div>
          ))}
          {busy && <div className="flex gap-2"><span className="grid h-8 w-8 place-items-center rounded-full bg-muted"><Bot className="h-4 w-4" /></span><div className="flex items-center gap-1 rounded-2xl bg-muted px-4 py-3" aria-label="Assistant is typing">{[0, 1, 2].map((d) => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${d * 120}ms` }} />)}</div></div>}
          <div ref={end} />
        </div>
        <form onSubmit={(e) => { e.preventDefault(); void send(text); }} className="flex gap-2 border-t border-border p-3">
          <Button type="button" variant="ghost" size="icon" aria-label="Clear conversation" onClick={() => setMsgs([])} disabled={msgs.length === 0}><Trash2 className="h-4 w-4" /></Button>
          <Input aria-label="Describe your symptoms" placeholder="Describe your symptoms..." value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} />
          <Button type="submit" size="icon" aria-label="Send" disabled={busy || !text.trim()}><Send className="h-4 w-4" /></Button>
        </form>
      </Card>
    </div>
  );
}
