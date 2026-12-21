"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Stethoscope, User } from "lucide-react";
import { api, errMsg } from "@/lib/api";
import type { AuthUser } from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Card } from "@/components/ui/misc";
import { GoogleButton } from "@/components/auth/google-button";
import { cn } from "@/lib/utils";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "At least 6 characters").regex(/[A-Z]/, "Include an uppercase letter").regex(/[a-z]/, "Include a lowercase letter"),
  role: z.enum(["user", "operator"]),
  image: z.union([z.string().url("Enter a valid image URL"), z.literal("")]).optional(),
});
type Form = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { role: "user", image: "" } });
  const role = watch("role");

  const done = (u: AuthUser) => {
    setUser(u);
    toast.success("Account created");
    router.replace(u.role === "operator" ? "/dashboard/operator" : "/dashboard/patient");
    router.refresh();
  };

  const onSubmit = handleSubmit(async (data) => {
    setBusy(true);
    try { done((await api<{ user: AuthUser }>("/auth/register", { body: data })).user); }
    catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(false); }
  });

  return (
    <div className="mx-auto grid max-w-lg place-items-center px-4 py-12">
      <Card className="w-full p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold">Create your account</h1>
        <p className="mt-1 text-sm text-muted-foreground">Join CareSync as a patient or a doctor.</p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">I am a</legend>
            <div className="grid grid-cols-2 gap-3">
              {([["user", "Patient", User], ["operator", "Doctor / Clinic", Stethoscope]] as const).map(([v, l, Icon]) => (
                <button type="button" key={v} onClick={() => setValue("role", v)} aria-pressed={role === v}
                  className={cn("flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold", role === v ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted")}>
                  <Icon className="h-4 w-4" />{l}
                </button>
              ))}
            </div>
            {role === "operator" && <p className="mt-2 text-xs text-muted-foreground">Doctor accounts stay unverified until an administrator approves your credentials.</p>}
          </fieldset>
          <Field label="Full name" error={errors.name?.message}><Input autoComplete="name" {...register("name")} /></Field>
          <Field label="Email" error={errors.email?.message}><Input type="email" autoComplete="email" {...register("email")} /></Field>
          <Field label="Password" error={errors.password?.message} hint="6+ characters with upper and lower case letters"><Input type="password" autoComplete="new-password" {...register("password")} /></Field>
          <Field label="Profile image URL (optional)" error={errors.image?.message}><Input type="url" placeholder="https://..." {...register("image")} /></Field>
          <Button type="submit" className="w-full" loading={busy}>Create account</Button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
        <GoogleButton onToken={async (idToken) => {
          try { done((await api<{ user: AuthUser }>("/auth/google", { body: { idToken, role } })).user); } catch (e) { toast.error(errMsg(e)); }
        }} />
        <p className="mt-6 text-center text-sm text-muted-foreground">Already registered? <Link href="/login" className="font-semibold text-primary">Log in</Link></p>
      </Card>
    </div>
  );
}
