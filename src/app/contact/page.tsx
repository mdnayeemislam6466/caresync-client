"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, Mail } from "lucide-react";
import { api, errMsg } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Card } from "@/components/ui/misc";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email: z.string().email("Enter a valid email"),
  subject: z.string().trim().min(3, "Add a subject"),
  message: z.string().trim().min(10, "Message must be at least 10 characters"),
});

export default function Contact() {
  const [ticket, setTicket] = useState("");
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const onSubmit = handleSubmit(async (d) => {
    try { const r = await api<{ ticketId: string }>("/support", { body: d }); setTicket(r.ticketId); reset(); toast.success("Support ticket submitted"); }
    catch (e) { toast.error(errMsg(e)); }
  });
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <h1 className="text-3xl font-extrabold">Contact us</h1>
        <p className="mt-1 text-muted-foreground">Send a message and our support team will reply by email.</p>
        <Card className="mt-6 p-6">
          {ticket && <div role="status" className="mb-5 flex items-start gap-2 rounded-xl bg-success/10 p-3 text-sm text-success"><CheckCircle2 className="mt-0.5 h-4 w-4" />Thanks! Your reference is <strong>{ticket}</strong>.</div>}
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" error={errors.name?.message}><Input {...register("name")} /></Field>
              <Field label="Email" error={errors.email?.message}><Input type="email" {...register("email")} /></Field>
            </div>
            <Field label="Subject" error={errors.subject?.message}><Input {...register("subject")} /></Field>
            <Field label="Message" error={errors.message?.message}><Textarea rows={5} {...register("message")} /></Field>
            <Button type="submit" loading={isSubmitting}>Submit ticket</Button>
          </form>
        </Card>
      </div>
      <div className="space-y-5">
        <Card className="p-6"><h2 className="flex items-center gap-2 font-bold"><Mail className="h-4 w-4 text-primary" />Support</h2><p className="mt-2 text-sm text-muted-foreground">Use the form to open a ticket. Replies are sent to the email you provide.</p></Card>
        <Card className="border-danger/40 bg-danger/5 p-6"><h2 className="flex items-center gap-2 font-bold text-danger"><AlertTriangle className="h-4 w-4" />Medical emergency?</h2><p className="mt-2 text-sm">CareSync is not an emergency service. If you or someone else is in danger, call your local emergency number or go to the nearest emergency department now.</p></Card>
        <Card className="overflow-hidden"><iframe title="Map of Dhaka, Bangladesh" className="h-64 w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src="https://www.openstreetmap.org/export/embed.html?bbox=90.33%2C23.70%2C90.46%2C23.82&layer=mapnik" /></Card>
      </div>
    </div>
  );
}
